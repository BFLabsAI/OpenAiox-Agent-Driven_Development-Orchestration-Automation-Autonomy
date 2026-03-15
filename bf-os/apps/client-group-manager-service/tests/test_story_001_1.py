from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def _payload(event_id: str, idempotency_key: str, text: str) -> dict:
    return {
        "event_id": event_id,
        "idempotency_key": idempotency_key,
        "group_id": "group-001",
        "sender_id": "5511999999999",
        "sender_name": "Cliente A",
        "sender_role": "client",
        "client": "Acme",
        "text": text,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "raw": {"provider": "uazapi"},
    }


def test_actionable_message_creates_task(tmp_path: Path):
    db_file = tmp_path / "test_actionable.db"
    app = create_app(db_path=str(db_file), confidence_threshold=0.70)
    client = TestClient(app)

    res = client.post(
        "/events/whatsapp",
        json=_payload("evt-1", "idem-1", "Urgente: precisamos entregar o relatorio hoje"),
    )

    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "processed"
    assert body["task_id"] is not None
    assert body["needs_clarification"] is False

    db = app.state.db
    assert db.count_rows("messages") == 1
    assert db.count_rows("tasks") == 1
    assert db.count_rows("task_events") == 1


def test_ambiguous_or_low_confidence_does_not_create_task(tmp_path: Path):
    db_file = tmp_path / "test_ambiguous.db"
    app = create_app(db_path=str(db_file), confidence_threshold=0.70)
    client = TestClient(app)

    res = client.post(
        "/events/whatsapp",
        json=_payload("evt-2", "idem-2", "Ok"),
    )

    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "processed"
    assert body["task_id"] is None
    assert body["needs_clarification"] is True

    db = app.state.db
    message = db.get_message(body["message_id"])
    assert message is not None
    assert int(message["needs_clarification"]) == 1
    assert db.count_rows("tasks") == 0


def test_idempotency_prevents_duplicate_task_creation(tmp_path: Path):
    db_file = tmp_path / "test_idempotency.db"
    app = create_app(db_path=str(db_file), confidence_threshold=0.70)
    client = TestClient(app)

    payload = _payload("evt-3", "idem-3", "Temos um pedido de atualizacao do dashboard")

    first = client.post("/events/whatsapp", json=payload)
    second = client.post("/events/whatsapp", json=payload)

    assert first.status_code == 200
    assert second.status_code == 200

    first_body = first.json()
    second_body = second.json()

    assert first_body["task_id"] is not None
    assert second_body["status"] == "duplicate"
    assert second_body["task_id"] == first_body["task_id"]

    db = app.state.db
    assert db.count_rows("messages") == 1
    assert db.count_rows("tasks") == 1
