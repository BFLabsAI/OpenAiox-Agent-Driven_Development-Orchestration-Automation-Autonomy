# 01 — AIOX Reality Map

This document is the first serious attempt to describe the AIOX system **as it actually exists in BF-OS**, not as an imagined architecture.

It is not yet the complete deep audit. It is the first grounded map built from direct inspection of the current repository structure and selected canonical files.

Its job is to establish the right framing for integration with OpenClaw.

## Primary conclusion

AIOX is not just a collection of personas.

It is a layered framework with at least these visible dimensions:

- agent/persona definitions
- command surfaces
- workflow definitions
- squad definitions
- orchestration modules
- execution modules
- validation and compatibility layers
- infrastructure/tooling modules
- registry/manifest/config systems
- environment-specific adaptation layers for multiple AI surfaces

This matters because OpenClaw integration should aim for **faithful hosting and execution of AIOX concepts**, not a lossy roleplay approximation.

## Reality check: what AIOX clearly already has

Based on the current BF-OS structure, AIOX already appears to have native support or explicit design intent for:

- specialized role-based agents
- star-command command surfaces
- multi-step workflows defined in YAML
- squad structures defined in YAML + schema
- orchestration modules
- subagent dispatch / parallel execution concepts
- execution state and result aggregation concepts
- permissions and quality gate layers
- memory/context/session support
- compatibility tracking across multiple AI environments

That means many things previously treated as “possible future improvements” are more accurately described as **existing AIOX capabilities that OpenClaw needs to map well**.

## 1. AIOX is a role system with concrete command surfaces

The agent directory is not just persona flavor text.

Observed path:

- `bf-os/.aiox-core/development/agents/`

Observed supporting catalog:

- `bf-os/.aiox-core/development/agents/agents-overview.md`

The overview file shows that each major agent exposes:

- a defined role
- concrete core capabilities
- best-use-case guidance
- a command surface, usually expressed as `*commands`

Examples observed:

- `@dev` has commands like `*develop`, `*build`, `*run-tests`, `*apply-qa-fixes`
- `@architect` has commands like `*create-plan`, `*map-codebase`, `*create-context`
- `@qa` has commands like `*review`, `*gate`, `*risk-profile`, `*create-fix-request`
- `@dg-cmo` has commands like `*run-demand-generation-cycle`, `*align-team-priorities`
- `@squad-creator` has commands for squad design and validation

Implication:

AIOX agents should be modeled as **role + command-capable operators**, not just “prompt personas with a name”.

For OpenClaw integration, that means any serious parity effort should consider not only role identity but also the practical command/workflow affordances implied by the AIOX agent.

## 2. AIOX has formal workflow assets

Observed path:

- `bf-os/.aiox-core/development/workflows/`

Observed files include:

- `spec-pipeline.yaml`
- `story-development-cycle.yaml`
- `development-cycle.yaml`
- `epic-orchestration.yaml`
- `qa-loop.yaml`
- multiple greenfield and brownfield workflow definitions

The workflow README states that workflows are defined in YAML and represent multi-step processes that can be executed by AIOX agents.

Implication:

Workflows are not an incidental documentation pattern. They are a first-class asset type.

For OpenClaw integration, this means parity is not just “load agent markdown.” It likely also means:

- understanding how workflows are selected
- understanding how workflows are executed or represented in practice
- deciding how OpenClaw should preserve workflow fidelity when hosting AIOX behavior

## 3. AIOX has formal squad constructs

Observed path:

- `bf-os/squads/`

Observed example:

- `bf-os/squads/dg-demand-generation-squad/squad.yaml`

The observed squad file includes:

- metadata like name/version/title/description
- explicit AIOX version/type
- component membership lists for tasks, agents, workflows, checklists, templates, tools, scripts
- config references
- dependencies
- tags

That is very important.

This is not “we can imagine squads one day.”
This is “squads are already real package-like structures in BF-OS.”

Implication:

If OpenClaw is meant to use AIOX completely, squad execution or squad representation should be treated as a real integration concern for v1 parity, not as a future nice-to-have.

## 4. AIOX has execution/orchestration internals

Observed path:

- `bf-os/.aiox-core/core/`

Observed modules include:

### Orchestration-related

- `core/orchestration/master-orchestrator.js`
- `core/orchestration/workflow-orchestrator.js`
- `core/orchestration/workflow-executor.js`
- `core/orchestration/agent-invoker.js`
- `core/orchestration/executor-assignment.js`
- `core/orchestration/task-complexity-classifier.js`
- `core/orchestration/subagent-prompt-builder.js`
- `core/orchestration/skill-dispatcher.js`

### Execution-related

- `core/execution/subagent-dispatcher.js`
- `core/execution/parallel-executor.js`
- `core/execution/result-aggregator.js`
- `core/execution/build-orchestrator.js`
- `core/execution/autonomous-build-loop.js`
- `core/execution/wave-executor.js`
- `core/execution/context-injector.js`

Implication:

AIOX already contains a serious internal model of:

- orchestration
- dispatch
- parallelism
- result collection
- context injection
- autonomous execution patterns

So any OpenClaw integration effort that assumes “we need to invent orchestration for AIOX” is starting from the wrong premise.

The better premise is:

- discover what AIOX orchestration model already exists
- then determine how OpenClaw can host, preserve, or adapt it

## 5. AIOX has layered context/synapse architecture

Observed path:

- `bf-os/.aiox-core/core/synapse/`

Observed layers include:

- `l0-constitution`
- `l1-global`
- `l2-agent`
- `l3-workflow`
- `l4-task`
- `l5-squad`
- `l6-keyword`
- `l7-star-command`

Implication:

This is a huge clue.

It strongly suggests that AIOX already has a layered context resolution model for how behavior is assembled.

That means the true integration problem may not simply be “load one persona file into OpenClaw”. It may actually involve mapping multiple AIOX context layers into OpenClaw session/runtime behavior.

This is a major reason the reality-map step matters.

## 6. AIOX has governance, validation, and compatibility machinery

Observed areas include:

- `core/quality-gates/`
- `core/permissions/`
- `core/registry/`
- `core/ids/`
- `infrastructure/contracts/compatibility/`
- `infrastructure/scripts/validate-*`

Observed compatibility contract:

- `bf-os/.aiox-core/infrastructure/contracts/compatibility/aiox-4.0.4.yaml`

Implication:

AIOX already thinks in terms of:

- quality control
- permission models
- registry/manifest integrity
- compatibility across environments

OpenClaw should therefore be treated as an integration target that may need an explicit parity contract, rather than an ad hoc runtime that “just loads markdowns”.

## 7. AIOX already spans multiple AI environments

Observed environment-specific or tool-specific adaptation artifacts include:

- `.claude/...`
- `.codex/...`
- `.gemini/...`
- `.github/agents/...`
- `.agents/skills/...`

Examples observed:

- `bf-os/.codex/agents/squad-creator.md`
- `bf-os/.gemini/commands/aiox-squad-creator.toml`
- `bf-os/.claude/skills/squads`

Implication:

OpenClaw should not be thought of as “the place where AIOX begins.”
It should be thought of as **another environment adapter** that needs explicit mapping into an already multi-surface system.

That framing is much better.

## 8. OpenClaw-side reality already mirrors much of the AIOX agent set

Observed OpenClaw installed agents under:

- `~/.openclaw/agents/`

Observed overlap includes:

- `main`
- `architect`
- `dev`
- `qa`
- `pm`
- `po`
- `sm`
- `devops`
- `dg-cmo`
- `copy-chief`
- `founder-growth-lead`
- `analytics-dashboard-lead`
- `crm-lifecycle-lead`
- `sales-qualification-lead`
- `social-media-manager`
- `revops-strategist`
- `skill-manager`
- `squad-creator`
- `falcon`
- `aiox-master`

Implication:

There is already significant structural mirroring between AIOX roles and OpenClaw agent ids on this machine.

That means the OpenClaw side is not blank. There is already a local embodiment of the AIOX team.

But what is still unclear is:

- how much of that embodiment is fully wired
- whether those OpenClaw agents actually inherit/execute the deeper AIOX behavior model
- whether they are only mirrored as identities today

That uncertainty should drive the next spec documents.

## 9. What this changes about the definition of v1

Before this reality pass, one could describe v1 as “good hybrid architecture”.

After this reality pass, that is not enough.

A more correct definition of v1 is:

**OpenClaw can host and execute the AIOX system with enough fidelity that roles, workflows, squads, orchestration patterns, and runtime behaviors are not reduced to shallow imitation.**

That does not necessarily mean full line-by-line parity with every internal implementation detail on day one.

But it does mean the bar is much higher than:

- loading role markdown
- spawning arbitrary workers
- writing nice routing prose

## 10. What still needs deeper reading

This reality map is a grounded first pass, but it is not yet the full audit.

The next deep-read passes should focus on at least these areas:

### A. Orchestration internals

Read more deeply:

- `bf-os/.aiox-core/core/orchestration/*`
- especially workflow executor, master orchestrator, agent invoker, executor assignment, and subagent prompt builder

Goal:

- understand how AIOX decides execution paths today
- understand how agents, workflows, and subagents are connected

### B. Execution internals

Read more deeply:

- `bf-os/.aiox-core/core/execution/*`

Goal:

- understand how subagent dispatch, parallelism, aggregation, and autonomous loops really work

### C. Synapse/layering model

Read more deeply:

- `bf-os/.aiox-core/core/synapse/*`

Goal:

- understand how layered context is assembled
- understand whether OpenClaw integration should model layered prompt/context injection

### D. Squad system

Read more deeply:

- squad schemas
- more squad examples
- squad creator assets

Goal:

- understand whether squads are mainly packaging, execution structures, or both

### E. Compatibility and adapters

Read more deeply:

- compatibility contracts
- Codex/Gemini/Claude adapter artifacts

Goal:

- understand how OpenClaw should be treated as another adaptation target

## 11. Implications for the next specs

This document changes the roadmap.

The next specs should not begin with “invent orchestration.”
They should begin with:

- what already exists in AIOX
- what OpenClaw already mirrors
- what exact parity target matters for v1
- what parts are already basically compatible
- what parts need translation or implementation work

That is why the next logical documents are:

- `02-openclaw-capability-map.md`
- `03-integration-target-spec.md`
- `04-gap-analysis.md`

## 12. Bottom line

AIOX is already much more complete than a casual role-system reading suggests.

The core integration challenge is not to invent a smart agent architecture.
The challenge is to **understand the actual AIOX infrastructure deeply enough to host it faithfully inside OpenClaw**.

That is the working thesis from this reality map.
