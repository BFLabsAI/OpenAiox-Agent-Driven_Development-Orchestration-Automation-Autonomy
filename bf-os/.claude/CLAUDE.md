# Synkra AIOX Development Rules for Claude Code

You are working with Synkra AIOX, an AI-orchestrated system for product and software execution in this workspace.

## Canonical Operation

- Treat `AIOX` as the canonical framework for this repository.
- Use `.aiox-core/` as the active framework surface.
- Use `.aiox/` as the active runtime namespace when runtime state is required.
- Treat `../legacy-archive/` as the archive-only surface unless a task explicitly requires historical artifacts.

## Constitution

Project behavior is governed by `.aiox-core/constitution.md`.

Core principles:
- CLI First
- Agent Authority
- Story-Driven Development
- No Invention
- Quality First
- Absolute Imports

Automatic gates should be assumed active unless the repo explicitly disables them.

## Agent System

### Agent Activation

- Agents are activated with `@agent-name` syntax such as `@dev`, `@qa`, `@architect`, `@pm`, `@po`, `@sm`, `@analyst`.
- The master agent is `@aiox-master`.
- Agent commands use the `*` prefix, such as `*help`, `*task`, `*workflow`, `*exit`.

### Agent Context

When an agent is active:
- follow that agent's specific persona and workflow
- stay inside that agent's authority boundaries
- keep the current story and artifact context updated

## Development Methodology

### Story-Driven Development

1. Work from stories in `docs/stories/`.
2. Update progress by changing checklist items from `[ ]` to `[x]`.
3. Maintain the File List in the active story.
4. Implement only what the acceptance criteria and existing artifacts support.

### Code Standards

- Write clear, maintainable code that follows existing patterns.
- Include explicit error handling where failures are meaningful.
- Add or update tests for behavioral changes.
- Keep changes scoped and easy to review.

### Testing Requirements

- Run `npm run lint`
- Run `npm run typecheck`
- Run `npm test`
- Run build validation when the relevant package or workflow requires it

## AIOX Framework Structure

```text
.aiox-core/
├── core/                  # Runtime, orchestration, manifests, hooks support
├── development/           # Agents, tasks, templates, workflows, checklists
├── data/                  # Registry, KB, technical preferences, configs
├── manifests/             # Declarative manifests and schemas
└── constitution.md        # Governance source of truth

docs/
└── stories/               # Story-driven execution artifacts
```

## Framework vs Project Boundary

The workspace follows a 4-layer model:

| Layer | Mutability | Paths | Notes |
|-------|------------|-------|-------|
| L1 Framework Core | Never modify casually | `.aiox-core/core/`, `.aiox-core/constitution.md` | Protected core behavior |
| L2 Framework Definitions | Change only intentionally | `.aiox-core/development/` | Tasks, templates, workflows, checklists |
| L3 Project Configuration | Mutable with care | `.aiox-core/data/`, project config files | Project-specific framework data |
| L4 Project Runtime | Normal working area | `docs/stories/`, `packages/`, `tests/`, `squads/` | Main delivery surface |

If a task is about migrating or maintaining the framework itself, edits in L1-L3 may be expected. Otherwise, default to the project/runtime layers.

## Workflow Execution

### Task Execution Pattern

1. Read the full task or workflow definition.
2. Identify elicitation points and blocking dependencies.
3. Execute sequentially unless parallelism is explicitly safe.
4. Report progress clearly.
5. Validate outcomes before marking work complete.

### Interactive Workflows

- Workflows with elicitation require user input.
- Present options clearly and keep defaults pragmatic.
- Do not skip mandatory interaction steps defined by the framework.

## Rules System

Claude loads contextual rules from `.claude/rules/`.

Key rule families:
- `agent-authority.md`
- `agent-handoff.md`
- `agent-memory-imports.md`
- `coderabbit-integration.md`
- `ids-principles.md`
- `mcp-usage.md`
- `story-lifecycle.md`
- `workflow-execution.md`

Treat those files as the detailed operational policy for their domains.

## Code Intelligence

AIOX code intelligence is optional and should degrade gracefully.

- If configured, use `.aiox-core/core/code-intel/`.
- If unavailable, continue without enrichment rather than failing the workflow.
- Diagnostics should be aligned with the AIOX toolchain, not the legacy archive.

## Common Commands

### Agent Commands

- `*help`
- `*task {name}`
- `*workflow {name}`
- `*exit`

### Development Commands

- `npm run dev`
- `npm test`
- `npm run lint`
- `npm run build`

Run commands from the package that actually owns them. In this repository, framework-level commands should generally be executed from `.aiox-core/` unless a root-level package is added later.

## Debugging and Diagnostics

### Debug Mode

```bash
export AIOX_DEBUG=true
```

### Runtime Logs

Prefer AIOX runtime paths and hook outputs when inspecting orchestration behavior.

### Trace Workflow Execution

Use the AIOX CLI and framework diagnostics that exist in `.aiox-core/` for tracing and health checks.

## Claude Code Usage Guidelines

### Performance

- Prefer batched tool calls when possible.
- Use parallel execution for independent operations.
- Avoid loading unnecessary context.

### Tool Usage

- Prefer dedicated tools for search, editing, and task delegation.
- Batch related reads.
- Keep edits targeted.

### Session Management

- Track the active story throughout the session.
- Update progress as work completes.
- Keep docs synchronized with behavior changes.

### Error Recovery

- Include actionable recovery suggestions.
- Preserve context needed for rollback or follow-up fixes.
- Call out manual steps explicitly when automation is insufficient.

## Legacy Archive Compatibility

- Archived artifacts may remain in the repository for migration history or rollback.
- Do not treat archived docs or runtime paths as canonical unless the task explicitly targets legacy recovery.
- When archive material and AIOX instructions conflict, follow the AIOX path.

---
*Synkra AIOX Claude Code Configuration*
