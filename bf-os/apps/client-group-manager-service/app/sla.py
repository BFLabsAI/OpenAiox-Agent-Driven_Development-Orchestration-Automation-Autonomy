from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from .db import Database


@dataclass
class SlaAction:
    task_id: int
    action: str
    reason: str
    timestamp: str


@dataclass
class SlaRunResult:
    checked_tasks: int
    followups: int
    escalations: int
    actions: List[SlaAction]


class SlaService:
    def __init__(self, db: Database):
        self.db = db

    def run(
        self,
        *,
        no_response_minutes: int,
        stale_minutes: int,
        max_followups: int,
        now: Optional[datetime] = None,
    ) -> SlaRunResult:
        reference_now = now or datetime.now(timezone.utc)
        actions: List[SlaAction] = []
        followups = 0
        escalations = 0

        active_tasks = self.db.list_active_tasks()
        for task in active_tasks:
            task_id = int(task["id"])
            status = str(task["status"])
            created_at = self._parse_dt(str(task["created_at"]))
            due_at = self._parse_dt(task["suggested_due_at"]) if task["suggested_due_at"] else None

            events = self.db.list_task_events(task_id)
            team_response_seen = any(self._is_team_response(e) for e in events)
            last_update_at = self._latest_event_time(events) or created_at

            if not team_response_seen and created_at <= reference_now - timedelta(minutes=no_response_minutes):
                action = self._route_action(
                    task_id=task_id,
                    reason="no_response",
                    max_followups=max_followups,
                    timestamp=reference_now,
                )
                actions.append(action)
                if action.action == "followup":
                    followups += 1
                else:
                    escalations += 1

            if due_at and due_at < reference_now and status in {"aberto", "em_execucao", "bloqueado"}:
                payload = {
                    "reason": "overdue",
                    "task_id": task_id,
                    "status": status,
                    "due_at": due_at.isoformat(),
                    "checked_at": reference_now.isoformat(),
                }
                self.db.create_task_event(task_id, "sla_escalation", payload)
                actions.append(
                    SlaAction(
                        task_id=task_id,
                        action="escalation",
                        reason="overdue",
                        timestamp=reference_now.isoformat(),
                    )
                )
                escalations += 1

            if last_update_at <= reference_now - timedelta(minutes=stale_minutes):
                action = self._route_action(
                    task_id=task_id,
                    reason="stale",
                    max_followups=max_followups,
                    timestamp=reference_now,
                )
                actions.append(action)
                if action.action == "followup":
                    followups += 1
                else:
                    escalations += 1

        return SlaRunResult(
            checked_tasks=len(active_tasks),
            followups=followups,
            escalations=escalations,
            actions=actions,
        )

    def _route_action(self, task_id: int, reason: str, max_followups: int, timestamp: datetime) -> SlaAction:
        events = self.db.list_task_events(task_id)
        followup_count = 0
        for event in events:
            if event["event_type"] != "sla_followup":
                continue
            payload = json.loads(event["payload_json"])
            if payload.get("reason") == reason:
                followup_count += 1

        if followup_count >= max_followups:
            self.db.create_task_event(
                task_id,
                "sla_escalation",
                {
                    "reason": reason,
                    "task_id": task_id,
                    "checked_at": timestamp.isoformat(),
                },
            )
            return SlaAction(
                task_id=task_id,
                action="escalation",
                reason=reason,
                timestamp=timestamp.isoformat(),
            )

        self.db.create_task_event(
            task_id,
            "sla_followup",
            {
                "reason": reason,
                "task_id": task_id,
                "checked_at": timestamp.isoformat(),
                "cadence": "default",
            },
        )
        return SlaAction(
            task_id=task_id,
            action="followup",
            reason=reason,
            timestamp=timestamp.isoformat(),
        )

    def _parse_dt(self, value: Optional[str]) -> Optional[datetime]:
        if value is None:
            return None
        if "T" in value:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        dt = datetime.strptime(value, "%Y-%m-%d %H:%M:%S")
        return dt.replace(tzinfo=timezone.utc)

    def _is_team_response(self, event) -> bool:
        if event["event_type"] != "task_transition":
            return False
        payload = json.loads(event["payload_json"])
        return payload.get("actor_type") == "team"

    def _latest_event_time(self, events) -> Optional[datetime]:
        latest: Optional[datetime] = None
        for event in events:
            candidate = self._parse_dt(event["created_at"])
            if candidate is None:
                continue
            if latest is None or candidate > latest:
                latest = candidate
        return latest
