from __future__ import annotations

from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class TransitionRule:
    trigger: str
    from_state: str
    to_state: str


ALLOWED_TRANSITIONS: dict[tuple[str, str], str] = {
    ("aberto", "team_confirmed"): "em_execucao",
    ("aberto", "needs_clarification"): "bloqueado",
    ("aberto", "dependency_missing"): "bloqueado",
    ("em_execucao", "team_done"): "aguardando_confirmacao_cliente",
    ("em_execucao", "needs_clarification"): "bloqueado",
    ("em_execucao", "dependency_missing"): "bloqueado",
    ("aguardando_confirmacao_cliente", "client_confirmed_yes"): "concluido",
    ("aguardando_confirmacao_cliente", "client_confirmed_no"): "em_execucao",
    ("bloqueado", "team_confirmed"): "em_execucao",
}


def resolve_next_status(current: str, trigger: str) -> Optional[str]:
    return ALLOWED_TRANSITIONS.get((current, trigger))
