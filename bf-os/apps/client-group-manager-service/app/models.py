from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


Label = Literal["pedido", "duvida", "reclamacao", "nova_tarefa", "feedback"]


class IncomingWhatsAppEvent(BaseModel):
    event_id: str
    idempotency_key: Optional[str] = None
    group_id: str
    sender_id: str
    sender_name: Optional[str] = None
    sender_role: Optional[str] = None
    client: Optional[str] = None
    text: str = Field(min_length=1)
    timestamp: datetime
    raw: dict = Field(default_factory=dict)


class ClassificationResult(BaseModel):
    label: Label
    confidence: float = Field(ge=0.0, le=1.0)
    summary: str
    priority: Literal["baixa", "media", "alta"] = "media"
    suggested_due_at: Optional[datetime] = None


class IngestResponse(BaseModel):
    status: Literal["processed", "duplicate"]
    message_id: int
    task_id: Optional[int] = None
    label: Optional[Label] = None
    confidence: Optional[float] = None
    needs_clarification: bool = False


class DiscordDispatchRequestBody(BaseModel):
    guild_id: str
    channel_id: str


class DiscordDispatchResponseBody(BaseModel):
    status: Literal["dispatched", "failed"]
    task_id: int
    guild_id: str
    channel_id: str
    message_id: Optional[str] = None
    attempts: int
    error: Optional[str] = None


class DiscordInboundEvent(BaseModel):
    event_id: str
    idempotency_key: Optional[str] = None
    guild_id: str
    channel_id: str
    message_id: str
    user_id: str
    username: Optional[str] = None
    content: str = Field(min_length=1)
    timestamp: datetime


class DiscordInboundResponse(BaseModel):
    status: Literal["processed", "duplicate", "ignored", "invalid"]
    task_id: Optional[int] = None
    task_status: Optional[str] = None
    mapped_event: Optional[str] = None
    client_message: Optional[str] = None


class SlaCheckRequest(BaseModel):
    no_response_minutes: int = Field(default=30, ge=1)
    stale_minutes: int = Field(default=120, ge=1)
    max_followups: int = Field(default=2, ge=0)
    now: Optional[datetime] = None


class SlaActionModel(BaseModel):
    task_id: int
    action: Literal["followup", "escalation"]
    reason: Literal["no_response", "overdue", "stale"]
    timestamp: str


class SlaCheckResponse(BaseModel):
    checked_tasks: int
    followups: int
    escalations: int
    actions: list[SlaActionModel]


class ClientConfirmationEvent(BaseModel):
    task_id: int
    response: Literal["resolved_yes", "resolved_no"]
    client_id: str
    source_message_id: str
    timestamp: datetime


class ClientConfirmationResponse(BaseModel):
    status: Literal["processed", "ignored", "invalid"]
    task_id: int
    task_status: str
    closed_at: Optional[str] = None


class ClientConfirmationReminderRequest(BaseModel):
    waiting_minutes: int = Field(default=120, ge=1)
    now: Optional[datetime] = None


class ClientConfirmationReminderResponse(BaseModel):
    checked_tasks: int
    reminders_sent: int


class InternalReportResponse(BaseModel):
    backlog_open: int
    overdue_open: int
    avg_first_response_minutes: float
    avg_execution_minutes: float


class ClientWeeklyReportRequest(BaseModel):
    client: str
    start: datetime
    end: datetime
    attempt: int = Field(default=1, ge=1)


class ClientWeeklyReportResponse(BaseModel):
    client: str
    window_start: str
    window_end: str
    delivered: int
    pending: int
    next_steps: list[str]
    summary_text: str


class HealthMetricsResponse(BaseModel):
    queue_depth: int
    failed_dispatches: int
    stale_tasks: int


class HealthAlertRequest(BaseModel):
    stale_minutes: int = Field(default=120, ge=1)
    max_failed_dispatches: int = Field(default=0, ge=0)
    max_stale_tasks: int = Field(default=0, ge=0)


class HealthAlertResponse(BaseModel):
    alerted: bool
    reason: Optional[str] = None


class GatewayReadinessResponse(BaseModel):
    gateway: Literal["uazapi"]
    ready: bool
    instance_status: str
    reason_code: str
