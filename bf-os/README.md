# BF-OS

Your personal operating system for building, operating, and scaling BFLabsAI workflows.

## What This Is

BF-OS is your personal OS for:

- Running AI-assisted workflows with structured agent rules.
- Managing product, operations, and growth artifacts in one workspace.
- Keeping CLI-first execution with observability and repeatable process.
- Orchestrating agent skills across Codex/Claude environments.

This repository is not a generic template. It is your personal command center and execution environment.

## Core Principles

Project behavior follows the rules in `AGENTS.md` and `.aiox-core/constitution.md`.

High-level priorities:

1. CLI First
2. Observability Second
3. UI Third
4. Story-driven execution under `docs/stories/`

## Repository Structure

- `AGENTS.md`: Project operating instructions for agents.
- `.aiox-core/`: Core AIOX framework and governance artifacts.
- `.aiox/`: Local AIOX runtime/sync folders.
- `../legacy-archive/`: Legacy archive retained for rollback and history.
- `.codex/`, `.claude/`, `.agent/`, `.agents/`, `.kilocode/`: Agent configs and skills across environments.
- `docs/stories/`: Story-based execution artifacts.
- `BF-Marketing-Projects/`: Marketing assets, funnels, and campaign work.

## Personal OS Workflows

Use BF-OS as your daily ops layer:

1. Define work as stories in `docs/stories/`.
2. Execute primarily through CLI agents and scripted commands.
3. Validate quality gates before delivery.
4. Keep artifacts, prompts, and operational context versioned together.

## Quality Gates

Before completing implementation work, run:

```bash
npm run lint
npm run typecheck
npm test
```

Also update story checklist + file list before concluding work.

## Common Commands

From project instructions:

Run framework commands from `.aiox-core`:

```bash
cd .aiox-core
npm run lint
npm run typecheck
npm test
npm run build
```

## Setup Notes

This workspace currently contains `package.json` in `.aiox-core/` and another app-specific one under `BF-Marketing-Projects/LP-FUNIL_DIAGNOSTICO/`. Run commands in the appropriate subproject for the workflow you are touching.

Example:

```bash
cd .aiox-core
npm install
```

## Legacy Archive

Treat AIOX as the canonical framework for active work.

- Use `.aiox-core/` and `.aiox/` for new changes and operational guidance.
- Treat `../legacy-archive/` as archive-only sources for rollback, migration history, and historical inspection.
- Avoid introducing new legacy-first documentation or commands.

## Ownership and Scope

BF-OS is your personal system architecture and operating layer for BFLabsAI execution. It centralizes:

- Process standards
- Agent behavior
- Tactical execution assets
- Strategic operating knowledge

Treat this repo as the source of truth for how you run your personal AI-native operations.

## License

Private/personal use unless you explicitly choose to publish under a separate license.
