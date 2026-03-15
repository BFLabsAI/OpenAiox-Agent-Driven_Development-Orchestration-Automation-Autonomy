# Imported Redistribution Map

This file records how the useful contents of `clients/itarget/imports` were promoted into the canonical client template structure.

## Canonical Structure

- `00-context/imported/`
  - iTarget client context, guidelines, and integrations extracted from the historical agent framework docs.
- `01-docs/raw/`
  - raw API docs, requests/responses, snapshots, SQL, migrations, evals, and dashboard reference files.
- `01-docs/pretty/`
  - curated analyses, eval summaries, and product-facing technical docs.
- `02-workflows/imported/`
  - imported n8n workflow exports from the historical workspace.
- `03-prompts/agents/`
  - main agent prompt, sub-agent prompts, and prompt version history.
- `03-prompts/general-purpose/`
  - prompt engineering notes reused across prompts.
- `04-general-docs/imported-organization/`
  - changelogs, framework references, SQL support files, and this map.

## Promoted Sources

- `imports/Itarget/agent-framework/clientes/italo/docs/*.md`
  - promoted into `00-context/imported/`
- `imports/Itarget/docs/*`
  - promoted into `01-docs/raw/imported-api/` and selected docs into `01-docs/pretty/`
- `imports/Itarget/requests_and_outputs/automations/*`
  - promoted into `01-docs/raw/imported-requests-and-outputs/`
- `imports/Itarget/Evals-italo/*`
  - promoted into `01-docs/raw/imported-evals/` and selected evals into `01-docs/pretty/`
- `imports/Itarget/database/*`
  - promoted into `01-docs/raw/imported-database/`
- `imports/Itarget/supabase-itarget/migrations/*`
  - promoted into `01-docs/raw/imported-supabase/`
- `imports/Itarget/workflows/*.json`
  - promoted into `02-workflows/imported/`
- `imports/Itarget/prompt-agente-principal-italo.md`
  - promoted into `03-prompts/agents/italo/main-agent.md`
- `imports/Itarget/versions/*.md`
  - promoted into `03-prompts/agents/italo/versions/`
- `imports/Itarget/sub-agents/*.md`
  - promoted into `03-prompts/agents/sub-agents/`
- `imports/templates/*.md`
  - promoted into `04-general-docs/imported-organization/`

## Preserved In Place

The following remain in `imports/` as historical archive and were not promoted as canonical sources:

- generated dashboard artifacts such as `.next/`, `.vercel/`, and `node_modules/`
- duplicate prompt archive under `versions copy/`
- historical framework internals that are useful as archive but not normative for the client workspace

## Deletion Rule

`imports/` should only be deleted after explicitly deciding that:

1. no remaining file inside it is needed as historical source
2. dashboard source code and framework internals are either promoted elsewhere or intentionally discarded
3. duplicate/generated artifacts have been reviewed and are no longer needed
