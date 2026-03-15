# Raw Documents Guideline

## Purpose

This guideline defines how raw source documents are ingested, processed, and organized within the AIOS system. Raw documents are unprocessed files received from the client or external sources before transformation into "pretty" format.

---

## Accepted Formats

### Document Types

| Format | Extension | Status | Notes |
|--------|-----------|--------|-------|
| Markdown | `.md` | Preferred | Native format, minimal processing |
| Plain Text | `.txt` | Accepted | Requires formatting assessment |
| PDF | `.pdf` | Accepted | Requires text extraction |
| Word | `.docx` | Accepted | Requires conversion |
| HTML | `.html`, `.htm` | Accepted | May require cleanup |
| JSON | `.json` | Accepted | Structured data only |
| YAML | `.yaml`, `.yml` | Accepted | Configuration/data files |
| CSV | `.csv` | Accepted | Tabular data only |

### Format Priorities

1. **Preferred**: Markdown - Use when possible for new documents
2. **Accepted**: Text-based formats that can be converted
3. **Requires Processing**: Binary formats (PDF, Word) that need extraction
4. **Not Accepted**: Scanned images without OCR, proprietary formats without converters

---

## Ingestion Process

### Step 1: Document Receipt
<!-- How documents enter the system -->
- **Source**: [Email, upload, API, manual entry]
- **Validation**: Check format against accepted list
- **Virus Scan**: Ensure file safety
- **Size Check**: Verify within limits (< 50MB per file)

### Step 2: Initial Processing
<!-- First-pass handling -->
1. **Extract Metadata**: Filename, size, date, source
2. **Format Detection**: Confirm actual format matches extension
3. **Content Preview**: Quick scan for obvious issues
4. **Assign ID**: Generate unique document identifier

### Step 3: Storage
<!-- Where raw files are kept -->
- **Location**: `01-docs/raw/`
- **Structure**: Organize by source and date
- **Backup**: Raw files are preserved unmodified
- **Retention**: [Define retention policy]

### Step 4: Transformation Queue
<!-- Preparing for pretty format -->
- **Priority Assignment**: Urgent, Normal, Low
- **Processing Assignment**: Auto or manual review flag
- **Estimated Completion**: Timeline for conversion

---

## File Naming Convention

### Standard Format

```
{source}-{type}-{descriptor}-{date}.{ext}
```

### Components

| Component | Description | Example |
|-----------|-------------|---------|
| `source` | Origin of document | `client`, `vendor`, `internal` |
| `type` | Document category | `brief`, `spec`, `report`, `meeting` |
| `descriptor` | Brief content identifier | `q1-roadmap`, `api-design` |
| `date` | YYYY-MM-DD format | `2024-03-15` |
| `ext` | File extension | `md`, `pdf`, `docx` |

### Examples

```
client-brief-homepage-redesign-2024-03-15.pdf
vendor-spec-payment-gateway-2024-03-10.md
internal-meeting-sprint-planning-2024-03-12.txt
```

### Naming Rules

1. **Lowercase Only**: All filenames in lowercase
2. **Hyphen Separators**: Use hyphens, not spaces or underscores
3. **No Special Characters**: Only alphanumeric, hyphens, and periods
4. **Date Required**: Always include relevant date
5. **Versioning**: Use `-v1`, `-v2` suffix for revisions

---

## Directory Structure

```
01-docs/raw/
├── inbox/              # New documents awaiting processing
├── by-source/
│   ├── client/         # Documents from client
│   ├── vendor/         # Third-party documents
│   └── internal/       # Internal team documents
├── by-type/
│   ├── briefs/         # Project briefs
│   ├── specs/          # Technical specifications
│   ├── reports/        # Analysis reports
│   └── meetings/       # Meeting notes/transcripts
└── archive/            # Processed and archived documents
```

---

## Quality Standards

### Minimum Requirements
<!-- What makes a document acceptable -->
- [ ] File is not corrupted
- [ ] Content is readable/extractable
- [ ] Relevant to client context
- [ ] Within size limits
- [ ] No malicious content detected

### Processing Flags
<!-- When to flag for manual review -->
- **Flag**: Encrypted or password-protected files
- **Flag**: Scanned documents without OCR text
- **Flag**: Documents in unsupported languages
- **Flag**: Files with embedded macros or scripts
- **Flag**: Duplicate documents

---

## Metadata Requirements

### Required Fields
<!-- Information that must be captured -->
- **document_id**: Unique identifier
- **filename_original**: Original filename
- **filename_processed**: Normalized filename
- **format**: File format
- **size_bytes**: File size
- **date_received**: When document entered system
- **source**: Origin of document
- **status**: Processing status

### Optional Fields
<!-- Additional useful metadata -->
- **author**: Document author (if known)
- **date_created**: Original creation date
- **tags**: Relevant tags for categorization
- **priority**: Processing priority
- **notes**: Any special handling notes

---

## Processing Workflow

```
[Receipt] → [Validation] → [Storage] → [Extraction] → [Review] → [Queue for Pretty]
                ↓
            [Rejection] → [Notify Sender] → [Archive]
```

### Status Values

| Status | Description | Next Step |
|--------|-------------|-----------|
| `pending` | Awaiting processing | Validation |
| `validating` | Format/security check | Storage or Rejection |
| `stored` | Saved to raw directory | Extraction |
| `extracting` | Content being extracted | Review |
| `review` | Awaiting manual review | Queue or Correction |
| `queued` | Ready for pretty conversion | Pretty processing |
| `rejected` | Failed validation | Archive, notify |
| `archived` | Long-term storage | None |

---

## Notes & Updates

- Created: [Date]
- Last Updated: [Date]
- Update Notes: [What changed and why]
