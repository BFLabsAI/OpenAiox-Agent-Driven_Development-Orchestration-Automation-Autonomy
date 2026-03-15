from __future__ import annotations

import os
from datetime import datetime
from typing import Callable, Optional

from fastapi import FastAPI
from fastapi import Query

from .classifier import TriageAgent
from .db import Database
from .discord_adapter import DiscordAdapter, build_discord_adapter_from_env
from .models import (
    ClientConfirmationEvent,
    ClientConfirmationReminderRequest,
    ClientConfirmationReminderResponse,
    ClientConfirmationResponse,
    ClientWeeklyReportRequest,
    ClientWeeklyReportResponse,
    DiscordDispatchRequestBody,
    DiscordDispatchResponseBody,
    DiscordInboundEvent,
    DiscordInboundResponse,
    GatewayReadinessResponse,
    HealthAlertRequest,
    HealthAlertResponse,
    HealthMetricsResponse,
    IngestResponse,
    IncomingWhatsAppEvent,
    InternalReportResponse,
    SlaCheckRequest,
    SlaCheckResponse,
)
from .observability import ObservabilityService
from .reporting import ReportingService
from .service import (
    ClientConfirmationService,
    DiscordDelegationService,
    DiscordInboundService,
    GatewayReadinessService,
    InboundTriageService,
)
from .sla import SlaService


def create_app(
    db_path: Optional[str] = None,
    confidence_threshold: Optional[float] = None,
    classifier: Optional[TriageAgent] = None,
    discord_adapter: Optional[DiscordAdapter] = None,
    gateway_status_provider: Optional[Callable[[], Optional[str]]] = None,
) -> FastAPI:
    def _parse_iso(ts: str) -> datetime:
        return datetime.fromisoformat(ts.replace(" ", "+").replace("Z", "+00:00"))

    resolved_db_path = db_path or os.getenv("DB_PATH", "./data/client_group_manager.db")
    resolved_threshold = (
        confidence_threshold
        if confidence_threshold is not None
        else float(os.getenv("TRIAGE_CONFIDENCE_THRESHOLD", "0.70"))
    )

    db = Database(resolved_db_path)
    triage_classifier = classifier or TriageAgent()
    triage_service = InboundTriageService(
        db=db,
        classifier=triage_classifier,
        confidence_threshold=resolved_threshold,
    )
    readiness_service = GatewayReadinessService(
        status_provider=gateway_status_provider or (lambda: os.getenv("UAZAPI_INSTANCE_STATUS", "connected"))
    )
    delegation_service = DiscordDelegationService(
        db=db,
        adapter=discord_adapter or build_discord_adapter_from_env(),
        gateway_readiness_checker=readiness_service.check,
    )
    inbound_discord_service = DiscordInboundService(db=db)
    client_confirmation_service = ClientConfirmationService(db=db)
    sla_service = SlaService(db=db)
    reporting_service = ReportingService(db=db)
    observability_service = ObservabilityService(db=db)

    app = FastAPI(title="Client Group Manager Service", version="0.2.0")
    app.state.db = db

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/events/whatsapp", response_model=IngestResponse)
    def ingest_whatsapp(event: IncomingWhatsAppEvent) -> IngestResponse:
        result = triage_service.process(event)
        return IngestResponse(
            status=result.status,
            message_id=result.message_id,
            task_id=result.task_id,
            label=result.label,
            confidence=result.confidence,
            needs_clarification=result.needs_clarification,
        )

    @app.post("/tasks/{task_id}/dispatch/discord", response_model=DiscordDispatchResponseBody)
    def dispatch_task_to_discord(task_id: int, body: DiscordDispatchRequestBody) -> DiscordDispatchResponseBody:
        result = delegation_service.dispatch_task(task_id=task_id, guild_id=body.guild_id, channel_id=body.channel_id)
        return DiscordDispatchResponseBody(
            status=result.status,
            task_id=result.task_id,
            guild_id=result.guild_id,
            channel_id=result.channel_id,
            message_id=result.message_id,
            attempts=result.attempts,
            error=result.error,
        )

    @app.get("/gateway/readiness", response_model=GatewayReadinessResponse)
    def gateway_readiness() -> GatewayReadinessResponse:
        result = readiness_service.check()
        return GatewayReadinessResponse(
            gateway="uazapi",
            ready=result.ready,
            instance_status=result.instance_status,
            reason_code=result.reason_code,
        )

    @app.post("/events/discord", response_model=DiscordInboundResponse)
    def ingest_discord_event(event: DiscordInboundEvent) -> DiscordInboundResponse:
        result = inbound_discord_service.process_event(event)
        return DiscordInboundResponse(
            status=result.status,
            task_id=result.task_id,
            task_status=result.task_status,
            mapped_event=result.mapped_event,
            client_message=result.client_message,
        )

    @app.post("/jobs/sla-check", response_model=SlaCheckResponse)
    def run_sla_check(body: SlaCheckRequest) -> SlaCheckResponse:
        result = sla_service.run(
            no_response_minutes=body.no_response_minutes,
            stale_minutes=body.stale_minutes,
            max_followups=body.max_followups,
            now=body.now,
        )
        return SlaCheckResponse(
            checked_tasks=result.checked_tasks,
            followups=result.followups,
            escalations=result.escalations,
            actions=[
                {
                    "task_id": item.task_id,
                    "action": item.action,
                    "reason": item.reason,
                    "timestamp": item.timestamp,
                }
                for item in result.actions
            ],
        )

    @app.post("/events/client-confirmation", response_model=ClientConfirmationResponse)
    def ingest_client_confirmation(event: ClientConfirmationEvent) -> ClientConfirmationResponse:
        status, task_id, task_status, closed_at = client_confirmation_service.process_response(event)
        return ClientConfirmationResponse(
            status=status,
            task_id=task_id,
            task_status=task_status,
            closed_at=closed_at,
        )

    @app.post("/jobs/client-confirmation-reminders", response_model=ClientConfirmationReminderResponse)
    def run_client_confirmation_reminders(
        body: ClientConfirmationReminderRequest,
    ) -> ClientConfirmationReminderResponse:
        checked_tasks, reminders_sent = client_confirmation_service.send_confirmation_reminders(
            waiting_minutes=body.waiting_minutes,
            now=body.now,
        )
        return ClientConfirmationReminderResponse(
            checked_tasks=checked_tasks,
            reminders_sent=reminders_sent,
        )

    @app.get("/reports/internal", response_model=InternalReportResponse)
    def get_internal_report(
        start: str = Query(...),
        end: str = Query(...),
        client_name: Optional[str] = Query(default=None),
    ) -> InternalReportResponse:
        report = reporting_service.internal_report(
            start=_parse_iso(start),
            end=_parse_iso(end),
            client=client_name,
        )
        return InternalReportResponse(
            backlog_open=report.backlog_open,
            overdue_open=report.overdue_open,
            avg_first_response_minutes=report.avg_first_response_minutes,
            avg_execution_minutes=report.avg_execution_minutes,
        )

    @app.post("/jobs/reports/client-weekly", response_model=ClientWeeklyReportResponse)
    def run_client_weekly_report(body: ClientWeeklyReportRequest) -> ClientWeeklyReportResponse:
        summary = reporting_service.client_weekly_summary(
            client=body.client,
            start=body.start,
            end=body.end,
            attempt=body.attempt,
        )
        return ClientWeeklyReportResponse(
            client=summary.client,
            window_start=summary.window_start,
            window_end=summary.window_end,
            delivered=summary.delivered,
            pending=summary.pending,
            next_steps=summary.next_steps,
            summary_text=summary.summary_text,
        )

    @app.get("/metrics/health", response_model=HealthMetricsResponse)
    def get_health_metrics(stale_minutes: int = Query(default=120, ge=1)) -> HealthMetricsResponse:
        metrics = observability_service.health_metrics(stale_minutes=stale_minutes)
        return HealthMetricsResponse(
            queue_depth=metrics.queue_depth,
            failed_dispatches=metrics.failed_dispatches,
            stale_tasks=metrics.stale_tasks,
        )

    @app.post("/jobs/alerts/health", response_model=HealthAlertResponse)
    def run_health_alerts(body: HealthAlertRequest) -> HealthAlertResponse:
        alerted, reason = observability_service.maybe_send_alert(
            stale_minutes=body.stale_minutes,
            max_failed_dispatches=body.max_failed_dispatches,
            max_stale_tasks=body.max_stale_tasks,
        )
        return HealthAlertResponse(alerted=alerted, reason=reason)

    return app


app = create_app()
