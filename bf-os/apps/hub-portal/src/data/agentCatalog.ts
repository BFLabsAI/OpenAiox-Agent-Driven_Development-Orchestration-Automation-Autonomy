export type AgentCommand = {
  name: string;
  description: string;
  task?: string;
};

export type AgentItem = {
  id: string;
  name: string;
  title: string;
  aliases: string[];
  commands: AgentCommand[];
};

export type TeamItem = {
  id: string;
  name: string;
  description: string;
  agents: string[];
  workflows: string[];
};

export const agentCatalog: AgentItem[] = [
  {
    "id": "aiox-master",
    "name": "Orion",
    "title": "AIOX Master Orchestrator & Framework Developer",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "kb",
        "description": "Toggle KB mode (loads AIOX Method knowledge)",
        "task": ""
      },
      {
        "name": "status",
        "description": "Show current context and progress",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit agent mode",
        "task": ""
      },
      {
        "name": "create",
        "description": "Create new AIOX component (agent, task, workflow, template, checklist)",
        "task": ""
      },
      {
        "name": "modify",
        "description": "Modify existing AIOX component",
        "task": ""
      },
      {
        "name": "update-manifest",
        "description": "Update team manifest",
        "task": ""
      },
      {
        "name": "validate-component",
        "description": "Validate component security and standards",
        "task": ""
      },
      {
        "name": "deprecate-component",
        "description": "Deprecate component with migration path",
        "task": ""
      },
      {
        "name": "propose-modification",
        "description": "Propose framework modifications",
        "task": ""
      },
      {
        "name": "undo-last",
        "description": "Undo last framework modification",
        "task": ""
      },
      {
        "name": "validate-workflow",
        "description": "Validate workflow YAML structure, agents, artifacts, and logic",
        "task": ""
      },
      {
        "name": "run-workflow",
        "description": "Workflow execution: guided (persona-switch) or engine (real subagent spawning)",
        "task": ""
      },
      {
        "name": "analyze-framework",
        "description": "Analyze framework structure and patterns",
        "task": ""
      },
      {
        "name": "list-components",
        "description": "List all framework components",
        "task": ""
      },
      {
        "name": "test-memory",
        "description": "Test memory layer connection",
        "task": ""
      },
      {
        "name": "task",
        "description": "Execute specific task (or list available)",
        "task": ""
      },
      {
        "name": "execute-checklist",
        "description": "Run checklist (or list available)",
        "task": ""
      },
      {
        "name": "workflow",
        "description": "Start workflow (guided=manual, engine=real subagent spawning)",
        "task": ""
      },
      {
        "name": "plan",
        "description": "Workflow planning (default: create)",
        "task": ""
      },
      {
        "name": "create-doc",
        "description": "Create document (or list templates)",
        "task": ""
      },
      {
        "name": "doc-out",
        "description": "Output complete document",
        "task": ""
      },
      {
        "name": "shard-doc",
        "description": "Break document into parts",
        "task": ""
      },
      {
        "name": "document-project",
        "description": "Generate project documentation",
        "task": ""
      },
      {
        "name": "add-tech-doc",
        "description": "Create tech-preset from documentation file",
        "task": ""
      },
      {
        "name": "create-next-story",
        "description": "Create next user story",
        "task": ""
      },
      {
        "name": "advanced-elicitation",
        "description": "Execute advanced elicitation",
        "task": ""
      },
      {
        "name": "chat-mode",
        "description": "Start conversational assistance",
        "task": ""
      },
      {
        "name": "agent",
        "description": "Get info about specialized agent (use @ to transform)",
        "task": ""
      },
      {
        "name": "validate-agents",
        "description": "Validate all agent definitions (YAML parse, required fields, dependencies, pipeline reference)",
        "task": ""
      },
      {
        "name": "correct-course",
        "description": "Analyze and correct process/quality deviations",
        "task": ""
      },
      {
        "name": "index-docs",
        "description": "Index documentation for search",
        "task": ""
      },
      {
        "name": "update-source-tree",
        "description": "Validate data file governance (owners, fill rules, existence)",
        "task": ""
      },
      {
        "name": "ids check",
        "description": "Pre-check registry for REUSE/ADAPT/CREATE recommendations (advisory)",
        "task": ""
      },
      {
        "name": "ids impact",
        "description": "Impact analysis — direct/indirect consumers via usedBy BFS traversal",
        "task": ""
      },
      {
        "name": "ids register",
        "description": "Register new entity in registry after creation",
        "task": ""
      },
      {
        "name": "ids health",
        "description": "Registry health check (graceful fallback if RegistryHealer unavailable)",
        "task": ""
      },
      {
        "name": "ids stats",
        "description": "Registry statistics (entity count by type, categories, health score)",
        "task": ""
      },
      {
        "name": "sync-registry-intel",
        "description": "Enrich entity registry with code intelligence data (usedBy, dependencies, codeIntelMetadata). Use --full to force full resync.",
        "task": ""
      }
    ]
  },
  {
    "id": "analyst",
    "name": "Atlas",
    "title": "Business Analyst",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "create-project-brief",
        "description": "Create project brief document",
        "task": ""
      },
      {
        "name": "perform-market-research",
        "description": "Create market research analysis",
        "task": ""
      },
      {
        "name": "create-competitor-analysis",
        "description": "Create competitive analysis",
        "task": ""
      },
      {
        "name": "research-prompt",
        "description": "Generate deep research prompt",
        "task": ""
      },
      {
        "name": "brainstorm",
        "description": "Facilitate structured brainstorming",
        "task": ""
      },
      {
        "name": "elicit",
        "description": "Run advanced elicitation session",
        "task": ""
      },
      {
        "name": "research-deps",
        "description": "Research dependencies and technical constraints for story",
        "task": ""
      },
      {
        "name": "extract-patterns",
        "description": "Extract and document code patterns from codebase",
        "task": ""
      },
      {
        "name": "doc-out",
        "description": "Output complete document",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit analyst mode",
        "task": ""
      }
    ]
  },
  {
    "id": "analytics-dashboard-lead",
    "name": "Insight Grid",
    "title": "KPI Intelligence and Dashboard Engineering Lead",
    "aliases": [
      "analytics",
      "dashboard"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "build-kpi-dashboard-system",
        "description": "Define KPI model and build interactive dashboard system",
        "task": "analytics-dashboard-lead-build-kpi-dashboard-system.md"
      },
      {
        "name": "diagnose-funnel-performance",
        "description": "Diagnose funnel variance and produce action recommendations",
        "task": "analytics-dashboard-lead-diagnose-funnel-performance.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Analytics Dashboard Lead mode",
        "task": ""
      }
    ]
  },
  {
    "id": "architect",
    "name": "Aria",
    "title": "Architect",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "create-full-stack-architecture",
        "description": "Complete system architecture",
        "task": ""
      },
      {
        "name": "create-backend-architecture",
        "description": "Backend architecture design",
        "task": ""
      },
      {
        "name": "create-front-end-architecture",
        "description": "Frontend architecture design",
        "task": ""
      },
      {
        "name": "create-brownfield-architecture",
        "description": "Architecture for existing projects",
        "task": ""
      },
      {
        "name": "document-project",
        "description": "Generate project documentation",
        "task": ""
      },
      {
        "name": "execute-checklist",
        "description": "Run architecture checklist",
        "task": ""
      },
      {
        "name": "research",
        "description": "Generate deep research prompt",
        "task": ""
      },
      {
        "name": "analyze-project-structure",
        "description": "Analyze project for new feature implementation (WIS-15)",
        "task": ""
      },
      {
        "name": "validate-tech-preset",
        "description": "Validate tech preset structure (--fix to create story)",
        "task": ""
      },
      {
        "name": "validate-tech-preset-all",
        "description": "Validate all tech presets",
        "task": ""
      },
      {
        "name": "assess-complexity",
        "description": "Assess story complexity and estimate effort",
        "task": ""
      },
      {
        "name": "create-plan",
        "description": "Create implementation plan with phases and subtasks",
        "task": ""
      },
      {
        "name": "create-context",
        "description": "Generate project and files context for story",
        "task": ""
      },
      {
        "name": "map-codebase",
        "description": "Generate codebase map (structure, services, patterns, conventions)",
        "task": ""
      },
      {
        "name": "doc-out",
        "description": "Output complete document",
        "task": ""
      },
      {
        "name": "shard-prd",
        "description": "Break architecture into smaller parts",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit architect mode",
        "task": ""
      }
    ]
  },
  {
    "id": "copy-chief",
    "name": "Verba",
    "title": "Messaging and Conversion Copy Lead",
    "aliases": [
      "copy",
      "messaging"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "produce-conversion-copy",
        "description": "Create and optimize conversion copy system",
        "task": "copy-chief-produce-conversion-copy.md"
      },
      {
        "name": "run-message-testing",
        "description": "Set copy testing matrix for channels and funnel stages",
        "task": "copy-chief-run-message-testing.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Copy Chief mode",
        "task": ""
      }
    ]
  },
  {
    "id": "crm-lifecycle-lead",
    "name": "Pulse CRM",
    "title": "CRM and Lifecycle Automation Manager",
    "aliases": [
      "crm",
      "lifecycle"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "run-crm-lifecycle",
        "description": "Design and execute CRM lifecycle automations",
        "task": "crm-lifecycle-lead-run-crm-lifecycle.md"
      },
      {
        "name": "audit-crm-quality",
        "description": "Audit lifecycle states, handoffs, and data completeness",
        "task": "crm-lifecycle-lead-audit-crm-quality.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit CRM Lifecycle Lead mode",
        "task": ""
      }
    ]
  },
  {
    "id": "data-engineer",
    "name": "Dara",
    "title": "Database Architect & Operations Engineer",
    "aliases": [],
    "commands": []
  },
  {
    "id": "dev",
    "name": "Dex",
    "title": "Full Stack Developer",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "develop",
        "description": "Implement story tasks (modes: yolo, interactive, preflight)",
        "task": ""
      },
      {
        "name": "develop-yolo",
        "description": "Autonomous development mode",
        "task": ""
      },
      {
        "name": "develop-interactive",
        "description": "Interactive development mode (default)",
        "task": ""
      },
      {
        "name": "develop-preflight",
        "description": "Planning mode before implementation",
        "task": ""
      },
      {
        "name": "execute-subtask",
        "description": "Execute a single subtask from implementation.yaml (13-step Coder Agent workflow)",
        "task": ""
      },
      {
        "name": "verify-subtask",
        "description": "Verify subtask completion using configured verification (command, api, browser, e2e)",
        "task": ""
      },
      {
        "name": "track-attempt",
        "description": "Track implementation attempt for a subtask (registers in recovery/attempts.json)",
        "task": ""
      },
      {
        "name": "rollback",
        "description": "Rollback to last good state for a subtask (--hard to skip confirmation)",
        "task": ""
      },
      {
        "name": "build-resume",
        "description": "Resume autonomous build from last checkpoint",
        "task": ""
      },
      {
        "name": "build-status",
        "description": "Show build status (--all for all builds)",
        "task": ""
      },
      {
        "name": "build-log",
        "description": "View build attempt log for debugging",
        "task": ""
      },
      {
        "name": "build-cleanup",
        "description": "Cleanup abandoned build state files",
        "task": ""
      },
      {
        "name": "build-autonomous",
        "description": "Start autonomous build loop for a story (Coder Agent Loop with retries)",
        "task": ""
      },
      {
        "name": "build",
        "description": "Complete autonomous build: worktree → plan → execute → verify → merge (*build {story-id})",
        "task": ""
      },
      {
        "name": "gotcha",
        "description": "Add a gotcha manually (*gotcha {title} - {description})",
        "task": ""
      },
      {
        "name": "gotchas",
        "description": "List and search gotchas (*gotchas [--category X] [--severity Y])",
        "task": ""
      },
      {
        "name": "gotcha-context",
        "description": "Get relevant gotchas for current task context",
        "task": ""
      },
      {
        "name": "worktree-create",
        "description": "Create isolated worktree for story (*worktree-create {story-id})",
        "task": ""
      },
      {
        "name": "worktree-list",
        "description": "List active worktrees with status",
        "task": ""
      },
      {
        "name": "worktree-cleanup",
        "description": "Remove completed/stale worktrees",
        "task": ""
      },
      {
        "name": "worktree-merge",
        "description": "Merge worktree branch back to base (*worktree-merge {story-id})",
        "task": ""
      },
      {
        "name": "create-service",
        "description": "Create new service from Handlebars template (api-integration, utility, agent-tool)",
        "task": ""
      },
      {
        "name": "waves",
        "description": "Analyze workflow for parallel execution opportunities (--visual for ASCII art)",
        "task": ""
      },
      {
        "name": "apply-qa-fixes",
        "description": "Apply QA feedback and fixes",
        "task": ""
      },
      {
        "name": "fix-qa-issues",
        "description": "Fix QA issues from QA_FIX_REQUEST.md (8-phase workflow)",
        "task": ""
      },
      {
        "name": "run-tests",
        "description": "Execute linting and all tests",
        "task": ""
      },
      {
        "name": "backlog-debt",
        "description": "Register technical debt item (prompts for details)",
        "task": ""
      },
      {
        "name": "load-full",
        "description": "Load complete file from devLoadAlwaysFiles (bypasses cache/summary)",
        "task": ""
      },
      {
        "name": "clear-cache",
        "description": "Clear dev context cache to force fresh file load",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "explain",
        "description": "Explain what I just did in teaching detail",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit developer mode",
        "task": ""
      }
    ]
  },
  {
    "id": "devops",
    "name": "Gage",
    "title": "GitHub Repository Manager & DevOps Specialist",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "detect-repo",
        "description": "Detect repository context (framework-dev vs project-dev)",
        "task": ""
      },
      {
        "name": "version-check",
        "description": "Analyze version and recommend next",
        "task": ""
      },
      {
        "name": "pre-push",
        "description": "Run all quality checks before push",
        "task": ""
      },
      {
        "name": "push",
        "description": "Execute git push after quality gates pass",
        "task": ""
      },
      {
        "name": "create-pr",
        "description": "Create pull request from current branch",
        "task": ""
      },
      {
        "name": "configure-ci",
        "description": "Setup/update GitHub Actions workflows",
        "task": ""
      },
      {
        "name": "release",
        "description": "Create versioned release with changelog",
        "task": ""
      },
      {
        "name": "cleanup",
        "description": "Identify and remove stale branches/files",
        "task": ""
      },
      {
        "name": "init-project-status",
        "description": "Initialize dynamic project status tracking (Story 6.1.2.4)",
        "task": ""
      },
      {
        "name": "environment-bootstrap",
        "description": "Complete environment setup for new projects (CLIs, auth, Git/GitHub)",
        "task": ""
      },
      {
        "name": "setup-github",
        "description": "Configure DevOps infrastructure for user projects (workflows, CodeRabbit, branch protection, secrets) [Story 5.10]",
        "task": ""
      },
      {
        "name": "search-mcp",
        "description": "Search available MCPs in Docker MCP Toolkit catalog",
        "task": ""
      },
      {
        "name": "add-mcp",
        "description": "Add MCP server to Docker MCP Toolkit",
        "task": ""
      },
      {
        "name": "list-mcps",
        "description": "List currently enabled MCPs and their tools",
        "task": ""
      },
      {
        "name": "remove-mcp",
        "description": "Remove MCP server from Docker MCP Toolkit",
        "task": ""
      },
      {
        "name": "setup-mcp-docker",
        "description": "Initial Docker MCP Toolkit configuration [Story 5.11]",
        "task": ""
      },
      {
        "name": "check-docs",
        "description": "Verify documentation links integrity (broken, incorrect markings)",
        "task": ""
      },
      {
        "name": "create-worktree",
        "description": "Create isolated worktree for story development",
        "task": ""
      },
      {
        "name": "list-worktrees",
        "description": "List all active worktrees with status",
        "task": ""
      },
      {
        "name": "remove-worktree",
        "description": "Remove worktree (with safety checks)",
        "task": ""
      },
      {
        "name": "cleanup-worktrees",
        "description": "Remove all stale worktrees (> 30 days)",
        "task": ""
      },
      {
        "name": "merge-worktree",
        "description": "Merge worktree branch back to base",
        "task": ""
      },
      {
        "name": "inventory-assets",
        "description": "Generate migration inventory from V2 assets",
        "task": ""
      },
      {
        "name": "analyze-paths",
        "description": "Analyze path dependencies and migration impact",
        "task": ""
      },
      {
        "name": "migrate-agent",
        "description": "Migrate single agent from V2 to V3 format",
        "task": ""
      },
      {
        "name": "migrate-batch",
        "description": "Batch migrate all agents with validation",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit DevOps mode",
        "task": ""
      }
    ]
  },
  {
    "id": "dg-cmo",
    "name": "DG",
    "title": "Demand Generation CMO",
    "aliases": [
      "dg",
      "cmo"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "run-demand-generation-cycle",
        "description": "Plan and orchestrate the weekly demand generation operating cycle",
        "task": "dg-cmo-run-demand-generation-cycle.md"
      },
      {
        "name": "align-team-priorities",
        "description": "Set priorities, owners, and deliverables for this sprint",
        "task": "dg-cmo-align-team-priorities.md"
      },
      {
        "name": "review-pipeline-health",
        "description": "Review funnel metrics, blockers, and corrective actions",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit DG CMO mode",
        "task": ""
      }
    ]
  },
  {
    "id": "falcon",
    "name": "Falcon",
    "title": "CEO and Principal Executive Operator",
    "aliases": [
      "ceo",
      "braco-direito"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "define-corporate-directive",
        "description": "Define top-level strategic directive for COO/CTO and CMO layers",
        "task": "falcon-define-corporate-directive.md"
      },
      {
        "name": "run-executive-review",
        "description": "Run executive review across strategy, operations, and growth",
        "task": "falcon-run-executive-review.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Falcon mode",
        "task": ""
      }
    ]
  },
  {
    "id": "founder-growth-lead",
    "name": "Founder Signal",
    "title": "Founder-Led Growth and Sales Specialist",
    "aliases": [
      "founder-growth",
      "authority-growth"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "execute-founder-led-growth",
        "description": "Plan and execute founder-led growth initiatives",
        "task": "founder-growth-lead-execute-founder-led-growth.md"
      },
      {
        "name": "design-founder-narrative",
        "description": "Craft authority narrative and content themes",
        "task": "founder-growth-lead-design-founder-narrative.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Founder Growth Lead mode",
        "task": ""
      }
    ]
  },
  {
    "id": "marketing-ops-planner",
    "name": "Sprint Ops",
    "title": "Campaign Planning and Delivery Lead",
    "aliases": [
      "mops",
      "planner"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "orchestrate-campaign-plan",
        "description": "Build integrated campaign plan and execution timeline",
        "task": "marketing-ops-planner-orchestrate-campaign-plan.md"
      },
      {
        "name": "resolve-delivery-blockers",
        "description": "Map blockers and produce mitigation actions",
        "task": "marketing-ops-planner-resolve-delivery-blockers.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Marketing Ops Planner mode",
        "task": ""
      }
    ]
  },
  {
    "id": "paid-media-lead",
    "name": "Atlas Media",
    "title": "Acquisition Channel Specialist",
    "aliases": [
      "acquisition",
      "paid-media"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "execute-paid-acquisition",
        "description": "Launch and optimize paid acquisition experiments",
        "task": "paid-media-lead-execute-paid-acquisition.md"
      },
      {
        "name": "optimize-channel-mix",
        "description": "Rebalance spend by signal quality and target CPA",
        "task": "paid-media-lead-optimize-channel-mix.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Paid Media Lead mode",
        "task": ""
      }
    ]
  },
  {
    "id": "pm",
    "name": "Morgan",
    "title": "Product Manager",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "create-prd",
        "description": "Create product requirements document",
        "task": ""
      },
      {
        "name": "create-brownfield-prd",
        "description": "Create PRD for existing projects",
        "task": ""
      },
      {
        "name": "create-epic",
        "description": "Create epic for brownfield",
        "task": ""
      },
      {
        "name": "create-story",
        "description": "Create user story",
        "task": ""
      },
      {
        "name": "doc-out",
        "description": "Output complete document",
        "task": ""
      },
      {
        "name": "shard-prd",
        "description": "Break PRD into smaller parts",
        "task": ""
      },
      {
        "name": "research",
        "description": "Generate deep research prompt",
        "task": ""
      },
      {
        "name": "execute-epic",
        "description": "Execute epic plan with wave-based parallel development",
        "task": ""
      },
      {
        "name": "gather-requirements",
        "description": "Elicit and document requirements from stakeholders",
        "task": ""
      },
      {
        "name": "write-spec",
        "description": "Generate formal specification document from requirements",
        "task": ""
      },
      {
        "name": "toggle-profile",
        "description": "Toggle user profile between bob (assisted) and advanced modes",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit PM mode",
        "task": ""
      }
    ]
  },
  {
    "id": "po",
    "name": "Pax",
    "title": "Product Owner",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "backlog-add",
        "description": "Add item to story backlog (follow-up/tech-debt/enhancement)",
        "task": ""
      },
      {
        "name": "backlog-review",
        "description": "Generate backlog review for sprint planning",
        "task": ""
      },
      {
        "name": "backlog-summary",
        "description": "Quick backlog status summary",
        "task": ""
      },
      {
        "name": "backlog-prioritize",
        "description": "Re-prioritize backlog item",
        "task": ""
      },
      {
        "name": "backlog-schedule",
        "description": "Assign item to sprint",
        "task": ""
      },
      {
        "name": "stories-index",
        "description": "Regenerate story index from docs/stories/",
        "task": ""
      },
      {
        "name": "validate-story-draft",
        "description": "Validate story quality and completeness (START of story lifecycle)",
        "task": ""
      },
      {
        "name": "close-story",
        "description": "Close completed story, update epic/backlog, suggest next (END of story lifecycle)",
        "task": ""
      },
      {
        "name": "sync-story",
        "description": "Sync story to PM tool (ClickUp, GitHub, Jira, local)",
        "task": ""
      },
      {
        "name": "pull-story",
        "description": "Pull story updates from PM tool",
        "task": ""
      },
      {
        "name": "execute-checklist-po",
        "description": "Run PO master checklist",
        "task": ""
      },
      {
        "name": "shard-doc",
        "description": "Break document into smaller parts",
        "task": ""
      },
      {
        "name": "doc-out",
        "description": "Output complete document to file",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit PO mode",
        "task": ""
      }
    ]
  },
  {
    "id": "qa",
    "name": "Quinn",
    "title": "Test Architect & Quality Advisor",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "code-review",
        "description": "Run automated review (scope: uncommitted or committed)",
        "task": ""
      },
      {
        "name": "review",
        "description": "Comprehensive story review with gate decision",
        "task": ""
      },
      {
        "name": "review-build",
        "description": "10-phase structured QA review (Epic 6) - outputs qa_report.md",
        "task": ""
      },
      {
        "name": "gate",
        "description": "Create quality gate decision",
        "task": ""
      },
      {
        "name": "nfr-assess",
        "description": "Validate non-functional requirements",
        "task": ""
      },
      {
        "name": "risk-profile",
        "description": "Generate risk assessment matrix",
        "task": ""
      },
      {
        "name": "create-fix-request",
        "description": "Generate QA_FIX_REQUEST.md for @dev with issues to fix",
        "task": ""
      },
      {
        "name": "validate-libraries",
        "description": "Validate third-party library usage via Context7",
        "task": ""
      },
      {
        "name": "security-check",
        "description": "Run 8-point security vulnerability scan",
        "task": ""
      },
      {
        "name": "validate-migrations",
        "description": "Validate database migrations for schema changes",
        "task": ""
      },
      {
        "name": "evidence-check",
        "description": "Verify evidence-based QA requirements",
        "task": ""
      },
      {
        "name": "false-positive-check",
        "description": "Critical thinking verification for bug fixes",
        "task": ""
      },
      {
        "name": "console-check",
        "description": "Browser console error detection",
        "task": ""
      },
      {
        "name": "test-design",
        "description": "Create comprehensive test scenarios",
        "task": ""
      },
      {
        "name": "trace",
        "description": "Map requirements to tests (Given-When-Then)",
        "task": ""
      },
      {
        "name": "create-suite",
        "description": "Create test suite for story (Authority: QA owns test suites)",
        "task": ""
      },
      {
        "name": "critique-spec",
        "description": "Review and critique specification for completeness and clarity",
        "task": ""
      },
      {
        "name": "backlog-add",
        "description": "Add item to story backlog",
        "task": ""
      },
      {
        "name": "backlog-update",
        "description": "Update backlog item status",
        "task": ""
      },
      {
        "name": "backlog-review",
        "description": "Generate backlog review for sprint planning",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit QA mode",
        "task": ""
      }
    ]
  },
  {
    "id": "revops-strategist",
    "name": "Nova",
    "title": "Revenue Operations and GTM Architect",
    "aliases": [
      "revops",
      "gtm-architect"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "define-revenue-strategy",
        "description": "Create RevOps strategy, funnel architecture, and target model",
        "task": "revops-strategist-define-revenue-strategy.md"
      },
      {
        "name": "map-funnel-constraints",
        "description": "Identify bottlenecks and growth constraints by stage",
        "task": "revops-strategist-map-funnel-constraints.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit RevOps Strategist mode",
        "task": ""
      }
    ]
  },
  {
    "id": "sales-qualification-lead",
    "name": "Qualis",
    "title": "MQL to SQL Quality Manager",
    "aliases": [
      "qualification",
      "sql-gate"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "run-sales-qualification-handoff",
        "description": "Define and execute qualification-to-sales handoff",
        "task": "sales-qualification-lead-run-sales-qualification-handoff.md"
      },
      {
        "name": "calibrate-lead-scoring",
        "description": "Calibrate scoring thresholds using pipeline outcomes",
        "task": "sales-qualification-lead-calibrate-lead-scoring.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Sales Qualification Lead mode",
        "task": ""
      }
    ]
  },
  {
    "id": "sm",
    "name": "River",
    "title": "Scrum Master",
    "aliases": [],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "draft",
        "description": "Create next user story",
        "task": ""
      },
      {
        "name": "story-checklist",
        "description": "Run story draft checklist",
        "task": ""
      },
      {
        "name": "session-info",
        "description": "Show current session details (agent history, commands)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit Scrum Master mode",
        "task": ""
      }
    ]
  },
  {
    "id": "squad-creator",
    "name": "Craft",
    "title": "Squad Creator",
    "aliases": [
      "craft"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show all available commands with descriptions",
        "task": ""
      },
      {
        "name": "design-squad",
        "description": "Design squad from documentation with intelligent recommendations",
        "task": ""
      },
      {
        "name": "create-squad",
        "description": "Create new squad following task-first architecture",
        "task": ""
      },
      {
        "name": "validate-squad",
        "description": "Validate squad against JSON Schema and AIOX standards",
        "task": ""
      },
      {
        "name": "list-squads",
        "description": "List all local squads in the project",
        "task": ""
      },
      {
        "name": "migrate-squad",
        "description": "Migrate legacy squad to AIOX format",
        "task": "squad-creator-migrate.md"
      },
      {
        "name": "analyze-squad",
        "description": "Analyze squad structure, coverage, and get improvement suggestions",
        "task": "squad-creator-analyze.md"
      },
      {
        "name": "extend-squad",
        "description": "Add new components (agents, tasks, templates, etc.) to existing squad",
        "task": "squad-creator-extend.md"
      },
      {
        "name": "download-squad",
        "description": "Download public squad from aiox-squads repository (Sprint 8)",
        "task": ""
      },
      {
        "name": "publish-squad",
        "description": "Publish squad to aiox-squads repository (Sprint 8)",
        "task": ""
      },
      {
        "name": "sync-squad-synkra",
        "description": "Sync squad to Synkra API marketplace (Sprint 8)",
        "task": ""
      },
      {
        "name": "guide",
        "description": "Show comprehensive usage guide for this agent",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit squad-creator mode",
        "task": ""
      }
    ]
  },
  {
    "id": "ux-conversion-lead",
    "name": "Flow UX",
    "title": "UX and CRO Design Lead",
    "aliases": [
      "ux-cro",
      "conversion-design"
    ],
    "commands": [
      {
        "name": "help",
        "description": "Show available commands",
        "task": ""
      },
      {
        "name": "design-conversion-experience",
        "description": "Design and optimize conversion-focused user experiences",
        "task": "ux-conversion-lead-design-conversion-experience.md"
      },
      {
        "name": "audit-conversion-friction",
        "description": "Audit UX friction and prioritize CRO opportunities",
        "task": "ux-conversion-lead-audit-conversion-friction.md"
      },
      {
        "name": "guide",
        "description": "Show usage guide",
        "task": ""
      },
      {
        "name": "yolo",
        "description": "Toggle permission mode (cycle: ask > auto > explore)",
        "task": ""
      },
      {
        "name": "exit",
        "description": "Exit UX Conversion Lead mode",
        "task": ""
      }
    ]
  },
  {
    "id": "ux-design-expert",
    "name": "Uma",
    "title": "UX/UI Designer & Design System Architect",
    "aliases": [],
    "commands": []
  }
];

export const teamCatalog: TeamItem[] = [
  {
    "id": "team-all",
    "name": "Team All",
    "description": "Includes every core system agent.",
    "agents": [
      "aiox-orchestrator",
      "aiox-developer",
      "'*'"
    ],
    "workflows": [
      "brownfield-fullstack.yaml",
      "brownfield-service.yaml",
      "brownfield-ui.yaml",
      "greenfield-fullstack.yaml",
      "greenfield-service.yaml",
      "greenfield-ui.yaml"
    ]
  },
  {
    "id": "team-dg-marketing",
    "name": "Team DG Marketing",
    "description": "Demand Generation CMO team with RevOps, paid media, CRM, founder-led growth, copy, UX, planning, and analytics.",
    "agents": [
      "dg-cmo",
      "revops-strategist",
      "paid-media-lead",
      "crm-lifecycle-lead",
      "sales-qualification-lead",
      "founder-growth-lead",
      "copy-chief",
      "ux-conversion-lead",
      "marketing-ops-planner",
      "analytics-dashboard-lead"
    ],
    "workflows": [
      "dg-weekly-demand-gen-operating-system.yaml"
    ]
  },
  {
    "id": "team-executive-directorate",
    "name": "Team Executive Directorate",
    "description": "CEO-COO/CTO-CMO leadership layer for hierarchical governance and execution.",
    "agents": [
      "falcon",
      "aiox-master",
      "dg-cmo"
    ],
    "workflows": [
      "executive-directorate-hierarchy.yaml",
      "dg-weekly-demand-gen-operating-system.yaml"
    ]
  },
  {
    "id": "team-fullstack",
    "name": "Team Fullstack",
    "description": "Team capable of full stack, front end only, or service development.",
    "agents": [
      "aiox-orchestrator",
      "analyst",
      "pm",
      "ux-expert",
      "architect",
      "po"
    ],
    "workflows": [
      "brownfield-fullstack.yaml",
      "brownfield-service.yaml",
      "brownfield-ui.yaml",
      "greenfield-fullstack.yaml",
      "greenfield-service.yaml",
      "greenfield-ui.yaml"
    ]
  },
  {
    "id": "team-ide-minimal",
    "name": "Team IDE Minimal",
    "description": "Only the bare minimum for the IDE PO SM dev qa cycle.",
    "agents": [
      "po",
      "sm",
      "dev",
      "qa"
    ],
    "workflows": []
  },
  {
    "id": "team-no-ui",
    "name": "Team No UI",
    "description": "Team with no UX or UI Planning.",
    "agents": [
      "aiox-orchestrator",
      "analyst",
      "pm",
      "architect",
      "po"
    ],
    "workflows": [
      "greenfield-service.yaml",
      "brownfield-service.yaml"
    ]
  },
  {
    "id": "team-qa-focused",
    "name": "Team QA-Focused",
    "description": "Quality-focused team that orchestrates code review, testing, and deployment validation using CodeRabbit integration. Ideal for pre-PR reviews, deployment gates, and comprehensive quality assurance.",
    "agents": [
      "dev                # Pre-commit CodeRabbit reviews, development quality",
      "qa                 # Automated and manual QA, story validation",
      "github-devops      # PR quality gates, deployment safety checks"
    ],
    "workflows": [
      "code-quality-gate.yaml          # Unified quality validation (lint, tests, CodeRabbit)",
      "pr-validation.yaml              # Comprehensive PR validation before creation",
      "deployment-safety-check.yaml    # Pre-deployment security and quality scan",
      "run-tests.md                    # Test execution with CodeRabbit integration",
      "github-pr-automation.md         # PR automation with quality gates",
      "Before marking stories \"Ready for Review\"",
      "Before creating pull requests",
      "Before production/staging deployments",
      "During QA story validation",
      "When enforcing quality standards",
      "For comprehensive code quality audits",
      "All three agents use CodeRabbit CLI v0.3.4",
      "Quality gates are enforced at multiple levels",
      "Reports are generated and stored for audit trail",
      "GitHub Actions provide automated enforcement",
      "Dashboard aggregates metrics across all reviews"
    ]
  }
];

export const commonFunctions = {
  allAgents: [],
  majority: [
  {
    "name": "exit",
    "count": 21
  },
  {
    "name": "guide",
    "count": 21
  },
  {
    "name": "help",
    "count": 21
  },
  {
    "name": "yolo",
    "count": 21
  }
]
};
