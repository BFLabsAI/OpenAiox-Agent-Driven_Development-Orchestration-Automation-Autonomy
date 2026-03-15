from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
import os
from pathlib import Path

from fastapi.testclient import TestClient

from app.discord_adapter import DiscordAdapter, DiscordApiError, DiscordDispatchRequest, DiscordDispatchResponse
from app.discord_adapter import NoopDiscordAdapter, build_discord_adapter_from_env
from app.main import create_app


class AlwaysFailAdapter(DiscordAdapter):
    def validate_connection(self, toolkit: str) -> bool:
        return True

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        raise DiscordApiError(message="gateway unavailable", status_code=503)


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


def test_dispatch_failure_goes_to_dead_letter(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "hardening_dead_letter.db"), discord_adapter=AlwaysFailAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-h1", "idem-h1", "Pedido para testar falha de dispatch"),
    )
    task_id = created.json()["task_id"]

    dispatch = client.post(
        f"/tasks/{task_id}/dispatch/discord",
        json={"guild_id": "123456789012345678", "channel_id": "223456789012345678"},
    )
    assert dispatch.status_code == 200
    assert dispatch.json()["status"] == "failed"

    db = app.state.db
    assert db.count_rows("dead_letters") >= 1


def test_task_transition_contains_required_audit_metadata(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "hardening_audit.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-h2", "idem-h2", "Pedido com trilha de auditoria"),
    )
    task_id = created.json()["task_id"]

    client.post(
        "/events/discord",
        json=_discord_payload("disc-h1", "disc-idem-h1", f"task_id={task_id} confirmed"),
    )

    events = app.state.db.list_task_events(task_id)
    transition_payload = None
    for event in events:
        if event["event_type"] == "task_transition":
            transition_payload = json.loads(event["payload_json"])
            break

    assert transition_payload is not None
    for key in ["from_state", "to_state", "trigger", "actor_type", "actor_id", "timestamp", "source_ref"]:
        assert key in transition_payload


def test_health_metrics_exposed(tmp_path: Path):
    app = create_app(db_path=str(tmp_path / "hardening_metrics.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    created = client.post(
        "/events/whatsapp",
        json=_whatsapp_payload("evt-h3", "idem-h3", "Pedido para metricas"),
    )
    task_id = created.json()["task_id"]

    # Make task stale by shifting creation + no updates
    with app.state.db.connection() as conn:
        old = datetime.now(timezone.utc) - timedelta(days=2)
        conn.execute(
            "UPDATE tasks SET created_at = ? WHERE id = ?",
            (old.strftime("%Y-%m-%d %H:%M:%S"), task_id),
        )

    metrics = client.get("/metrics/health", params={"stale_minutes": 60})
    assert metrics.status_code == 200
    body = metrics.json()
    assert "queue_depth" in body
    assert "failed_dispatches" in body
    assert "stale_tasks" in body


def test_alert_job_returns_not_configured_without_webhook(tmp_path: Path):
    os.environ.pop("ALERT_WEBHOOK_URL", None)
    app = create_app(db_path=str(tmp_path / "hardening_alert.db"), discord_adapter=ActiveAdapter())
    client = TestClient(app)

    res = client.post(
        "/jobs/alerts/health",
        json={"stale_minutes": 60, "max_failed_dispatches": 0, "max_stale_tasks": 0},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["alerted"] is False
    assert body["reason"] == "alert_webhook_not_configured"


def test_discord_adapter_defaults_to_noop_without_token():
    os.environ.pop("DISCORD_BOT_TOKEN", None)
    adapter = build_discord_adapter_from_env()
    assert isinstance(adapter, NoopDiscordAdapter)
