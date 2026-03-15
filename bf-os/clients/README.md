# Clients Directory

This directory contains all client workspaces for the BF-OS system.

## Structure

```
clients/
├── _templates/          # Template structure for new clients
│   ├── 00-context/      # Client context, goals, and background
│   ├── 01-docs/         # Client documentation
│   │   ├── raw/         # Raw imported documents
│   │   └── pretty/      # Processed/formatted documents
│   ├── 02-workflows/    # Client-specific workflows
│   │   ├── imported/    # Workflows imported from external sources
│   │   └── produced/    # Workflows created for this client
│   ├── 03-prompts/      # Client-specific prompts
│   │   ├── agents/      # Agent-specific prompts
│   │   ├── tools/       # Tool-specific prompts
│   │   └── general-purpose/  # General purpose prompts
│   └── 04-general-docs/ # General client documentation
│
├── _shared/             # Resources shared across all clients
│                        # (common templates, assets, utilities)
│
└── {client-name}/       # Individual client folders (copied from _templates)
```

## Usage

### Creating a New Client

1. Copy the `_templates/` folder to a new folder named after the client
2. Populate the `00-context/` folder with client background information
3. Add any raw documents to `01-docs/raw/`
4. Begin workflow development in `02-workflows/`

### Folder Descriptions

| Folder | Purpose |
|--------|---------|
| `00-context/` | Client goals, background, target audience, and strategic context |
| `01-docs/raw/` | Original documents as received from the client |
| `01-docs/pretty/` | Cleaned up, formatted, or processed versions of documents |
| `02-workflows/imported/` | Workflows imported from external systems or templates |
| `02-workflows/produced/` | Workflows created specifically for this client |
| `03-prompts/agents/` | Custom prompts for specific AI agents |
| `03-prompts/tools/` | Prompts for specific tools or integrations |
| `03-prompts/general-purpose/` | Reusable general-purpose prompts |
| `04-general-docs/` | Miscellaneous documentation and notes |

## Shared Resources

The `_shared/` folder contains resources that can be referenced across all clients:
- Common templates
- Shared assets
- Utility scripts
- Standard operating procedures
