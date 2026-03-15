# Task State Machine

## States
- `aberto`
- `em_execucao`
- `aguardando_confirmacao_cliente`
- `concluido`
- `bloqueado` (operational exception)

## Allowed Transitions
1. `aberto -> em_execucao`
2. `aberto -> bloqueado`
3. `em_execucao -> aguardando_confirmacao_cliente`
4. `em_execucao -> bloqueado`
5. `aguardando_confirmacao_cliente -> concluido`
6. `aguardando_confirmacao_cliente -> em_execucao` (client says unresolved)
7. `bloqueado -> em_execucao`
8. `bloqueado -> aberto` (manual reset before work starts)

Disallowed:
- Any direct transition to `concluido` without confirmation state

## Transition Triggers
- `task_created` => `aberto`
- `team_confirmed` => `em_execucao`
- `team_done` => `aguardando_confirmacao_cliente`
- `client_confirmed_yes` => `concluido`
- `client_confirmed_no` => `em_execucao`
- `dependency_missing|needs_clarification` => `bloqueado`

## SLA Timers
- `t_first_response`: from `task_created` until first `team_confirmed`
- `t_execution`: from `em_execucao` start until `team_done`
- `t_confirmation`: from `aguardando_confirmacao_cliente` until client response

## Escalation Rules
- No response within `sla_response_minutes` -> reminder
- No response after `n` reminders -> escalate owner
- Overdue execution (`now > due_at`) -> overdue alert + escalation policy

## Required Metadata on Every Transition
- `task_id`
- `from_state`
- `to_state`
- `trigger`
- `actor_type` (`system|team|client|manager`)
- `actor_id`
- `timestamp`
- `source_ref` (message/event id)
