from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from app.discord_adapter import DiscordAdapter, DiscordDispatchRequest, DiscordDispatchResponse
from app.main import create_app


class TrackingDiscordAdapter(DiscordAdapter):
    def __init__(self):
        self.create_calls = 0

    def validate_connection(self, toolkit: str) -> bool:
        return True

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        self.create_calls += 1
        return DiscordDispatchResponse(message_id="msg-123")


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


def _create_task(client: TestClient) -> int:
    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-gw-1", "idem-gw-1", "Pedido para teste de readiness"),
    )
    assert created.status_code == 200
    task_id = created.json()["task_id"]
    assert task_id is not None
    return int(task_id)


def test_gateway_ready_connected_allows_dispatch(tmp_path: Path):
    adapter = TrackingDiscordAdapter()
    app = create_app(
        db_path=str(tmp_path / "story_002_2_connected.db"),
        discord_adapter=adapter,
        gateway_status_provider=lambda: "connected",
    )
    client = TestClient(app)

    readiness = client.get("/gateway/readiness")
    assert readiness.status_code == 200
    assert readiness.json() == {
        "gateway": "uazapi",
        "ready": True,
        "instance_status": "connected",
        "reason_code": "uazapi_connected",
    }

    task_id = _create_task(client)
    dispatch = client.post(
        f"/tasks/{task_id}/dispatch/discord",
        json={"guild_id": "123456789012345678", "channel_id": "223456789012345678"},
    )

    assert dispatch.status_code == 200
    assert dispatch.json()["status"] == "dispatched"
    assert adapter.create_calls == 1


def test_gateway_not_ready_blocks_dispatch_for_disconnected_or_unavailable(tmp_path: Path):
    for status, expected_reason in [
        ("disconnected", "uazapi_disconnected"),
        ("unavailable", "uazapi_status_unavailable"),
    ]:
        adapter = TrackingDiscordAdapter()
        app = create_app(
            db_path=str(tmp_path / f"story_002_2_{status}.db"),
            discord_adapter=adapter,
            gateway_status_provider=lambda s=status: s,
        )
        client = TestClient(app)

        readiness = client.get("/gateway/readiness")
        assert readiness.status_code == 200
        assert readiness.json()["ready"] is False
        assert readiness.json()["reason_code"] == expected_reason

        task_id = _create_task(client)
        dispatch = client.post(
            f"/tasks/{task_id}/dispatch/discord",
            json={"guild_id": "123456789012345678", "channel_id": "223456789012345678"},
        )

        assert dispatch.status_code == 200
        assert dispatch.json()["status"] == "failed"
        assert dispatch.json()["error"] == f"gateway_not_ready:{expected_reason}"
        assert adapter.create_calls == 0
