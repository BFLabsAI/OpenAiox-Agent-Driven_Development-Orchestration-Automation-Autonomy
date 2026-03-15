from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from app.discord_adapter import DiscordAdapter, DiscordApiError, DiscordDispatchRequest, DiscordDispatchResponse
from app.main import create_app


class FakeDiscordAdapter(DiscordAdapter):
    def __init__(self, *, active: bool = True, fail_first_429: bool = False, non_retryable: bool = False):
        self.active = active
        self.fail_first_429 = fail_first_429
        self.non_retryable = non_retryable
        self.calls = 0

    def validate_connection(self, toolkit: str) -> bool:
        return self.active and toolkit == "discordbot"

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        self.calls += 1
        if self.non_retryable:
            raise DiscordApiError(
                message="permission denied",
                status_code=403,
                code="permission_denied",
            )
        if self.fail_first_429 and self.calls == 1:
            raise DiscordApiError(
                message="rate limited",
                status_code=429,
                retry_after_seconds=0.01,
            )
        return DiscordDispatchResponse(message_id="123456789012345678")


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


def test_dispatch_to_discord_with_retry_after_429(tmp_path: Path):
    db_file = tmp_path / "story_001_2_retry.db"
    adapter = FakeDiscordAdapter(active=True, fail_first_429=True)
    app = create_app(db_path=str(db_file), confidence_threshold=0.70, discord_adapter=adapter)
    client = TestClient(app)

    create_res = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-d1", "idem-d1", "Urgente: temos uma tarefa para executar"),
    )
    task_id = create_res.json()["task_id"]
    assert task_id is not None

    dispatch = client.post(
        f"/tasks/{task_id}/dispatch/discord",
        json={"guild_id": "123456789012345678", "channel_id": "223456789012345678"},
    )

    assert dispatch.status_code == 200
    body = dispatch.json()
    assert body["status"] == "dispatched"
    assert body["message_id"] == "123456789012345678"
    assert body["attempts"] == 2

    db = app.state.db
    assert db.count_rows("discord_dispatches") == 2


def test_dispatch_non_retryable_permission_error(tmp_path: Path):
    db_file = tmp_path / "story_001_2_permission.db"
    adapter = FakeDiscordAdapter(active=True, non_retryable=True)
    app = create_app(db_path=str(db_file), confidence_threshold=0.70, discord_adapter=adapter)
    client = TestClient(app)

    create_res = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-d2", "idem-d2", "Pedido de execucao da entrega"),
    )
    task_id = create_res.json()["task_id"]

    dispatch = client.post(
        f"/tasks/{task_id}/dispatch/discord",
        json={"guild_id": "123456789012345678", "channel_id": "223456789012345678"},
    )

    assert dispatch.status_code == 200
    body = dispatch.json()
    assert body["status"] == "failed"
    assert body["attempts"] == 1
    assert "permission" in body["error"]


def test_inbound_team_events_update_task_status_and_prepare_client_message(tmp_path: Path):
    db_file = tmp_path / "story_001_2_inbound.db"
    adapter = FakeDiscordAdapter(active=True)
    app = create_app(db_path=str(db_file), confidence_threshold=0.70, discord_adapter=adapter)
    client = TestClient(app)

    create_res = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-d3", "idem-d3", "Temos um pedido de nova tarefa"),
    )
    task_id = create_res.json()["task_id"]
    assert task_id is not None

    confirm_res = client.post(
        "/events/discord",
        json=_discord_payload("disc-1", "disc-idem-1", f"task_id={task_id} confirmed"),
    )
    assert confirm_res.status_code == 200
    assert confirm_res.json()["status"] == "processed"
    assert confirm_res.json()["task_status"] == "em_execucao"

    done_res = client.post(
        "/events/discord",
        json=_discord_payload("disc-2", "disc-idem-2", f"task_id={task_id} done"),
    )
    assert done_res.status_code == 200
    done_body = done_res.json()
    assert done_body["status"] == "processed"
    assert done_body["task_status"] == "aguardando_confirmacao_cliente"
    assert done_body["mapped_event"] == "team_done"
    assert "aguardando sua confirmacao" in done_body["client_message"]

    duplicate_res = client.post(
        "/events/discord",
        json=_discord_payload("disc-2", "disc-idem-2", f"task_id={task_id} done"),
    )
    assert duplicate_res.status_code == 200
    assert duplicate_res.json()["status"] == "duplicate"

    task = app.state.db.get_task(task_id)
    assert task is not None
    assert task["status"] == "aguardando_confirmacao_cliente"
