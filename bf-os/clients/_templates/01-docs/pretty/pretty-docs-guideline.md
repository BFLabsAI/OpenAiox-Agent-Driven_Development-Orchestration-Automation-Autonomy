# Pretty Documents Guideline

## Purpose

This guideline defines the standards for "pretty" documents — processed, standardized Markdown files that serve as the canonical source of truth within AIOS. Pretty documents are transformed from raw inputs and maintained as the primary reference for all operations.

---

## Markdown Format Standards

### Flavor
<!-- Which Markdown variant to use -->
- **Standard**: GitHub Flavored Markdown (GFM)
- **Extensions**: YAML frontmatter, tables, task lists
- **Prohibited**: HTML blocks (use Markdown equivalents)

### Line Endings & Encoding
- **Encoding**: UTF-8
- **Line Endings**: LF (Unix-style)
- **Line Length**: Soft wrap at 100 characters
- **Trailing Whitespace**: Trimmed

### Heading Hierarchy
```markdown
# Document Title (H1 - One per document)
## Section (H2)
### Subsection (H3)
#### Detail (H4 - Use sparingly)
```

### Formatting Rules

| Element | Syntax | Example |
|---------|--------|---------|
| Bold | `**text**` | **important** |
| Italic | `*text*` | *emphasis* |
| Code (inline) | `` `code` `` | `function()` |
| Code (block) | ` ```lang ` | See below |
| Links | `[text](url)` | [Guide](link) |
| Images | `![alt](path)` | ![Logo](logo.png) |
| Lists | `- ` or `1. ` | See below |

### Code Blocks
```markdown
```javascript
function example() {
  return "formatted code";
}
```
```

### Tables
```markdown
| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Value 1  | Value 2  | Value 3  |
| Value 4  | Value 5  | Value 6  |
```

---

## Required Frontmatter

Every pretty document must include YAML frontmatter at the top:

```yaml
---
# Identity
doc_id: "[unique-identifier]"
title: "[Document Title]"
type: "[document-type]"

# Classification
category: "[primary-category]"
tags: ["tag1", "tag2", "tag3"]
status: "[status]"

# Lifecycle
created: "YYYY-MM-DD"
updated: "YYYY-MM-DD"
version: "1.0.0"

# Source
source: "[raw-doc-filename]"
author: "[author-name]"
reviewer: "[reviewer-name]"

# AIOS Context
client: "[client-id]"
project: "[project-id]"
related_docs: ["doc-id-1", "doc-id-2"]
---
```

### Field Definitions

| Field | Required | Description |
|-------|----------|-------------|
| `doc_id` | Yes | Unique document identifier (kebab-case) |
| `title` | Yes | Human-readable document title |
| `type` | Yes | Document type from approved list |
| `category` | Yes | Primary categorization |
| `tags` | Yes | Array of relevant tags |
| `status` | Yes | Current document status |
| `created` | Yes | Original creation date (ISO 8601) |
| `updated` | Yes | Last modification date (ISO 8601) |
| `version` | Yes | Semantic version |
| `source` | No | Original raw document filename |
| `author` | No | Document author or source |
| `reviewer` | No | Person who reviewed the document |
| `client` | Yes | Client identifier |
| `project` | No | Associated project identifier |
| `related_docs` | No | Array of related document IDs |

### Document Types

| Type | Description | Example |
|------|-------------|---------|
| `brief` | Project or task brief | Creative brief, design brief |
| `spec` | Technical specification | API spec, feature spec |
| `guide` | Instructional document | Style guide, process guide |
| `report` | Analysis or findings | Research report, audit |
| `plan` | Strategic or tactical plan | Roadmap, project plan |
| `policy` | Rules or guidelines | Security policy, usage policy |
| `meeting` | Meeting notes or minutes | Standup notes, workshop output |
| `reference` | Reference material | Glossary, FAQ |

### Status Values

| Status | Description |
|--------|-------------|
| `draft` | Initial creation, not reviewed |
| `review` | Awaiting review |
| `approved` | Reviewed and approved |
| `published` | Live and in use |
| `archived` | No longer current |
| `deprecated` | Replaced by newer version |

---

## Processing Rules

### From Raw to Pretty

1. **Extract Content**
   - Pull text from raw document
   - Preserve structure where possible
   - Note any formatting loss

2. **Standardize Format**
   - Convert to GFM
   - Apply heading hierarchy
   - Normalize lists and tables

3. **Add Frontmatter**
   - Generate or extract metadata
   - Assign document ID
   - Set initial status

4. **Quality Check**
   - Verify all links work
   - Check image references
   - Validate frontmatter

5. **Review & Approve**
   - Subject matter review
   - Format compliance check
   - Final approval

### Content Enhancements

**Auto-generated Elements:**
- Table of contents (for docs > 3 sections)
- Document ID
- Creation timestamp
- Related document links

**Manual Enhancements:**
- Cross-references to other docs
- Callout boxes for important notes
- Visual diagrams (if applicable)

---

## Directory Structure

```
01-docs/pretty/
├── _index.md              # Master index of all pretty documents
├── _templates/            # Document templates
├── briefs/                # Project briefs
│   └── YYYY-MM/          # Organized by month
├── specs/                 # Technical specifications
│   └── YYYY-MM/
├── guides/                # Guidelines and how-tos
│   └── YYYY-MM/
├── reports/               # Analysis and reports
│   └── YYYY-MM/
├── plans/                 # Strategic plans
│   └── YYYY-MM/
└── archive/               # Deprecated/archived documents
```

---

## Linking & References

### Internal Links
<!-- Linking to other pretty documents -->
```markdown
[Related Specification](../specs/2024-03/api-design-spec.md)
[Project Brief](../briefs/2024-03/homepage-redesign.md)
```

### Cross-References
<!-- Referencing by document ID -->
```markdown
See also: DOC-001, SPEC-042
Related: [Project Roadmap](@doc:roadmap-q1-2024)
```

### External Links
<!-- Linking outside the system -->
```markdown
[External Resource](https://example.com)
[Client Website](https://client-domain.com)
```

---

## Version Control

### Versioning Rules

- **Major (X.0.0)**: Significant restructuring or scope change
- **Minor (x.Y.0)**: Content additions or substantial updates
- **Patch (x.y.Z)**: Corrections, formatting fixes, typos

### Change Tracking

Add to document footer:
```markdown
---

## Changelog

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-03-15 | J. Smith | Initial version |
| 1.1.0 | 2024-03-20 | A. Jones | Added section on X |
```

---

## Quality Checklist

Before marking a document as `approved` or `published`:

- [ ] Frontmatter complete and valid
- [ ] Document ID is unique
- [ ] Title is descriptive and accurate
- [ ] All headings follow hierarchy
- [ ] No broken internal links
- [ ] External links verified (if required)
- [ ] Images have alt text
- [ ] Code blocks have language tags
- [ ] Tables are properly formatted
- [ ] No trailing whitespace
- [ ] Spell check passed
- [ ] Reviewed by subject matter expert

---

## Notes & Updates

- Created: [Date]
- Last Updated: [Date]
- Update Notes: [What changed and why]
