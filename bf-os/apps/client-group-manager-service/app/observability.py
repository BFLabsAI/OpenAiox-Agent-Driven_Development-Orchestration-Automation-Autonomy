from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import os
from typing import Optional

import httpx

from .db import Database


@dataclass
class HealthMetrics:
    queue_depth: int
    failed_dispatches: int
    stale_tasks: int


class ObservabilityService:
    def __init__(self, db: Database):
        self.db = db

    def health_metrics(self, stale_minutes: int = 120, now: Optional[datetime] = None) -> HealthMetrics:
        ref_now = now or datetime.now(timezone.utc)

        active_tasks = self.db.list_active_tasks()
        queue_depth = len(active_tasks)

        failed_dispatches = self.db.count_rows("dead_letters")

        stale = 0
        for task in active_tasks:
            events = self.db.list_task_events(int(task["id"]))
            latest = self._latest_event_time(events)
            if latest is None:
                continue
            if latest <= ref_now - timedelta(minutes=stale_minutes):
                stale += 1

        return HealthMetrics(
            queue_depth=queue_depth,
            failed_dispatches=failed_dispatches,
            stale_tasks=stale,
        )

    def maybe_send_alert(self, *, stale_minutes: int, max_failed_dispatches: int, max_stale_tasks: int) -> tuple[bool, Optional[str]]:
        metrics = self.health_metrics(stale_minutes=stale_minutes)
        webhook = os.getenv("ALERT_WEBHOOK_URL")
        if not webhook:
            return (False, "alert_webhook_not_configured")

        reason = None
        if metrics.failed_dispatches > max_failed_dispatches:
            reason = "failed_dispatches_threshold_exceeded"
        elif metrics.stale_tasks > max_stale_tasks:
            reason = "stale_tasks_threshold_exceeded"

        if reason is None:
            return (False, None)

        payload = {
            "source": "client-group-manager-service",
            "reason": reason,
            "metrics": {
                "queue_depth": metrics.queue_depth,
                "failed_dispatches": metrics.failed_dispatches,
                "stale_tasks": metrics.stale_tasks,
            },
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        with httpx.Client(timeout=10.0) as client:
            client.post(webhook, json=payload)
        return (True, reason)

    def _latest_event_time(self, events) -> Optional[datetime]:
        latest = None
        for event in events:
            payload = json.loads(event["payload_json"])
            ts = payload.get("timestamp") or payload.get("generated_at") or event["created_at"]
            if ts is None:
                continue
            if "T" in ts:
                parsed = datetime.fromisoformat(ts.replace("Z", "+00:00"))
                if parsed.tzinfo is None:
                    parsed = parsed.replace(tzinfo=timezone.utc)
            else:
                parsed = datetime.strptime(ts, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
            if latest is None or parsed > latest:
                latest = parsed
        return latest
