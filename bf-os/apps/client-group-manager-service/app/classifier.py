from __future__ import annotations

from datetime import datetime, timedelta, timezone

from .models import ClassificationResult, IncomingWhatsAppEvent


class TriageAgent:
    """Deterministic classifier placeholder for Story 001.1.

    This mirrors an Agno-style structured output boundary. Replacing this
    implementation with a real Agno agent should not change the service layer.
    """

    def classify(self, event: IncomingWhatsAppEvent) -> ClassificationResult:
        text = event.text.lower()
        now = datetime.now(timezone.utc)

        if any(k in text for k in ["erro", "falha", "quebrou", "urgente", "reclama"]):
            return ClassificationResult(
                label="reclamacao",
                confidence=0.9,
                summary=event.text[:140],
                priority="alta",
                suggested_due_at=now + timedelta(days=1),
            )

        if any(k in text for k in ["preciso", "fazer", "entregar", "tarefa", "pedido"]):
            return ClassificationResult(
                label="nova_tarefa",
                confidence=0.86,
                summary=event.text[:140],
                priority="media",
                suggested_due_at=now + timedelta(days=3),
            )

        if any(k in text for k in ["como", "duvida", "pode me explicar", "?", "qual"]):
            return ClassificationResult(
                label="duvida",
                confidence=0.74,
                summary=event.text[:140],
                priority="media",
                suggested_due_at=now + timedelta(days=2),
            )

        if any(k in text for k in ["obrigado", "parabens", "feedback", "bom trabalho"]):
            return ClassificationResult(
                label="feedback",
                confidence=0.8,
                summary=event.text[:140],
                priority="baixa",
                suggested_due_at=None,
            )

        return ClassificationResult(
            label="pedido",
            confidence=0.55,
            summary=event.text[:140],
            priority="media",
            suggested_due_at=now + timedelta(days=3),
        )
