from __future__ import annotations

from datetime import datetime, timezone
import os

import httpx


def main() -> None:
    base = os.getenv("BASE_URL", "http://127.0.0.1:8081")
    payload = {
        "event_id": "smoke-evt-1",
        "idempotency_key": "smoke-idem-1",
        "group_id": "smoke-group",
        "sender_id": "5511999999999",
        "sender_name": "Smoke",
        "sender_role": "client",
        "client": "SmokeClient",
        "text": "Precisamos criar uma nova tarefa de teste",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "raw": {"provider": "smoke"},
    }

    with httpx.Client(timeout=10.0) as client:
        health = client.get(f"{base}/health")
        health.raise_for_status()

        ingest = client.post(f"{base}/events/whatsapp", json=payload)
        ingest.raise_for_status()
        body = ingest.json()
        if not body.get("task_id"):
            raise RuntimeError("smoke_failed_no_task_created")

        metrics = client.get(f"{base}/metrics/health")
        metrics.raise_for_status()

    print("smoke_ok")


if __name__ == "__main__":
    main()
