# Imported Workflows Guideline

## Purpose

This guideline defines how workflows are imported from external sources into the AIOS system. Imported workflows come from third-party providers, industry standards, open-source repositories, or other AIOS instances.

---

## Import Sources

### Approved Sources

| Source Type | Examples | Trust Level |
|-------------|----------|-------------|
| AIOS Marketplace | Official workflow repository | High |
| Industry Standards | ITIL, Agile, Scrum guides | High |
| Open Source | GitHub, GitLab repositories | Medium |
| Vendor Provided | Tool-specific workflows | Medium |
| Client Legacy | Previous system workflows | Low-Medium |
| Custom External | Bespoke third-party workflows | Low |

### Source Validation

Before importing from any source:
- [ ] Verify source authenticity
- [ ] Check for known security issues
- [ ] Review licensing terms
- [ ] Assess maintenance status
- [ ] Evaluate community/support

---

## Import Process

### Phase 1: Discovery

**Search & Identify**
```
1. Define workflow requirements
2. Search approved sources
3. Identify candidate workflows
4. Document findings
```

**Evaluation Criteria**
- Relevance to client needs
- Completeness of workflow
- Documentation quality
- Community adoption
- Last update date

### Phase 2: Assessment

**Technical Review**
- [ ] Workflow structure is valid
- [ ] All referenced tasks exist or are available
- [ ] No hardcoded values that conflict with client context
- [ ] Compatible with current AIOS version
- [ ] Dependencies are resolvable

**Security Review**
- [ ] No malicious code or scripts
- [ ] No unauthorized data collection
- [ ] No external callbacks to untrusted domains
- [ ] Secrets/credentials are parameterized

**Compliance Review**
- [ ] License allows intended use
- [ ] Attribution requirements noted
- [ ] No proprietary/confidential content
- [ ] Industry regulations compliance

### Phase 3: Import

**Preparation**
1. Create import branch or workspace
2. Download workflow files
3. Extract and inspect contents
4. Document origin and license

**Transformation**
1. Convert to AIOS workflow format (if needed)
2. Update namespace references
3. Parameterize client-specific values
4. Map external task references to local equivalents

**Storage**
```
02-workflows/imported/
├── {source-name}/           # e.g., github, marketplace
│   ├── {workflow-name}/
│   │   ├── workflow.yaml
│   │   ├── README.md
│   │   ├── LICENSE
│   │   └── manifest.json
│   └── _index.md
```

### Phase 4: Integration

**Configuration**
- Set workflow parameters
- Configure triggers and schedules
- Define access permissions
- Set up monitoring

**Testing**
- [ ] Workflow loads without errors
- [ ] All tasks execute successfully
- [ ] Outputs match expected results
- [ ] Error handling works correctly
- [ ] Performance is acceptable

**Documentation**
- Import record in `_index.md`
- Usage notes and caveats
- Known issues or limitations
- Customization guidelines

---

## Workflow Format Conversion

### Standard Workflow Structure

```yaml
# Imported workflows must conform to this structure
workflow:
  id: "[unique-workflow-id]"
  name: "[Workflow Name]"
  version: "[semantic-version]"
  source: "[import-source]"
  imported_at: "[iso-timestamp]"

  # Original metadata preserved
  original:
    source_url: "[url]"
    author: "[original-author]"
    license: "[license-type]"

  # Local configuration
  config:
    enabled: true
    schedule: "[cron-or-trigger]"
    timeout: "[duration]"

  # Tasks
  tasks:
    - id: "task-1"
      name: "[Task Name]"
      type: "[task-type]"
      # ... task definition
```

### Common Conversion Patterns

**From n8n:**
- Export workflow as JSON
- Map nodes to AIOS tasks
- Convert expressions to parameter references
- Migrate credentials to secure storage

**From Zapier:**
- Document trigger-action sequence
- Recreate as AIOS workflow
- Map app integrations to MCP tools
- Configure equivalent filters and transforms

**From Make (Integromat):**
- Export blueprint
- Map modules to tasks
- Convert routers to conditional branches
- Migrate connections to task dependencies

---

## Version Management

### Tracking Imported Versions

Each imported workflow must track:
```yaml
version_tracking:
  imported_version: "1.2.3"
  imported_date: "2024-03-15"
  source_commit: "abc123"  # if applicable
  local_version: "1.2.3-1"  # local patch level
  last_checked: "2024-03-15"
  update_available: false
```

### Update Process

1. **Check**: Regularly poll source for updates
2. **Review**: Assess changelog and impact
3. **Test**: Validate in staging environment
4. **Deploy**: Update production workflow
5. **Document**: Record update in changelog

---

## Security & Compliance

### Required Security Measures

- **Isolation**: Imported workflows run in sandbox initially
- **Review**: All code/scripts manually reviewed
- **Scanning**: Automated vulnerability scanning
- **Monitoring**: Activity logging for imported workflows
- **Rollback**: Ability to revert to previous version

### License Compliance

**Permissive Licenses** (MIT, Apache 2.0, BSD)
- Import allowed with attribution
- Include LICENSE file
- Note in workflow metadata

**Copyleft Licenses** (GPL, AGPL)
- Evaluate compatibility with AIOS licensing
- May require workflow modifications to be shared
- Consult legal if uncertain

**Proprietary/Custom Licenses**
- Explicit permission required
- Document license terms
- Set expiration/renewal reminders

---

## Directory Structure

```
02-workflows/imported/
├── _index.md                    # Master index of imported workflows
├── _templates/
│   └── import-record-template.md
├── marketplace/                 # Official AIOS marketplace
│   └── {workflow-name}/
├── github/                      # GitHub sources
│   └── {owner}-{repo}/
│       └── {workflow-name}/
├── vendor/                      # Vendor-provided
│   └── {vendor-name}/
└── legacy/                      # Client legacy systems
    └── {system-name}/
```

---

## Import Checklist

- [ ] Source is approved and validated
- [ ] License permits intended use
- [ ] Security review completed
- [ ] Technical compatibility verified
- [ ] Workflow converted to AIOS format
- [ ] Tests pass successfully
- [ ] Documentation created
- [ ] Attribution requirements met
- [ ] Monitoring configured
- [ ] Rollback plan documented

---

## Notes & Updates

- Created: [Date]
- Last Updated: [Date]
- Update Notes: [What changed and why]
