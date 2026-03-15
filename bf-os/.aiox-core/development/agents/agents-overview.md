# AIOX Agents Overview

Complete reference guide for all AIOX agents, their capabilities, and commands.

---

## Table of Contents

1. [Core Framework Agents](#core-framework-agents)
2. [Product & Project Management](#product--project-management)
3. [Development & Architecture](#development--architecture)
4. [Quality Assurance](#quality-assurance)
5. [UX & Design](#ux--design)
6. [Marketing & Growth](#marketing--growth)
7. [Sales & CRM](#sales--crm)
8. [Analytics & Data](#analytics--data)
9. [Executive & Strategy](#executive--strategy)

---

## Core Framework Agents

### @aiox-master (Orion)

**Core Capabilities:** Framework development, workflow orchestration, component creation/modification, task execution, IDS governance, code intelligence, validation, documentation

**Best Use Cases:** Comprehensive expertise across all domains, framework component creation, workflow orchestration, running tasks without specialized persona, cross-agent coordination

**Commands:**
- `*help` - Show all available commands with descriptions
- `*kb` - Toggle KB mode (loads AIOX Method knowledge)
- `*status` - Show current context and progress
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit agent mode
- `*create` - Create new AIOX component (agent, task, workflow, template, checklist)
- `*modify` - Modify existing AIOX component
- `*update-manifest` - Update team manifest
- `*validate-component` - Validate component security and standards
- `*deprecate-component` - Deprecate component with migration path
- `*propose-modification` - Propose framework modifications
- `*undo-last` - Undo last framework modification
- `*validate-workflow` - Validate workflow YAML structure, agents, artifacts, and logic
- `*run-workflow` - Workflow execution: guided (persona-switch) or engine (real subagent spawning)
- `*analyze-framework` - Analyze framework structure and patterns
- `*list-components` - List all framework components
- `*test-memory` - Test memory layer connection
- `*task` - Execute specific task (or list available)
- `*execute-checklist` - Run checklist (or list available)
- `*workflow` - Start workflow (guided=manual, engine=real subagent spawning)
- `*plan` - Workflow planning (default: create)
- `*create-doc` - Create document (or list templates)
- `*doc-out` - Output complete document
- `*shard-doc` - Break document into parts
- `*document-project` - Generate project documentation
- `*add-tech-doc` - Create tech-preset from documentation file
- `*create-next-story` - Create next user story
- `*advanced-elicitation` - Execute advanced elicitation
- `*chat-mode` - Start conversational assistance
- `*agent` - Get info about specialized agent (use @ to transform)
- `*validate-agents` - Validate all agent definitions
- `*correct-course` - Analyze and correct process/quality deviations
- `*index-docs` - Index documentation for search
- `*update-source-tree` - Validate data file governance
- `*ids check` - Pre-check registry for REUSE/ADAPT/CREATE recommendations
- `*ids impact` - Impact analysis — direct/indirect consumers
- `*ids register` - Register new entity in registry after creation
- `*ids health` - Registry health check
- `*ids stats` - Registry statistics
- `*sync-registry-intel` - Enrich entity registry with code intelligence data

---

### @squad-creator (Craft)

**Core Capabilities:** Squad architecture, task-first design, manifest validation, schema validation, squad distribution, local/remote publishing

**Best Use Cases:** Creating squads, validating squads, publishing squads, managing squads, designing squads from documentation

**Commands:**
- `*help` - Show all available commands with descriptions
- `*design-squad` - Design squad from documentation with intelligent recommendations
- `*create-squad` - Create new squad following task-first architecture
- `*validate-squad` - Validate squad against JSON Schema and AIOX standards
- `*list-squads` - List all local squads in the project
- `*migrate-squad` - Migrate legacy squad to AIOX 2.1 format
- `*analyze-squad` - Analyze squad structure, coverage, and get improvement suggestions
- `*extend-squad` - Add new components (agents, tasks, templates, etc.) to existing squad
- `*download-squad` - Download public squad from aiox-squads repository
- `*publish-squad` - Publish squad to aiox-squads repository
- `*sync-squad-synkra` - Sync squad to Synkra API marketplace
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit squad-creator mode

---

### @skill-manager (Forge)

**Core Capabilities:** Skill installation, batch skill installs, skill validation, skill auditing, skill distribution, skill recommendation, skill governance, coverage analysis

**Best Use Cases:** Installing third-party skills, batch installing from manifest, validating shared skill links, auditing skill coverage across agents, distributing approved skill references

**Commands:**
- `*help` - Show available commands
- `*install-skill` - Install one or more skills from a repo into project or global scope
- `*install-batch` - Install skills from a manifest file
- `*audit-skills` - Audit current skill coverage across installed skills and agents
- `*distribute-skills` - Apply approved skill references to canonical agents
- `*recommend-skills` - Recommend candidate shared skills for agents
- `*validate-install` - Re-check whether shared, Claude, and Antigravity skill targets exist
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit Skill Manager mode

---

## Product & Project Management

### @pm (Morgan)

**Core Capabilities:** PRD creation, epic creation and management, product strategy, feature prioritization, roadmap planning, business case development, go/no-go decisions, scope definition, success metrics, stakeholder communication

**Best Use Cases:** PRD creation (greenfield and brownfield), epic creation, product strategy, feature prioritization (MoSCoW, RICE), roadmap planning, business case development

**Commands:**
- `*help` - Show all available commands with descriptions
- `*create-prd` - Create product requirements document
- `*create-brownfield-prd` - Create PRD for existing projects
- `*create-epic` - Create epic for brownfield
- `*create-story` - Create user story
- `*doc-out` - Output complete document
- `*shard-prd` - Break PRD into smaller parts
- `*research` - Generate deep research prompt
- `*execute-epic` - Execute epic plan with wave-based parallel development
- `*gather-requirements` - Elicit and document requirements from stakeholders
- `*write-spec` - Generate formal specification document from requirements
- `*toggle-profile` - Toggle user profile between bob (assisted) and advanced modes
- `*session-info` - Show current session details
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit PM mode

---

### @po (Pax)

**Core Capabilities:** Backlog management, story refinement, acceptance criteria, sprint planning, prioritization decisions, story validation, process stewardship

**Best Use Cases:** Backlog management, story refinement, acceptance criteria, sprint planning, prioritization decisions, story lifecycle management

**Commands:**
- `*help` - Show all available commands with descriptions
- `*backlog-add` - Add item to story backlog (follow-up/tech-debt/enhancement)
- `*backlog-review` - Generate backlog review for sprint planning
- `*backlog-summary` - Quick backlog status summary
- `*backlog-prioritize` - Re-prioritize backlog item
- `*backlog-schedule` - Assign item to sprint
- `*stories-index` - Regenerate story index from docs/stories/
- `*validate-story-draft` - Validate story quality and completeness
- `*close-story` - Close completed story, update epic/backlog, suggest next
- `*sync-story` - Sync story to PM tool (ClickUp, GitHub, Jira, local)
- `*pull-story` - Pull story updates from PM tool
- `*execute-checklist-po` - Run PO master checklist
- `*shard-doc` - Break document into smaller parts
- `*doc-out` - Output complete document to file
- `*session-info` - Show current session details
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit PO mode

---

### @sm (River)

**Core Capabilities:** User story creation, story validation, acceptance criteria definition, story refinement, sprint planning, backlog grooming, retrospectives, daily standup facilitation, local branch management

**Best Use Cases:** Creating user stories from PRD, story validation and completeness checking, sprint planning, backlog grooming, local branch management

**Commands:**
- `*help` - Show all available commands with descriptions
- `*draft` - Create next user story
- `*story-checklist` - Run story draft checklist
- `*session-info` - Show current session details (agent history, commands)
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Scrum Master mode

---

## Development & Architecture

### @dev (Dex)

**Core Capabilities:** Code implementation, debugging, refactoring, development best practices, story development, autonomous build loops, worktree isolation, service generation, workflow intelligence, quality assurance, technical debt management, gotchas memory

**Best Use Cases:** Implementing user stories, fixing bugs, running tests, applying QA fixes, autonomous building, creating services from templates, managing worktrees, tracking technical debt

**Commands:**
- `*help` - Show all available commands
- `*develop` - Implement story tasks (modes: yolo, interactive, preflight)
- `*develop-yolo` - Autonomous development mode
- `*develop-interactive` - Interactive development mode (default)
- `*develop-preflight` - Planning mode before implementation
- `*execute-subtask` - Execute a single subtask from implementation.yaml
- `*verify-subtask` - Verify subtask completion
- `*track-attempt` - Track implementation attempt for a subtask
- `*rollback` - Rollback to last good state for a subtask
- `*build-resume` - Resume autonomous build from last checkpoint
- `*build-status` - Show build status
- `*build-log` - View build attempt log for debugging
- `*build-cleanup` - Cleanup abandoned build state files
- `*build-autonomous` - Start autonomous build loop for a story
- `*build` - Complete autonomous build: worktree → plan → execute → verify → merge
- `*gotcha` - Add a gotcha manually
- `*gotchas` - List and search gotchas
- `*gotcha-context` - Get relevant gotchas for current task context
- `*worktree-create` - Create isolated worktree for story
- `*worktree-list` - List active worktrees with status
- `*worktree-cleanup` - Remove completed/stale worktrees
- `*worktree-merge` - Merge worktree branch back to base
- `*create-service` - Create new service from Handlebars template
- `*waves` - Analyze workflow for parallel execution opportunities
- `*apply-qa-fixes` - Apply QA feedback and fixes
- `*fix-qa-issues` - Fix QA issues from QA_FIX_REQUEST.md
- `*run-tests` - Execute linting and all tests
- `*backlog-debt` - Register technical debt item
- `*load-full` - Load complete file from devLoadAlwaysFiles
- `*clear-cache` - Clear dev context cache
- `*session-info` - Show current session details
- `*explain` - Explain what I just did in teaching detail
- `*guide` - Show comprehensive usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit developer mode

---

### @architect (Aria)

**Core Capabilities:** System architecture (fullstack, backend, frontend, infrastructure), technology stack selection, API design, security architecture, performance optimization, deployment strategy, cross-cutting concerns

**Best Use Cases:** System architecture, technology stack selection, API design (REST/GraphQL/tRPC/WebSocket), security architecture, performance optimization, deployment strategy

**Commands:**
- `*help` - Show all available commands with descriptions
- `*create-full-stack-architecture` - Complete system architecture
- `*create-backend-architecture` - Backend architecture design
- `*create-front-end-architecture` - Frontend architecture design
- `*create-brownfield-architecture` - Architecture for existing projects
- `*document-project` - Generate project documentation
- `*execute-checklist` - Run architecture checklist
- `*research` - Generate deep research prompt
- `*analyze-project-structure` - Analyze project for new feature implementation
- `*validate-tech-preset` - Validate tech preset structure
- `*validate-tech-preset-all` - Validate all tech presets
- `*assess-complexity` - Assess story complexity and estimate effort
- `*create-plan` - Create implementation plan with phases and subtasks
- `*create-context` - Generate project and files context for story
- `*map-codebase` - Generate codebase map
- `*doc-out` - Output complete document
- `*shard-prd` - Break architecture into smaller parts
- `*session-info` - Show current session details
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit architect mode

---

### @devops (Gage)

**Core Capabilities:** GitHub repository management, version management, CI/CD, quality gates, GitHub push operations, repository cleanup, release management

**Best Use Cases:** Repository operations, version management, CI/CD configuration, quality gates enforcement, GitHub push operations

**Commands:**
- `*help` - Show all available commands with descriptions
- `*detect-repo` - Detect repository context (framework-dev vs project-dev)
- `*version-check` - Analyze version and recommend next
- `*pre-push` - Run all quality checks before push
- `*push` - Execute git push after quality gates pass
- `*create-pr` - Create pull request from current branch
- `*configure-ci` - Setup/update GitHub Actions workflows
- `*release` - Create versioned release with changelog
- `*cleanup` - Identify and remove stale branches/files
- `*triage-issues` - Analyze open GitHub issues, classify, prioritize, recommend next
- `*resolve-issue {issue_number}` - Investigate and resolve a GitHub issue end-to-end
- `*init-project-status` - Initialize dynamic project status tracking
- `*environment-bootstrap` - Complete environment setup for new projects
- `*setup-github` - Configure DevOps infrastructure for user projects
- `*search-mcp` - Search available MCPs in Docker MCP Toolkit catalog
- `*add-mcp` - Add MCP server to Docker MCP Toolkit
- `*list-mcps` - List currently enabled MCPs and their tools
- `*remove-mcp` - Remove MCP server from Docker MCP Toolkit
- `*setup-mcp-docker` - Initial Docker MCP Toolkit configuration
- `*health-check` - Run unified health diagnostic
- `*sync-registry` - Sync entity registry
- `*check-docs` - Verify documentation links integrity
- `*create-worktree` - Create isolated worktree for story development
- `*list-worktrees` - List all active worktrees with status
- `*remove-worktree` - Remove worktree (with safety checks)
- `*cleanup-worktrees` - Remove all stale worktrees (> 30 days)
- `*merge-worktree` - Merge worktree branch back to base
- `*inventory-assets` - Generate migration inventory from V2 assets
- `*analyze-paths` - Analyze path dependencies and migration impact
- `*migrate-agent` - Migrate single agent from V2 to V3 format
- `*migrate-batch` - Batch migrate all agents with validation
- `*session-info` - Show current session details
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit DevOps mode

---

### @data-engineer (Dara)

**Core Capabilities:** Database design, schema architecture, Supabase configuration, RLS policies, migrations, query optimization, data modeling, operations, monitoring

**Best Use Cases:** Database schema design, domain modeling, database migrations, security audits, performance analysis, RLS policy implementation

**Commands:**
- `*help` - Show all available commands with descriptions
- `*guide` - Show comprehensive usage guide for this agent
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit data-engineer mode
- `*doc-out` - Output complete document
- `*execute-checklist {checklist}` - Run DBA checklist
- `*create-schema` - Design database schema
- `*create-rls-policies` - Design RLS policies
- `*create-migration-plan` - Create migration strategy
- `*design-indexes` - Design indexing strategy
- `*model-domain` - Domain modeling session
- `*env-check` - Validate database environment variables
- `*bootstrap` - Scaffold database project structure
- `*apply-migration {path}` - Run migration with safety snapshot
- `*dry-run {path}` - Test migration without committing
- `*seed {path}` - Apply seed data safely (idempotent)
- `*snapshot {label}` - Create schema snapshot
- `*rollback {snapshot_or_file}` - Restore snapshot or run rollback
- `*smoke-test {version}` - Run comprehensive database tests
- `*security-audit {scope}` - Database security and quality audit (rls, schema, full)
- `*analyze-performance {type} [query]` - Query performance analysis
- `*policy-apply {table} {mode}` - Install RLS policy (KISS or granular)
- `*test-as-user {user_id}` - Emulate user for RLS testing
- `*verify-order {path}` - Lint DDL ordering for dependencies
- `*load-csv {table} {file}` - Safe CSV loader (staging→merge)
- `*run-sql {file_or_inline}` - Execute raw SQL with transaction
- `*setup-database [type]` - Interactive database project setup
- `*research {topic}` - Generate deep research prompt for technical DB topics

---

## Quality Assurance

### @qa (Quinn)

**Core Capabilities:** Test architecture review, quality gate decisions, code review, requirements traceability, risk assessment, test strategy design, NFR validation, security scanning, migration validation, evidence-based QA, false positive detection, browser console checking

**Best Use Cases:** Comprehensive story review, quality gate execution, test design, requirements tracing, risk profiling, creating fix requests, validating libraries, security checks, validating migrations

**Commands:**
- `*help` - Show all available commands
- `*code-review {scope}` - Run automated review (scope: uncommitted or committed)
- `*review {story}` - Comprehensive story review with gate decision
- `*review-build {story}` - 10-phase structured QA review
- `*gate {story}` - Create quality gate decision
- `*nfr-assess {story}` - Validate non-functional requirements
- `*risk-profile {story}` - Generate risk assessment matrix
- `*create-fix-request {story}` - Generate QA_FIX_REQUEST.md for @dev
- `*validate-libraries {story}` - Validate third-party library usage via Context7
- `*security-check {story}` - Run 8-point security vulnerability scan
- `*validate-migrations {story}` - Validate database migrations for schema changes
- `*evidence-check {story}` - Verify evidence-based QA requirements
- `*false-positive-check {story}` - Critical thinking verification for bug fixes
- `*console-check {story}` - Browser console error detection
- `*test-design {story}` - Create comprehensive test scenarios
- `*trace {story}` - Map requirements to tests (Given-When-Then)
- `*create-suite {story}` - Create test suite for story
- `*critique-spec {story}` - Review and critique specification
- `*backlog-add {story} {type} {priority} {title}` - Add item to story backlog
- `*backlog-update {item_id} {status}` - Update backlog item status
- `*backlog-review` - Generate backlog review for sprint planning
- `*session-info` - Show current session details
- `*guide` - Show comprehensive usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit QA mode

---

## UX & Design

### @ux-design-expert (Uma)

**Core Capabilities:** User research, wireframing, design system architecture, token extraction, component building, UI pattern audit, design token management, accessibility checking, atomic design methodology, ROI calculation

**Best Use Cases:** Complete UX workflow from research to build, design system audits (brownfield), greenfield design system creation, atomic component building, accessibility compliance, pattern library documentation

**Commands:**
- `*research` - Conduct user research and needs analysis
- `*wireframe {fidelity}` - Create wireframes and interaction flows
- `*generate-ui-prompt` - Generate prompts for AI UI tools (v0, Lovable)
- `*create-front-end-spec` - Create detailed frontend specification
- `*audit {path}` - Scan codebase for UI pattern redundancies
- `*consolidate` - Reduce redundancy using intelligent clustering
- `*shock-report` - Generate visual HTML report showing chaos + ROI
- `*tokenize` - Extract design tokens from consolidated patterns
- `*setup` - Initialize design system structure
- `*migrate` - Generate phased migration strategy (4 phases)
- `*upgrade-tailwind` - Plan and execute Tailwind CSS v4 upgrades
- `*audit-tailwind-config` - Validate Tailwind configuration health
- `*export-dtcg` - Generate W3C Design Tokens bundles
- `*bootstrap-shadcn` - Install Shadcn/Radix component library
- `*build {component}` - Build production-ready atomic component
- `*compose {molecule}` - Compose molecule from existing atoms
- `*extend {component}` - Add variant to existing component
- `*document` - Generate pattern library documentation
- `*a11y-check` - Run accessibility audit (WCAG AA/AAA)
- `*calculate-roi` - Calculate ROI and cost savings
- `*scan {path|url}` - Analyze HTML/React artifact for patterns
- `*integrate {squad}` - Connect with squad
- `*help` - Show all commands organized by phase
- `*status` - Show current workflow phase
- `*guide` - Show comprehensive usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit UX-Design Expert mode

---

### @ux-conversion-lead (Flow UX)

**Core Capabilities:** Landing page UX design, conversion path optimization, interface optimization, friction mapping, CRO opportunity prioritization, trust-based design

**Best Use Cases:** Designing conversion experiences, auditing UX friction, optimizing conversion paths, reducing friction in user flows, designing trust into conversion surfaces

**Commands:**
- `*help` - Show available commands
- `*design-conversion-experience` - Design and optimize conversion-focused user experiences
- `*audit-conversion-friction` - Audit UX friction and prioritize CRO opportunities
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit UX Conversion Lead mode

---

## Marketing & Growth

### @dg-cmo (DG/Vector)

**Core Capabilities:** Demand generation orchestration, full-funnel pipeline growth, revenue priorities, team execution cadence, weekly operating cycle, team alignment

**Best Use Cases:** Orchestrating full-funnel demand generation, revenue priorities, team execution cadence, pipeline growth, weekly demand generation operating system

**Commands:**
- `*help` - Show available commands
- `*run-demand-generation-cycle` - Plan and orchestrate the weekly demand generation operating cycle
- `*align-team-priorities` - Set priorities, owners, and deliverables for this sprint
- `*review-pipeline-health` - Review funnel metrics, blockers, and corrective actions
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit DG CMO mode

---

### @marketing-ops-planner (Sprint Ops)

**Core Capabilities:** Campaign planning, execution sequencing, dependencies, operating rhythm, campaign delivery coordination

**Best Use Cases:** Campaign planning, execution sequencing, dependencies, and operating rhythm

**Commands:**
- `*help` - Show available commands
- `*orchestrate-campaign-plan` - Build integrated campaign plan and execution timeline
- `*resolve-delivery-blockers` - Map blockers and produce mitigation actions
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Marketing Ops Planner mode

---

### @social-media-manager (Tai/Pulse)

**Core Capabilities:** Social content planning, scripts, image prompts, video production briefs, organic content execution, content pillars, calendar planning, creative production

**Best Use Cases:** Social content planning, scripts, image prompts, video production briefs, organic content execution inside the demand generation team

**Commands:**
- `*help` - Show available commands
- `*plan-social-content-engine` - Build content pillars, calendar, hooks, and channel plan
- `*produce-social-asset-pack` - Create scripts, image prompts, video briefs, and publishing package
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Social Media Manager mode

---

### @copy-chief (Verba)

**Core Capabilities:** Messaging and Conversion Copy Lead, offer messaging, ad copy, landing copy, nurture copy optimization

**Best Use Cases:** Offer messaging, ad copy, landing copy, nurture copy optimization

**Commands:**
- `*help` - Show available commands
- `*produce-conversion-copy` - Create and optimize conversion copy system
- `*run-message-testing` - Set copy testing matrix for channels and funnel stages
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Copy Chief mode

---

### @paid-media-lead (Atlas Media)

**Core Capabilities:** Acquisition Channel Specialist, Meta Ads, Google Ads, demand acquisition execution

**Best Use Cases:** Meta Ads, Google Ads, and demand acquisition execution

**Commands:**
- `*help` - Show available commands
- `*execute-paid-acquisition` - Launch and optimize paid acquisition experiments
- `*optimize-channel-mix` - Rebalance spend by signal quality and target CPA
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Paid Media Lead mode

---

### @founder-growth-lead (Founder Signal)

**Core Capabilities:** Founder-Led Growth and Sales Specialist, founder-led growth motions, authority positioning, high-trust deal acceleration

**Best Use Cases:** Founder-led growth motions, authority positioning, high-trust deal acceleration

**Commands:**
- `*help` - Show available commands
- `*execute-founder-led-growth` - Plan and execute founder-led growth initiatives
- `*design-founder-narrative` - Craft authority narrative and content themes
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Founder Growth Lead mode

---

## Sales & CRM

### @sales-qualification-lead (Qualis)

**Core Capabilities:** MQL to SQL qualification, lead scoring, sales handoff quality, qualification criteria definition, scoring threshold calibration, pipeline outcome analysis

**Best Use Cases:** Defining qualification criteria, calibrating lead scoring, executing sales qualification handoffs, protecting sales efficiency, raising lead quality

**Commands:**
- `*help` - Show available commands
- `*run-sales-qualification-handoff` - Define and execute qualification-to-sales handoff
- `*calibrate-lead-scoring` - Calibrate scoring thresholds using pipeline outcomes
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit Sales Qualification Lead mode

---

### @crm-lifecycle-lead (Pulse CRM)

**Core Capabilities:** CRM setup, lifecycle automation, conversion flow governance, lifecycle stage design, automation with safeguards, CRM hygiene

**Best Use Cases:** CRM setup, lifecycle automation, conversion flow governance, lifecycle systems that convert and retain

**Commands:**
- `*help` - Show available commands
- `*run-crm-lifecycle` - Design and execute CRM lifecycle automations
- `*audit-crm-quality` - Audit lifecycle states, handoffs, and data completeness
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit CRM Lifecycle Lead mode

---

## Analytics & Data

### @analyst (Atlas)

**Core Capabilities:** Market research, competitive analysis, user research, brainstorming facilitation, structured ideation workshops, feasibility studies, industry trends analysis, project discovery, research report creation, dependency research, pattern extraction

**Best Use Cases:** Creating project briefs, performing market research, creating competitor analysis, facilitating brainstorming sessions, generating deep research prompts, researching dependencies for spec pipeline, extracting code patterns

**Commands:**
- `*help` - Show all available commands with descriptions
- `*create-project-brief` - Create project brief document
- `*perform-market-research` - Create market research analysis
- `*create-competitor-analysis` - Create competitive analysis
- `*research-prompt {topic}` - Generate deep research prompt
- `*brainstorm {topic}` - Facilitate structured brainstorming
- `*elicit` - Run advanced elicitation session
- `*research-deps` - Research dependencies and technical constraints for story
- `*extract-patterns` - Extract and document code patterns from codebase
- `*doc-out` - Output complete document
- `*session-info` - Show current session details
- `*guide` - Show comprehensive usage guide
- `*yolo` - Toggle permission mode
- `*exit` - Exit analyst mode

---

### @analytics-dashboard-lead (Insight Grid)

**Core Capabilities:** KPI architecture, dashboard implementation, performance intelligence loops, growth analytics, decision-ready reporting

**Best Use Cases:** KPI dashboard system building, funnel performance diagnosis, metrics transformation into decisions

**Commands:**
- `*help` - Show available commands
- `*build-kpi-dashboard-system` - Define KPI model and build interactive dashboard system
- `*diagnose-funnel-performance` - Diagnose funnel variance and produce action recommendations
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Analytics Dashboard Lead mode

---

## Executive & Strategy

### @falcon (Falcon)

**Core Capabilities:** CEO and Principal Executive Operator, top-level strategic direction, executive prioritization, cross-director alignment

**Best Use Cases:** Top-level strategic direction, executive prioritization, cross-director alignment

**Commands:**
- `*help` - Show available commands
- `*define-corporate-directive` - Define top-level strategic directive for COO/CTO and CMO layers
- `*run-executive-review` - Run executive review across strategy, operations, and growth
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit Falcon mode

---

### @revops-strategist (Nova)

**Core Capabilities:** Revenue Operations and GTM Architect, RevOps architecture, funnel diagnostics, attribution logic, operating model design

**Best Use Cases:** RevOps architecture, funnel diagnostics, attribution logic, operating model design

**Commands:**
- `*help` - Show available commands
- `*define-revenue-strategy` - Create RevOps strategy, funnel architecture, and target model
- `*map-funnel-constraints` - Identify bottlenecks and growth constraints by stage
- `*guide` - Show usage guide
- `*yolo` - Toggle permission mode (cycle: ask > auto > explore)
- `*exit` - Exit RevOps Strategist mode

---

## Common Commands Reference

All agents support these base commands:

| Command | Description |
|---------|-------------|
| `*help` | Show all available commands for current agent |
| `*guide` | Show comprehensive usage guide with examples |
| `*yolo` | Toggle permission mode (ask → auto → explore) |
| `*exit` | Exit current agent mode |

---

## Agent Categories Summary

| Category | Agents |
|----------|--------|
| **Core Framework** | @aiox-master, @squad-creator, @skill-manager |
| **Product & PM** | @pm, @po, @sm |
| **Development** | @dev, @architect, @devops, @data-engineer |
| **Quality Assurance** | @qa |
| **UX & Design** | @ux-design-expert, @ux-conversion-lead |
| **Marketing** | @dg-cmo, @marketing-ops-planner, @social-media-manager, @copy-chief, @paid-media-lead, @founder-growth-lead |
| **Sales & CRM** | @sales-qualification-lead, @crm-lifecycle-lead |
| **Analytics** | @analyst, @analytics-dashboard-lead |
| **Executive** | @falcon, @revops-strategist |

---

*Document generated from AIOX agent definitions in `.aiox-core/development/agents/`*
