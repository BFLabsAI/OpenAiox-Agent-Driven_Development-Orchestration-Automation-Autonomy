from __future__ import annotations

import json
import re
import time
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Callable, Optional

from .classifier import TriageAgent
from .db import Database, ExistingInboundDiscordEvent, ExistingMessage
from .discord_adapter import DiscordAdapter, DiscordApiError, DiscordDispatchRequest
from .models import ClientConfirmationEvent, DiscordInboundEvent, IncomingWhatsAppEvent
from .retry import compute_backoff_seconds
from .transitions import resolve_next_status


ACTIONABLE_LABELS = {"pedido", "reclamacao", "nova_tarefa"}


@dataclass
class ProcessResult:
    status: str
    message_id: int
    task_id: Optional[int]
    label: str
    confidence: float
    needs_clarification: bool


@dataclass
class DispatchResult:
    status: str
    task_id: int
    guild_id: str
    channel_id: str
    message_id: Optional[str]
    attempts: int
    error: Optional[str]


@dataclass
class GatewayReadinessResult:
    gateway: str
    ready: bool
    instance_status: str
    reason_code: str


@dataclass
class DiscordInboundProcessResult:
    status: str
    task_id: Optional[int]
    task_status: Optional[str]
    mapped_event: Optional[str]
    client_message: Optional[str]


class InboundTriageService:
    def __init__(self, db: Database, classifier: TriageAgent, confidence_threshold: float = 0.7):
        self.db = db
        self.classifier = classifier
        self.confidence_threshold = confidence_threshold

    def process(self, event: IncomingWhatsAppEvent) -> ProcessResult:
        idempotency_key = event.idempotency_key or event.event_id

        inserted = self.db.insert_message_if_new(event, idempotency_key)
        if isinstance(inserted, ExistingMessage):
            return ProcessResult(
                status="duplicate",
                message_id=inserted.id,
                task_id=inserted.task_id,
                label="feedback",
                confidence=1.0,
                needs_clarification=False,
            )

        message_id = inserted
        classification = self.classifier.classify(event)

        below_threshold = classification.confidence < self.confidence_threshold
        actionable = classification.label in ACTIONABLE_LABELS

        task_id: Optional[int] = None
        needs_clarification = False

        if below_threshold:
            needs_clarification = True
        elif actionable:
            task_id = self.db.create_task(message_id=message_id, event=event, classification=classification)

        self.db.update_message_classification(
            message_id=message_id,
            classification=classification,
            needs_clarification=needs_clarification,
            task_id=task_id,
        )

        return ProcessResult(
            status="processed",
            message_id=message_id,
            task_id=task_id,
            label=classification.label,
            confidence=classification.confidence,
            needs_clarification=needs_clarification,
        )


class DiscordDelegationService:
    def __init__(
        self,
        db: Database,
        adapter: DiscordAdapter,
        gateway_readiness_checker: Optional[Callable[[], GatewayReadinessResult]] = None,
        max_attempts: int = 4,
        sleep_fn: Callable[[float], None] = time.sleep,
    ):
        self.db = db
        self.adapter = adapter
        self.gateway_readiness_checker = gateway_readiness_checker
        self.max_attempts = max_attempts
        self.sleep_fn = sleep_fn

    def dispatch_task(self, task_id: int, guild_id: str, channel_id: str) -> DispatchResult:
        task = self.db.get_task(task_id)
        if task is None:
            return DispatchResult(
                status="failed",
                task_id=task_id,
                guild_id=guild_id,
                channel_id=channel_id,
                message_id=None,
                attempts=0,
                error="task_not_found",
            )

        if self.gateway_readiness_checker is not None:
            readiness = self.gateway_readiness_checker()
            if not readiness.ready:
                error = f"gateway_not_ready:{readiness.reason_code}"
                self.db.create_discord_dispatch_log(
                    task_id=task_id,
                    guild_id=guild_id,
                    channel_id=channel_id,
                    message_id=None,
                    toolkit="uazapi",
                    attempt=1,
                    status="failed",
                    error=error,
                    retry_after_seconds=None,
                )
                self._dead_letter(
                    task_id=task_id,
                    guild_id=guild_id,
                    channel_id=channel_id,
                    attempts=1,
                    error=error,
                )
                return DispatchResult(
                    status="failed",
                    task_id=task_id,
                    guild_id=guild_id,
                    channel_id=channel_id,
                    message_id=None,
                    attempts=1,
                    error=error,
                )

        toolkit = "discordbot"
        if not self.adapter.validate_connection(toolkit=toolkit):
            self.db.create_discord_dispatch_log(
                task_id=task_id,
                guild_id=guild_id,
                channel_id=channel_id,
                message_id=None,
                toolkit=toolkit,
                attempt=1,
                status="failed",
                error="inactive_connection",
                retry_after_seconds=None,
            )
            self._dead_letter(
                task_id=task_id,
                guild_id=guild_id,
                channel_id=channel_id,
                attempts=1,
                error="inactive_connection",
            )
            return DispatchResult(
                status="failed",
                task_id=task_id,
                guild_id=guild_id,
                channel_id=channel_id,
                message_id=None,
                attempts=1,
                error="inactive_connection",
            )

        due_at = task["suggested_due_at"] or "n/a"
        content = (
            f"task_id={task_id}\n"
            f"client_name={task['client'] or 'n/a'}\n"
            f"request_summary={task['summary']}\n"
            f"priority={task['priority']}\n"
            f"due_at={due_at}\n"
            "expected_action=confirm|need_info|deadline_set|done"
        )

        for attempt in range(1, self.max_attempts + 1):
            try:
                response = self.adapter.create_message(
                    DiscordDispatchRequest(
                        guild_id=guild_id,
                        channel_id=channel_id,
                        content=content,
                    )
                )
                self.db.create_discord_dispatch_log(
                    task_id=task_id,
                    guild_id=guild_id,
                    channel_id=channel_id,
                    message_id=response.message_id,
                    toolkit=toolkit,
                    attempt=attempt,
                    status="dispatched",
                    error=None,
                    retry_after_seconds=None,
                )
                self.db.create_task_event(
                    task_id=task_id,
                    event_type="discord_dispatched",
                    payload={
                        "guild_id": guild_id,
                        "channel_id": channel_id,
                        "message_id": response.message_id,
                        "toolkit": toolkit,
                    },
                )
                return DispatchResult(
                    status="dispatched",
                    task_id=task_id,
                    guild_id=guild_id,
                    channel_id=channel_id,
                    message_id=response.message_id,
                    attempts=attempt,
                    error=None,
                )
            except DiscordApiError as exc:
                retry_after = exc.retry_after_seconds
                non_retryable = exc.status_code in {400, 401, 403, 404}
                if exc.code in {"permission_denied", "role_hierarchy_violation"}:
                    non_retryable = True

                self.db.create_discord_dispatch_log(
                    task_id=task_id,
                    guild_id=guild_id,
                    channel_id=channel_id,
                    message_id=None,
                    toolkit=toolkit,
                    attempt=attempt,
                    status="failed",
                    error=exc.message,
                    retry_after_seconds=retry_after,
                )

                if non_retryable:
                    self._dead_letter(
                        task_id=task_id,
                        guild_id=guild_id,
                        channel_id=channel_id,
                        attempts=attempt,
                        error=exc.message,
                    )
                    return DispatchResult(
                        status="failed",
                        task_id=task_id,
                        guild_id=guild_id,
                        channel_id=channel_id,
                        message_id=None,
                        attempts=attempt,
                        error=exc.message,
                    )

                if attempt >= self.max_attempts:
                    self._dead_letter(
                        task_id=task_id,
                        guild_id=guild_id,
                        channel_id=channel_id,
                        attempts=attempt,
                        error=exc.message,
                    )
                    return DispatchResult(
                        status="failed",
                        task_id=task_id,
                        guild_id=guild_id,
                        channel_id=channel_id,
                        message_id=None,
                        attempts=attempt,
                        error=exc.message,
                    )

                delay = retry_after if (exc.status_code == 429 and retry_after is not None) else compute_backoff_seconds(attempt)
                self.sleep_fn(delay)

        self._dead_letter(
            task_id=task_id,
            guild_id=guild_id,
            channel_id=channel_id,
            attempts=self.max_attempts,
            error="unknown_dispatch_failure",
        )
        return DispatchResult(
            status="failed",
            task_id=task_id,
            guild_id=guild_id,
            channel_id=channel_id,
            message_id=None,
            attempts=self.max_attempts,
            error="unknown_dispatch_failure",
        )

    def _dead_letter(self, task_id: int, guild_id: str, channel_id: str, attempts: int, error: str) -> None:
        self.db.create_dead_letter(
            category="discord_dispatch",
            reference_id=str(task_id),
            error=error,
            payload={
                "task_id": task_id,
                "guild_id": guild_id,
                "channel_id": channel_id,
            },
            retry_attempts=attempts,
        )


class GatewayReadinessService:
    def __init__(self, status_provider: Optional[Callable[[], Optional[str]]] = None):
        self.status_provider = status_provider or (lambda: "connected")

    def check(self) -> GatewayReadinessResult:
        try:
            status = self.status_provider()
        except Exception:
            return GatewayReadinessResult(
                gateway="uazapi",
                ready=False,
                instance_status="unavailable",
                reason_code="uazapi_status_unavailable",
            )

        normalized = (status or "").strip().lower()
        if normalized == "connected":
            return GatewayReadinessResult(
                gateway="uazapi",
                ready=True,
                instance_status="connected",
                reason_code="uazapi_connected",
            )
        if normalized == "disconnected":
            return GatewayReadinessResult(
                gateway="uazapi",
                ready=False,
                instance_status="disconnected",
                reason_code="uazapi_disconnected",
            )
        if normalized in {"unavailable", "error", "unknown", ""}:
            return GatewayReadinessResult(
                gateway="uazapi",
                ready=False,
                instance_status="unavailable",
                reason_code="uazapi_status_unavailable",
            )

        return GatewayReadinessResult(
            gateway="uazapi",
            ready=False,
            instance_status=normalized,
            reason_code="uazapi_status_unknown",
        )


class DiscordInboundService:
    def __init__(self, db: Database):
        self.db = db

    def process_event(self, event: DiscordInboundEvent) -> DiscordInboundProcessResult:
        idempotency_key = event.idempotency_key or event.event_id
        dedup = self.db.insert_discord_inbound_if_new(idempotency_key, event.model_dump(mode="json"))
        if isinstance(dedup, ExistingInboundDiscordEvent):
            return DiscordInboundProcessResult(
                status="duplicate",
                task_id=None,
                task_status=None,
                mapped_event=None,
                client_message=None,
            )

        task_id = self._extract_task_id(event.content)
        if task_id is None:
            return DiscordInboundProcessResult(
                status="invalid",
                task_id=None,
                task_status=None,
                mapped_event=None,
                client_message=None,
            )

        task = self.db.get_task(task_id)
        if task is None:
            return DiscordInboundProcessResult(
                status="ignored",
                task_id=task_id,
                task_status=None,
                mapped_event=None,
                client_message=None,
            )

        mapped = self._map_command(event.content)
        if mapped is None:
            return DiscordInboundProcessResult(
                status="ignored",
                task_id=task_id,
                task_status=task["status"],
                mapped_event=None,
                client_message=None,
            )

        next_status = resolve_next_status(task["status"], mapped)
        if next_status is None:
            return DiscordInboundProcessResult(
                status="ignored",
                task_id=task_id,
                task_status=task["status"],
                mapped_event=mapped,
                client_message=None,
            )

        transition_payload = {
            "from_state": task["status"],
            "to_state": next_status,
            "trigger": mapped,
            "actor_type": "team",
            "actor_id": event.user_id,
            "timestamp": event.timestamp.astimezone(timezone.utc).isoformat(),
            "source_ref": event.message_id,
            "guild_id": event.guild_id,
            "channel_id": event.channel_id,
        }
        self.db.update_task_status(task_id, next_status)
        self.db.create_task_event(task_id, "task_transition", transition_payload)

        client_message = self._build_client_message(mapped, task_id)
        if mapped == "team_done":
            self.db.create_task_event(
                task_id,
                "client_confirmation_requested",
                {
                    "task_id": task_id,
                    "requested_at": datetime.now(timezone.utc).isoformat(),
                    "source_ref": event.message_id,
                },
            )
        if client_message:
            self.db.create_task_event(
                task_id,
                "client_status_message_prepared",
                {
                    "task_id": task_id,
                    "text": client_message,
                    "generated_at": datetime.now(timezone.utc).isoformat(),
                },
            )

        return DiscordInboundProcessResult(
            status="processed",
            task_id=task_id,
            task_status=next_status,
            mapped_event=mapped,
            client_message=client_message,
        )

    def _extract_task_id(self, content: str) -> Optional[int]:
        match = re.search(r"task_id\s*=\s*(\d+)", content, flags=re.IGNORECASE)
        if not match:
            return None
        return int(match.group(1))

    def _map_command(self, content: str) -> Optional[str]:
        text = content.lower()
        if "confirmed" in text or "confirm" in text:
            return "team_confirmed"
        if "need_info" in text or "need info" in text:
            return "needs_clarification"
        if "deadline_set" in text or "deadline set" in text:
            return "team_confirmed"
        if "done" in text:
            return "team_done"
        return None

    def _build_client_message(self, mapped_event: str, task_id: int) -> Optional[str]:
        if mapped_event == "team_confirmed":
            return f"Atualizacao da tarefa {task_id}: equipe confirmou inicio da execucao."
        if mapped_event == "needs_clarification":
            return f"Atualizacao da tarefa {task_id}: precisamos de informacoes adicionais para avancar."
        if mapped_event == "team_done":
            return f"Atualizacao da tarefa {task_id}: execucao concluida, aguardando sua confirmacao final."
        return None


class ClientConfirmationService:
    def __init__(self, db: Database):
        self.db = db

    def process_response(self, event: ClientConfirmationEvent) -> tuple[str, int, str, Optional[str]]:
        task = self.db.get_task(event.task_id)
        if task is None:
            return ("invalid", event.task_id, "not_found", None)

        current_status = str(task["status"])
        if current_status != "aguardando_confirmacao_cliente":
            return ("ignored", event.task_id, current_status, None)

        trigger = "client_confirmed_yes" if event.response == "resolved_yes" else "client_confirmed_no"
        next_status = resolve_next_status(current_status, trigger)
        if next_status is None:
            return ("invalid", event.task_id, current_status, None)

        closed_at = event.timestamp.astimezone(timezone.utc).isoformat() if next_status == "concluido" else None
        self.db.update_task_status(event.task_id, next_status, closed_at=closed_at)
        self.db.create_task_event(
            event.task_id,
            "task_transition",
            {
                "from_state": current_status,
                "to_state": next_status,
                "trigger": trigger,
                "actor_type": "client",
                "actor_id": event.client_id,
                "timestamp": event.timestamp.astimezone(timezone.utc).isoformat(),
                "source_ref": event.source_message_id,
            },
        )
        return ("processed", event.task_id, next_status, closed_at)

    def send_confirmation_reminders(self, waiting_minutes: int, now: Optional[datetime] = None) -> tuple[int, int]:
        reference_now = now or datetime.now(timezone.utc)
        reminders_sent = 0
        tasks = self.db.list_waiting_confirmation_tasks()
        for task in tasks:
            task_id = int(task["id"])
            events = self.db.list_task_events(task_id)
            done_event_time = self._latest_event_time(events, "task_transition", trigger="team_done")
            if done_event_time is None:
                continue
            if done_event_time > reference_now - timedelta(minutes=waiting_minutes):
                continue
            self.db.create_task_event(
                task_id,
                "client_confirmation_reminder",
                {
                    "task_id": task_id,
                    "sent_at": reference_now.isoformat(),
                    "waiting_minutes": waiting_minutes,
                },
            )
            reminders_sent += 1
        return (len(tasks), reminders_sent)

    def _latest_event_time(self, events, event_type: str, trigger: str) -> Optional[datetime]:
        latest = None
        for event in events:
            if event["event_type"] != event_type:
                continue
            payload = json.loads(event["payload_json"])
            if payload.get("trigger") != trigger:
                continue
            ts = payload.get("timestamp") or event["created_at"]
            if ts is None:
                continue
            if "T" in ts:
                candidate = datetime.fromisoformat(ts.replace("Z", "+00:00"))
                if candidate.tzinfo is None:
                    candidate = candidate.replace(tzinfo=timezone.utc)
            else:
                candidate = datetime.strptime(ts, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
            if latest is None or candidate > latest:
                latest = candidate
        return latest
