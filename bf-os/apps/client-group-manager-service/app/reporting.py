from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

from .db import Database


@dataclass
class InternalReport:
    backlog_open: int
    overdue_open: int
    avg_first_response_minutes: float
    avg_execution_minutes: float


@dataclass
class ClientWeeklySummary:
    client: str
    window_start: str
    window_end: str
    delivered: int
    pending: int
    next_steps: List[str]
    summary_text: str


class ReportingService:
    def __init__(self, db: Database):
        self.db = db

    def internal_report(
        self,
        *,
        start: datetime,
        end: datetime,
        client: Optional[str] = None,
    ) -> InternalReport:
        tasks = self.db.list_tasks(client=client)
        tasks = [t for t in tasks if self._in_window(str(t["created_at"]), start, end)]

        backlog_open = 0
        overdue_open = 0
        first_response_values: List[float] = []
        execution_values: List[float] = []

        now = datetime.now(timezone.utc)
        for task in tasks:
            status = str(task["status"])
            due_at = self._parse_dt(task["suggested_due_at"]) if task["suggested_due_at"] else None

            if status != "concluido":
                backlog_open += 1
                if due_at and due_at < now:
                    overdue_open += 1

            events = self.db.list_task_events(int(task["id"]))
            first_response, execution = self._timings_from_events(events)
            if first_response is not None:
                first_response_values.append(first_response)
            if execution is not None:
                execution_values.append(execution)

        return InternalReport(
            backlog_open=backlog_open,
            overdue_open=overdue_open,
            avg_first_response_minutes=round(self._avg(first_response_values), 2),
            avg_execution_minutes=round(self._avg(execution_values), 2),
        )

    def client_weekly_summary(self, *, client: str, start: datetime, end: datetime, attempt: int = 1) -> ClientWeeklySummary:
        try:
            tasks = self.db.list_tasks(client=client)
            tasks = [t for t in tasks if self._in_window(str(t["created_at"]), start, end)]

            delivered = sum(1 for t in tasks if t["status"] == "concluido")
            pending_tasks = [t for t in tasks if t["status"] != "concluido"]
            pending = len(pending_tasks)

            next_steps = []
            for t in pending_tasks[:3]:
                next_steps.append(f"Task {t['id']}: status={t['status']} priority={t['priority']}")

            summary_text = (
                f"Resumo semanal ({start.date()} a {end.date()}): "
                f"entregues={delivered}, pendentes={pending}."
            )

            self.db.create_report_run(
                report_type="client_weekly_summary",
                status="success",
                attempt=attempt,
                error=None,
                metadata={"client": client, "start": start.isoformat(), "end": end.isoformat()},
            )
            return ClientWeeklySummary(
                client=client,
                window_start=start.isoformat(),
                window_end=end.isoformat(),
                delivered=delivered,
                pending=pending,
                next_steps=next_steps,
                summary_text=summary_text,
            )
        except Exception as exc:
            self.db.create_report_run(
                report_type="client_weekly_summary",
                status="failed",
                attempt=attempt,
                error=str(exc),
                metadata={"client": client, "start": start.isoformat(), "end": end.isoformat()},
            )
            raise

    def _in_window(self, value: str, start: datetime, end: datetime) -> bool:
        dt = self._parse_dt(value)
        return start <= dt <= end

    def _parse_dt(self, value: str) -> datetime:
        if "T" in value:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        return datetime.strptime(value, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)

    def _timings_from_events(self, events) -> Tuple[Optional[float], Optional[float]]:
        created_at = None
        confirmed_at = None
        done_at = None
        for event in events:
            event_type = str(event["event_type"])
            payload = json.loads(event["payload_json"])
            ts = payload.get("timestamp") or payload.get("generated_at") or event["created_at"]
            ts_dt = self._parse_dt(ts)

            if event_type == "task_created" and created_at is None:
                created_at = ts_dt
            if event_type == "task_transition" and payload.get("trigger") == "team_confirmed" and confirmed_at is None:
                confirmed_at = ts_dt
            if event_type == "task_transition" and payload.get("trigger") == "team_done" and done_at is None:
                done_at = ts_dt

        first_response = None
        execution = None
        if created_at and confirmed_at and confirmed_at >= created_at:
            first_response = (confirmed_at - created_at).total_seconds() / 60.0
        if confirmed_at and done_at and done_at >= confirmed_at:
            execution = (done_at - confirmed_at).total_seconds() / 60.0
        return first_response, execution

    def _avg(self, values: List[float]) -> float:
        if not values:
            return 0.0
        return sum(values) / len(values)
