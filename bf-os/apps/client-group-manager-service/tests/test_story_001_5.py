from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from app.discord_adapter import DiscordAdapter, DiscordDispatchRequest, DiscordDispatchResponse
from app.main import create_app


class ActiveAdapter(DiscordAdapter):
    def validate_connection(self, toolkit: str) -> bool:
        return True

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        return DiscordDispatchResponse(message_id="123")


def _whatsapp_payload(event_id: str, idem: str, text: str) -> dict:
    return {
        "event_id": event_id,
        "idempotency_key": idem,
        "group_id": "group-001",
        "sender_id": "5511999999999",
        "sender_name": "Cliente A",
        "sender_role": "client",
        "client": "Acme",
        "text": text,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "raw": {"provider": "uazapi"},
    }


def _discord_payload(event_id: str, idem: str, content: str) -> dict:
    return {
        "event_id": event_id,
        "idempotency_key": idem,
        "guild_id": "123456789012345678",
        "channel_id": "223456789012345678",
        "message_id": "323456789012345678",
        "user_id": "423456789012345678",
        "username": "dev-user",
        "content": content,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def _set_task_times(db, task_id: int, created_at: datetime, due_at: datetime):
    with db.connection() as conn:
        conn.execute(
            "UPDATE tasks SET created_at = ?, suggested_due_at = ? WHERE id = ?",
            (created_at.strftime("%Y-%m-%d %H:%M:%S"), due_at.isoformat(), task_id),
        )


def test_internal_report_kpis(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "report_internal.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-r1", "idem-r1", "Nova tarefa de operacao"),
    )
    task_id = created.json()["task_id"]

    # team_confirmed + team_done so timings are measurable
    client.post(
        "/events/discord",
        json=_discord_payload("disc-r1", "disc-idem-r1", f"task_id={task_id} confirmed"),
    )
    client.post(
        "/events/discord",
        json=_discord_payload("disc-r2", "disc-idem-r2", f"task_id={task_id} done"),
    )

    # Make task overdue and still open (awaiting client confirmation)
    old = datetime.now(timezone.utc) - timedelta(days=3)
    overdue_due = datetime.now(timezone.utc) - timedelta(hours=1)
    _set_task_times(app.state.db, task_id, old, overdue_due)

    start = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    end = datetime.now(timezone.utc).isoformat()
    report = client.get(
        "/reports/internal",
        params={"start": start, "end": end, "client_name": "Acme"},
    )

    assert report.status_code == 200
    body = report.json()
    assert body["backlog_open"] >= 1
    assert body["overdue_open"] >= 1
    assert body["avg_first_response_minutes"] >= 0
    assert body["avg_execution_minutes"] >= 0


def test_client_weekly_summary_standardized(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "report_client.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-r3", "idem-r3", "Pedido para resumo semanal"),
    )
    task_id = created.json()["task_id"]

    # Move to concluded via confirmation flow.
    client.post(
        "/events/discord",
        json=_discord_payload("disc-r3", "disc-idem-r3", f"task_id={task_id} confirmed"),
    )
    client.post(
        "/events/discord",
        json=_discord_payload("disc-r4", "disc-idem-r4", f"task_id={task_id} done"),
    )
    client.post(
        "/events/client-confirmation",
        json={
            "task_id": task_id,
            "response": "resolved_yes",
            "client_id": "5511999999999",
            "source_message_id": "wpp-client-report-1",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )

    start = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    end = datetime.now(timezone.utc).isoformat()
    summary = client.post(
        "/jobs/reports/client-weekly",
        json={"client": "Acme", "start": start, "end": end, "attempt": 1},
    )

    assert summary.status_code == 200
    body = summary.json()
    assert body["client"] == "Acme"
    assert "Resumo semanal" in body["summary_text"]
    assert isinstance(body["next_steps"], list)

    # report run logging
    db = app.state.db
    assert db.count_rows("report_runs") >= 1
