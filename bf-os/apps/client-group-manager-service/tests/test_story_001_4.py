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


def _move_to_waiting_confirmation(client: TestClient, task_id: int):
    confirm_res = client.post(
        "/events/discord",
        json=_discord_payload("disc-c1", "disc-idem-c1", f"task_id={task_id} confirmed"),
    )
    assert confirm_res.status_code == 200

    done_res = client.post(
        "/events/discord",
        json=_discord_payload("disc-c2", "disc-idem-c2", f"task_id={task_id} done"),
    )
    assert done_res.status_code == 200
    assert done_res.json()["task_status"] == "aguardando_confirmacao_cliente"


def test_resolved_yes_closes_task(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "close_yes.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-cy", "idem-cy", "Pedido de tarefa para fechamento"),
    )
    task_id = created.json()["task_id"]
    _move_to_waiting_confirmation(client, task_id)

    confirm = client.post(
        "/events/client-confirmation",
        json={
            "task_id": task_id,
            "response": "resolved_yes",
            "client_id": "5511999999999",
            "source_message_id": "wpp-client-msg-1",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )

    assert confirm.status_code == 200
    body = confirm.json()
    assert body["status"] == "processed"
    assert body["task_status"] == "concluido"
    assert body["closed_at"] is not None


def test_resolved_no_reopens_task(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "close_no.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-cn", "idem-cn", "Pedido de tarefa para reabrir"),
    )
    task_id = created.json()["task_id"]
    _move_to_waiting_confirmation(client, task_id)

    reopen = client.post(
        "/events/client-confirmation",
        json={
            "task_id": task_id,
            "response": "resolved_no",
            "client_id": "5511999999999",
            "source_message_id": "wpp-client-msg-2",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )

    assert reopen.status_code == 200
    body = reopen.json()
    assert body["status"] == "processed"
    assert body["task_status"] == "em_execucao"


def test_waiting_confirmation_reminder_keeps_task_open(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "close_reminder.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-cr", "idem-cr", "Pedido com confirmacao pendente"),
    )
    task_id = created.json()["task_id"]
    _move_to_waiting_confirmation(client, task_id)

    # Simulate elapsed time since team_done
    future_now = datetime.now(timezone.utc) + timedelta(minutes=180)

    remind = client.post(
        "/jobs/client-confirmation-reminders",
        json={"waiting_minutes": 60, "now": future_now.isoformat()},
    )
    assert remind.status_code == 200
    assert remind.json()["reminders_sent"] >= 1

    task = app.state.db.get_task(task_id)
    assert task is not None
    assert task["status"] == "aguardando_confirmacao_cliente"
