# Story: Client Confirmation and Closed-Loop Resolution

## Story ID
STORY-CGM-001.4

## Epic
Intelligent Client Group Management

## Status
Done

## User Story
As a client,
I want to confirm whether a request is truly resolved before closure,
so that tasks are only closed when outcome is validated.

## Scope
- On internal `done`, ask client confirmation
- Close only on explicit `resolved_yes`
- Reopen to execution on `resolved_no`

## Acceptance Criteria
1. Internal completion triggers client confirmation request.
2. Task remains open in `aguardando_confirmacao_cliente` until response.
3. Positive confirmation closes task with closure timestamp.
4. Negative confirmation moves task back to `em_execucao`.
5. Timeout/no-response path keeps task open and reminds client.
6. Tests validate state machine transitions.

## Deliverables
- Closure workflow handler
- Confirmation response parser
- Reopen transition rules
- Tests for confirmation decision paths
