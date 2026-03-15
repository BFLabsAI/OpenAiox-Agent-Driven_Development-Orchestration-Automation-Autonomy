# Produced Workflows Guideline

## Purpose

This guideline defines how client-specific workflows are created, maintained, and managed within AIOS. Produced workflows are custom-built for the client's unique needs, processes, and business requirements.

---

## Workflow Creation Principles

### Client-Centric Design
- Workflows must align with client business processes
- Respect client operational constraints
- Integrate with client tools and systems
- Follow client approval hierarchies

### Reusability
- Design for reuse across similar scenarios
- Parameterize variable elements
- Create modular, composable tasks
- Document extension points

### Maintainability
- Clear naming and documentation
- Consistent structure and patterns
- Version control and change tracking
- Comprehensive testing

---

## Workflow Types

### By Purpose

| Type | Description | Example |
|------|-------------|---------|
| `business` | Core business processes | Order processing, customer onboarding |
| `technical` | Technical operations | Deployment, backup, monitoring |
| `administrative` | Admin and management | Reporting, approvals, audits |
| `integration` | System integrations | API syncs, data pipelines |
| `analytical` | Analysis and insights | Reporting, forecasting, research |

### By Trigger

| Type | Trigger | Example |
|------|---------|---------|
| `scheduled` | Time-based | Daily reports, weekly backups |
| `event` | System event | New order, user signup |
| `manual` | Human initiated | Ad-hoc analysis, one-off tasks |
| `webhook` | External call | Payment notification, form submission |
| `conditional` | State change | Threshold alert, status transition |

---

## Creation Process

### Phase 1: Requirements

**Gather Information**
```
1. Identify the business process
2. Document current workflow (if exists)
3. Define success criteria
4. Identify stakeholders
5. Map inputs and outputs
```

**Define Scope**
- Start and end points
- Decision points and branches
- Exception handling
- Integration requirements
- Performance expectations

### Phase 2: Design

**Workflow Structure**
```yaml
workflow:
  id: "client-shortname-process-name"
  name: "[Descriptive Name]"
  type: "[business|technical|administrative|integration|analytical]"
  trigger: "[scheduled|event|manual|webhook|conditional]"

  # Documentation
  description: "[What this workflow does]"
  owner: "[Responsible person/team]"

  # Configuration
  config:
    enabled: true
    timeout: "30m"
    retries: 3

  # Tasks (sequential or parallel)
  tasks:
    - id: "step-1"
      name: "[Task Name]"
      type: "[task-type]"
      config:
        # Task-specific configuration
      next: "step-2"  # or ["step-2a", "step-2b"] for parallel
```

**Task Design Principles**
- Single responsibility per task
- Clear input/output contracts
- Idempotent operations where possible
- Comprehensive error handling
- Meaningful logging

### Phase 3: Implementation

**Development Steps**
1. Create workflow definition file
2. Implement custom tasks (if needed)
3. Configure task parameters
4. Set up error handling
5. Add monitoring and alerts

**Code Standards**
- Follow AIOS naming conventions
- Use descriptive variable names
- Comment complex logic
- Handle edge cases explicitly
- Validate all inputs

### Phase 4: Testing

**Test Levels**

| Level | Focus | Method |
|-------|-------|--------|
| Unit | Individual tasks | Isolated execution |
| Integration | Task sequences | End-to-end simulation |
| Acceptance | Business requirements | Stakeholder review |
| Performance | Load and timing | Stress testing |

**Test Scenarios**
- [ ] Happy path (normal execution)
- [ ] Alternative paths (branches, options)
- [ ] Error conditions (failures, timeouts)
- [ ] Edge cases (empty data, limits)
- [ ] Recovery (retry, rollback)

### Phase 5: Deployment

**Pre-Deployment Checklist**
- [ ] All tests passing
- [ ] Documentation complete
- [ ] Monitoring configured
- [ ] Rollback plan ready
- [ ] Stakeholder approval obtained

**Deployment Steps**
1. Deploy to staging environment
2. Run smoke tests
3. Deploy to production
4. Verify execution
5. Monitor initial runs

---

## Workflow Structure

### Standard File Layout

```
02-workflows/produced/{workflow-id}/
├── workflow.yaml          # Main workflow definition
├── README.md              # Usage documentation
├── config/
│   ├── default.yaml       # Default configuration
│   ├── staging.yaml       # Staging overrides
│   └── production.yaml    # Production overrides
├── tasks/                 # Custom task implementations
│   └── custom-task.js
├── tests/                 # Test files
│   ├── unit.test.js
│   └── integration.test.js
└── docs/                  # Additional documentation
    ├── architecture.md
    └── runbook.md
```

### Workflow Definition Schema

```yaml
workflow:
  # Identity
  id: "client-process-name"
  name: "Human Readable Name"
  version: "1.0.0"

  # Classification
  type: "business"
  category: "operations"
  tags: ["critical", "customer-facing"]

  # Ownership
  owner: "team@client.com"
  maintainer: "admin@client.com"

  # Documentation
  description: |
    Multi-line description of what
    this workflow accomplishes.

  # Trigger Configuration
  trigger:
    type: "scheduled"
    schedule: "0 9 * * 1-5"  # Cron expression
    timezone: "America/New_York"

  # Execution Configuration
  config:
    enabled: true
    timeout: "1h"
    concurrency: 1
    retries:
      max: 3
      delay: "5m"
      backoff: "exponential"

  # Input Schema
  input:
    schema:
      type: "object"
      properties:
        param1:
          type: "string"
          required: true
        param2:
          type: "number"
          default: 10

  # Task Definitions
  tasks:
    - id: "validate-input"
      name: "Validate Input Data"
      type: "validation"
      config:
        schema: "input-schema"
      next: "process-data"

    - id: "process-data"
      name: "Process Data"
      type: "transformation"
      config:
        script: "process.js"
      next: "send-notification"

    - id: "send-notification"
      name: "Send Completion Notification"
      type: "notification"
      config:
        channel: "email"
        template: "completion"
      on_error: "log-error"

    - id: "log-error"
      name: "Log Error Details"
      type: "logging"
      config:
        level: "error"
```

---

## Naming Conventions

### Workflow ID
```
{client-shortname}-{process-domain}-{action}

Examples:
- acme-sales-order-processing
- acme-marketing-campaign-launch
- acme-ops-daily-reports
```

### Task ID
```
{verb}-{object}[-{qualifier}]

Examples:
- validate-input
- fetch-customer-data
- send-email-notification
- transform-csv-to-json
```

### File Naming
```
workflow.yaml           # Always this name for main file
README.md              # Always this name for docs
task-{name}.{ext}      # Custom task files
test-{name}.{ext}      # Test files
config-{env}.yaml      # Environment configs
```

---

## Version Management

### Semantic Versioning

- **Major (X.0.0)**: Breaking changes, significant restructuring
- **Minor (x.Y.0)**: New features, non-breaking additions
- **Patch (x.y.Z)**: Bug fixes, optimizations, documentation

### Version Tracking

```yaml
version_history:
  - version: "1.0.0"
    date: "2024-03-15"
    author: "developer@client.com"
    changes:
      - "Initial workflow creation"

  - version: "1.1.0"
    date: "2024-03-20"
    author: "developer@client.com"
    changes:
      - "Added retry logic for API calls"
      - "New notification task for failures"
```

---

## Documentation Requirements

### README.md Template

```markdown
# {Workflow Name}

## Overview
Brief description of what this workflow does.

## Trigger
How and when this workflow runs.

## Inputs
Required and optional parameters.

## Outputs
What the workflow produces.

## Tasks
List of tasks with descriptions.

## Error Handling
How errors are managed.

## Runbook
Operational procedures.

## Changelog
Version history.
```

### Runbook Requirements

- **Normal Operation**: Expected behavior and outputs
- **Monitoring**: What to watch, alert thresholds
- **Troubleshooting**: Common issues and resolutions
- **Recovery**: Steps for failure recovery
- **Escalation**: When and how to escalate

---

## Quality Standards

### Definition of Done

- [ ] Workflow meets requirements
- [ ] All tasks implemented and tested
- [ ] Documentation complete
- [ ] Error handling comprehensive
- [ ] Monitoring configured
- [ ] Security review passed
- [ ] Performance acceptable
- [ ] Stakeholder approval obtained

### Review Checklist

- [ ] Naming follows conventions
- [ ] Structure is correct
- [ ] No hardcoded secrets
- [ ] Input validation present
- [ ] Error paths handled
- [ ] Logging appropriate
- [ ] Tests comprehensive
- [ ] Documentation clear

---

## Directory Structure

```
02-workflows/produced/
├── _index.md                    # Master index of produced workflows
├── _templates/
│   ├── workflow-template.yaml
│   └── README-template.md
├── {workflow-id}/               # One directory per workflow
│   ├── workflow.yaml
│   ├── README.md
│   ├── config/
│   ├── tasks/
│   ├── tests/
│   └── docs/
└── archive/                     # Deprecated workflows
    └── {workflow-id}/
```

---

## Notes & Updates

- Created: [Date]
- Last Updated: [Date]
- Update Notes: [What changed and why]
