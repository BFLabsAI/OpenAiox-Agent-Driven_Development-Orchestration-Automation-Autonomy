from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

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


def _set_task_times(db, task_id: int, created_at: datetime, due_at: Optional[datetime]):
    with db.connection() as conn:
        conn.execute(
            "UPDATE tasks SET created_at = ?, suggested_due_at = ? WHERE id = ?",
            (
                created_at.strftime("%Y-%m-%d %H:%M:%S"),
                due_at.isoformat() if due_at else None,
                task_id,
            ),
        )


def test_no_response_triggers_followup(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "sla1.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    create = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-s1", "idem-s1", "Precisamos de uma nova tarefa para equipe"),
    )
    task_id = create.json()["task_id"]
    assert task_id is not None

    old = datetime.now(timezone.utc) - timedelta(minutes=90)
    _set_task_times(app.state.db, task_id, old, None)

    run = client.post(
        "/jobs/sla-check",
        json={"no_response_minutes": 30, "stale_minutes": 300, "max_followups": 2},
    )
    assert run.status_code == 200
    body = run.json()
    assert body["followups"] >= 1


def test_overdue_triggers_escalation(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "sla2.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    create = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-s2", "idem-s2", "Urgente: tarefa com prazo curto"),
    )
    task_id = create.json()["task_id"]
    assert task_id is not None

    now = datetime.now(timezone.utc)
    _set_task_times(app.state.db, task_id, now - timedelta(hours=2), now - timedelta(minutes=5))

    run = client.post(
        "/jobs/sla-check",
        json={"no_response_minutes": 180, "stale_minutes": 300, "max_followups": 2},
    )
    assert run.status_code == 200
    actions = run.json()["actions"]
    reasons = {(a["action"], a["reason"]) for a in actions}
    assert ("escalation", "overdue") in reasons


def test_stale_routes_to_escalation_after_followup_threshold(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "sla3.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    create = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-s3", "idem-s3", "Pedido para acompanhar andamento"),
    )
    task_id = create.json()["task_id"]
    assert task_id is not None

    # Ensure first run creates followup for stale.
    old = datetime.now(timezone.utc) - timedelta(minutes=200)
    _set_task_times(app.state.db, task_id, old, None)
    simulated_now = datetime.now(timezone.utc) + timedelta(minutes=200)

    first = client.post(
        "/jobs/sla-check",
        json={
            "no_response_minutes": 500,
            "stale_minutes": 60,
            "max_followups": 1,
            "now": simulated_now.isoformat(),
        },
    )
    assert first.status_code == 200
    assert any(a["action"] == "followup" and a["reason"] == "stale" for a in first.json()["actions"])

    second = client.post(
        "/jobs/sla-check",
        json={
            "no_response_minutes": 500,
            "stale_minutes": 60,
            "max_followups": 1,
            "now": simulated_now.isoformat(),
        },
    )
    assert second.status_code == 200
    assert any(a["action"] == "escalation" and a["reason"] == "stale" for a in second.json()["actions"])
