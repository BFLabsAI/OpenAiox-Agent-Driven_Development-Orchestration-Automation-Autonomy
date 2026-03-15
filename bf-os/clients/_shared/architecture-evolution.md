# Client Dashboard Architecture Evolution

## Overview

This document outlines the architectural plan for evolving from a folder-based client management system to a full-featured dashboard application.

---

## 1. Current State: Folder-Based Structure

### Structure
```
clients/
├── client-a/
│   ├── documents/
│   ├── workflows/
│   ├── prompts/
│   └── context.json
├── client-b/
│   ├── documents/
│   ├── workflows/
│   ├── prompts/
│   └── context.json
└── _shared/
    └── templates/
```

### Limitations
- **No search/indexing**: Files cannot be efficiently queried
- **No relationships**: Cannot link documents to workflows
- **No versioning**: No history tracking
- **No access control**: File-system permissions only
- **No analytics**: Cannot track usage or performance
- **Manual sync**: No real-time collaboration

---

## 2. Future State: Dashboard Application

### Architecture Overview
```
┌─────────────────────────────────────────────────────────────┐
│                      Next.js Application                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Dashboard  │  │  Document    │  │  Workflow        │  │
│  │   UI         │  │  Manager     │  │  Orchestrator    │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      API Layer (REST)                        │
│  /api/clients  /api/documents  /api/workflows  /api/prompts │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      Supabase Backend                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  PostgreSQL  │  │  Auth        │  │  Realtime        │  │
│  │  Database    │  │  (RLS)       │  │  Subscriptions   │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      Storage Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Supabase    │  │  S3/MinIO    │  │  Vector DB       │  │
│  │  Storage     │  │  (Files)     │  │  (Search)        │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Key Features
- **Unified Dashboard**: Single interface for all client operations
- **Advanced Search**: Full-text and semantic search across all content
- **Workflow Automation**: Visual workflow builder and execution
- **Real-time Collaboration**: Multi-user editing with presence
- **Access Control**: Role-based permissions (RBAC)
- **Analytics**: Usage tracking, performance metrics
- **API-First**: RESTful API for integrations

---

## 3. Data Model

### Entity Relationship Diagram
```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Client     │────<│  Document    │>────│    Tag       │
│              │     │              │     │              │
│ - id (PK)    │     │ - id (PK)    │     │ - id (PK)    │
│ - name       │     │ - client_id  │     │ - name       │
│ - slug       │     │ - title      │     │ - color      │
│ - config     │     │ - content    │     └──────────────┘
│ - status     │     │ - type       │
│ - created_at │     │ - metadata   │     ┌──────────────┐
└──────────────┘     │ - version    │────<│  Version     │
         │           └──────────────┘     │              │
         │                                │ - id (PK)    │
         │           ┌──────────────┐     │ - document_id│
         └──────────<│   Workflow   │     │ - content    │
                     │              │     │ - created_by │
                     │ - id (PK)    │     │ - created_at │
                     │ - client_id  │     └──────────────┘
                     │ - name       │
                     │ - definition │     ┌──────────────┐
                     │ - status     │────<│   Prompt     │
                     └──────────────┘     │              │
                              │           │ - id (PK)    │
                              │           │ - client_id  │
                              │           │ - name       │
                              │           │ - template   │
                              │           │ - variables  │
                              │           │ - version    │
                              │           └──────────────┘
                              │
                              ▼
                     ┌──────────────┐
                     │   Context    │
                     │              │
                     │ - id (PK)    │
                     │ - client_id  │
                     │ - key        │
                     │ - value      │
                     │ - scope      │
                     └──────────────┘
```

### Entity Definitions

#### Client
```typescript
interface Client {
  id: string;           // UUID
  name: string;         // Display name
  slug: string;         // URL-friendly identifier
  description?: string; // Optional description
  config: ClientConfig; // JSON configuration
  status: 'active' | 'inactive' | 'archived';
  created_at: Date;
  updated_at: Date;
  created_by: string;   // User ID
}

interface ClientConfig {
  features: string[];   // Enabled features
  settings: Record<string, any>;
  integrations: IntegrationConfig[];
}
```

#### Document
```typescript
interface Document {
  id: string;
  client_id: string;
  title: string;
  content: string;      // Markdown or structured content
  type: 'markdown' | 'json' | 'yaml' | 'template';
  metadata: DocumentMetadata;
  parent_id?: string;   // For nested documents
  version: number;
  status: 'draft' | 'published' | 'archived';
  created_at: Date;
  updated_at: Date;
  created_by: string;
  updated_by: string;
}

interface DocumentMetadata {
  tags: string[];
  category?: string;
  custom_fields: Record<string, any>;
}
```

#### Workflow
```typescript
interface Workflow {
  id: string;
  client_id: string;
  name: string;
  description?: string;
  definition: WorkflowDefinition; // JSON workflow spec
  status: 'draft' | 'active' | 'paused' | 'archived';
  trigger_type: 'manual' | 'scheduled' | 'webhook' | 'event';
  schedule?: string;    // Cron expression
  created_at: Date;
  updated_at: Date;
  created_by: string;
}

interface WorkflowDefinition {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  variables: WorkflowVariable[];
}
```

#### Prompt
```typescript
interface Prompt {
  id: string;
  client_id: string;
  name: string;
  description?: string;
  template: string;     // Template with {{variables}}
  variables: PromptVariable[];
  model_config: ModelConfig;
  version: number;
  is_system: boolean;   // System prompt vs user prompt
  parent_id?: string;   // For prompt versioning
  created_at: Date;
  updated_at: Date;
  created_by: string;
}

interface PromptVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select' | 'array';
  required: boolean;
  default?: any;
  options?: any[];      // For select type
}
```

#### Context
```typescript
interface Context {
  id: string;
  client_id: string;
  key: string;
  value: any;           // JSON value
  scope: 'global' | 'workflow' | 'document' | 'session';
  scope_id?: string;    // ID of scoped entity
  encrypted: boolean;   // For sensitive data
  expires_at?: Date;    // Optional TTL
  created_at: Date;
  updated_at: Date;
}
```

---

## 4. API Structure

### REST Endpoints

#### Clients
```
GET    /api/clients              # List clients
POST   /api/clients              # Create client
GET    /api/clients/:id          # Get client
PUT    /api/clients/:id          # Update client
DELETE /api/clients/:id          # Delete client
GET    /api/clients/:id/stats    # Client statistics
```

#### Documents
```
GET    /api/clients/:id/documents              # List documents
POST   /api/clients/:id/documents              # Create document
GET    /api/documents/:docId                   # Get document
PUT    /api/documents/:docId                   # Update document
DELETE /api/documents/:docId                   # Delete document
GET    /api/documents/:docId/versions          # List versions
POST   /api/documents/:docId/versions/:v/restore  # Restore version
GET    /api/clients/:id/documents/search?q=    # Search documents
```

#### Workflows
```
GET    /api/clients/:id/workflows              # List workflows
POST   /api/clients/:id/workflows              # Create workflow
GET    /api/workflows/:wfId                    # Get workflow
PUT    /api/workflows/:wfId                    # Update workflow
DELETE /api/workflows/:wfId                    # Delete workflow
POST   /api/workflows/:wfId/execute            # Execute workflow
GET    /api/workflows/:wfId/runs               # List runs
GET    /api/workflows/:wfId/runs/:runId        # Get run details
POST   /api/workflows/:wfId/runs/:runId/cancel # Cancel run
```

#### Prompts
```
GET    /api/clients/:id/prompts                # List prompts
POST   /api/clients/:id/prompts                # Create prompt
GET    /api/prompts/:promptId                  # Get prompt
PUT    /api/prompts/:promptId                  # Update prompt
DELETE /api/prompts/:promptId                  # Delete prompt
POST   /api/prompts/:promptId/render           # Render with variables
POST   /api/prompts/:promptId/execute          # Execute with AI
GET    /api/prompts/:promptId/versions         # List versions
```

#### Context
```
GET    /api/clients/:id/context                # List context entries
POST   /api/clients/:id/context                # Set context
GET    /api/clients/:id/context/:key           # Get context value
DELETE /api/clients/:id/context/:key           # Delete context
GET    /api/clients/:id/context/scope/:scope   # Get by scope
```

### WebSocket Events (Realtime)
```
document:updated    # Document changed
document:collab     # Collaboration event
workflow:status     # Workflow run update
notification:new    # New notification
presence:update     # User presence
```

---

## 5. Database Schema (PostgreSQL/Supabase)

### Tables

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For text search

-- Clients table
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    config JSONB DEFAULT '{}',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Documents table
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    type TEXT DEFAULT 'markdown' CHECK (type IN ('markdown', 'json', 'yaml', 'template')),
    metadata JSONB DEFAULT '{}',
    parent_id UUID REFERENCES documents(id),
    version INTEGER DEFAULT 1,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Document versions
CREATE TABLE document_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(document_id, version)
);

-- Tags
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    color TEXT DEFAULT '#6366f1',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document-Tag relationship
CREATE TABLE document_tags (
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (document_id, tag_id)
);

-- Workflows table
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    definition JSONB NOT NULL DEFAULT '{}',
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
    trigger_type TEXT DEFAULT 'manual' CHECK (trigger_type IN ('manual', 'scheduled', 'webhook', 'event')),
    schedule TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Workflow runs
CREATE TABLE workflow_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
    input JSONB DEFAULT '{}',
    output JSONB DEFAULT '{}',
    error TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prompts table
CREATE TABLE prompts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    template TEXT NOT NULL,
    variables JSONB DEFAULT '[]',
    model_config JSONB DEFAULT '{}',
    version INTEGER DEFAULT 1,
    is_system BOOLEAN DEFAULT FALSE,
    parent_id UUID REFERENCES prompts(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Context table
CREATE TABLE context (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    key TEXT NOT NULL,
    value JSONB NOT NULL,
    scope TEXT DEFAULT 'global' CHECK (scope IN ('global', 'workflow', 'document', 'session')),
    scope_id UUID,
    encrypted BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(client_id, key, scope, scope_id)
);

-- Indexes for performance
CREATE INDEX idx_documents_client_id ON documents(client_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_search ON documents USING gin(to_tsvector('english', title || ' ' || COALESCE(content, '')));
CREATE INDEX idx_workflows_client_id ON workflows(client_id);
CREATE INDEX idx_workflow_runs_workflow_id ON workflow_runs(workflow_id);
CREATE INDEX idx_prompts_client_id ON prompts(client_id);
CREATE INDEX idx_context_client_key ON context(client_id, key);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER workflows_updated_at BEFORE UPDATE ON workflows
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER prompts_updated_at BEFORE UPDATE ON prompts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER context_updated_at BEFORE UPDATE ON context
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE context ENABLE ROW LEVEL SECURITY;

-- Clients policies
CREATE POLICY "Users can view clients they belong to"
    ON clients FOR SELECT
    USING (auth.uid() IN (
        SELECT user_id FROM client_members WHERE client_id = id
    ));

CREATE POLICY "Admins can manage clients"
    ON clients FOR ALL
    USING (auth.uid() IN (
        SELECT user_id FROM client_members WHERE client_id = id AND role = 'admin'
    ));

-- Documents policies
CREATE POLICY "Users can view documents in their clients"
    ON documents FOR SELECT
    USING (auth.uid() IN (
        SELECT user_id FROM client_members WHERE client_id = documents.client_id
    ));

CREATE POLICY "Editors can manage documents"
    ON documents FOR ALL
    USING (auth.uid() IN (
        SELECT user_id FROM client_members
        WHERE client_id = documents.client_id
        AND role IN ('admin', 'editor')
    ));
```

---

## 6. Migration Path

### Phase 1: Foundation (Weeks 1-2)
**Goal**: Set up infrastructure and basic data layer

- [ ] Initialize Next.js project with TypeScript
- [ ] Set up Supabase project with schema
- [ ] Configure authentication (Supabase Auth)
- [ ] Create basic API endpoints (clients CRUD)
- [ ] Set up CI/CD pipeline

**Deliverable**: Working API with client management

### Phase 2: Data Migration (Weeks 3-4)
**Goal**: Migrate existing folder structure to database

- [ ] Build migration script to parse folder structure
- [ ] Map folders to clients
- [ ] Import documents with metadata extraction
- [ ] Convert workflows to JSON definitions
- [ ] Import prompts with variable detection
- [ ] Validate and test migration

**Migration Script Structure**:
```typescript
// scripts/migrate-from-folders.ts
interface MigrationConfig {
  sourcePath: string;
  dryRun: boolean;
  clientMapping: Record<string, string>;
}

async function migrateFromFolders(config: MigrationConfig) {
  // 1. Discover folder structure
  // 2. Parse metadata from context.json files
  // 3. Create clients
  // 4. Import documents
  // 5. Import workflows
  // 6. Import prompts
  // 7. Generate migration report
}
```

**Deliverable**: All existing data in database

### Phase 3: Dashboard UI (Weeks 5-7)
**Goal**: Build core dashboard interface

- [ ] Client selector/switcher
- [ ] Document browser with folders
- [ ] Document editor (Markdown + preview)
- [ ] Workflow visualizer
- [ ] Prompt management UI
- [ ] Search functionality

**Deliverable**: Functional dashboard with all CRUD operations

### Phase 4: Advanced Features (Weeks 8-10)
**Goal**: Add workflow execution and collaboration

- [ ] Workflow execution engine
- [ ] Real-time collaboration (presence, cursors)
- [ ] Version history UI
- [ ] Advanced search (full-text + semantic)
- [ ] Notifications system

**Deliverable**: Feature-complete dashboard

### Phase 5: Polish & Transition (Weeks 11-12)
**Goal**: Production readiness and deprecation of folder system

- [ ] Performance optimization
- [ ] Comprehensive testing
- [ ] Documentation
- [ ] User training materials
- [ ] Archive old folder structure
- [ ] Monitor and support

**Deliverable**: Production-ready application

---

## 7. Technology Recommendations

### Frontend
| Technology | Purpose | Rationale |
|------------|---------|-----------|
| **Next.js 14+** | React framework | App Router, Server Components, API routes |
| **TypeScript** | Type safety | Catch errors at build time |
| **Tailwind CSS** | Styling | Utility-first, rapid development |
| **shadcn/ui** | Component library | Accessible, customizable components |
| **TanStack Query** | Data fetching | Caching, optimistic updates |
| **Zustand** | State management | Simple, TypeScript-friendly |
| **React Flow** | Workflow visualization | Node-based graph editor |
| **Monaco Editor** | Code editing | VS Code editor in browser |

### Backend
| Technology | Purpose | Rationale |
|------------|---------|-----------|
| **Supabase** | Backend-as-a-Service | PostgreSQL, Auth, Realtime, Storage |
| **PostgreSQL** | Database | Robust, JSON support, full-text search |
| **PostgREST** | Auto API | REST API from database schema |
| **Edge Functions** | Serverless functions | TypeScript, close to data |

### Infrastructure
| Technology | Purpose | Rationale |
|------------|---------|-----------|
| **Vercel** | Hosting | Optimized for Next.js |
| **Supabase Storage** | File storage | Integrated with auth |
| **GitHub Actions** | CI/CD | Integrated with repository |

### Development Tools
| Technology | Purpose | Rationale |
|------------|---------|-----------|
| **pnpm** | Package manager | Fast, disk space efficient |
| **ESLint** | Linting | Code quality |
| **Prettier** | Formatting | Consistent style |
| **Vitest** | Testing | Fast, Vite-native |
| **Playwright** | E2E testing | Cross-browser testing |

---

## 8. Project Structure

```
client-dashboard/
├── apps/
│   └── web/                    # Next.js application
│       ├── app/                # App Router
│       │   ├── (dashboard)/    # Dashboard layout
│       │   │   ├── clients/
│       │   │   ├── documents/
│       │   │   ├── workflows/
│       │   │   └── prompts/
│       │   ├── api/            # API routes
│       │   └── layout.tsx
│       ├── components/         # React components
│       ├── lib/                # Utilities
│       ├── hooks/              # Custom hooks
│       ├── types/              # TypeScript types
│       └── styles/
├── packages/
│   ├── shared/                 # Shared utilities
│   ├── database/               # Database schema, migrations
│   └── workflow-engine/        # Workflow execution
├── scripts/
│   └── migrate-from-folders.ts # Migration script
├── supabase/
│   ├── migrations/             # Database migrations
│   └── seed.sql                # Seed data
├── docker-compose.yml          # Local development
└── turbo.json                  # Turborepo config
```

---

## 9. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Migration completeness | 100% | All folders migrated |
| Search response time | <100ms | API latency |
| Dashboard load time | <2s | Lighthouse score |
| Uptime | 99.9% | Monitoring |
| User satisfaction | >4.5/5 | Survey |

---

## 10. Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Data loss during migration | Full backup, dry-run mode, validation scripts |
| Performance at scale | Pagination, caching, database indexing |
| User adoption | Training materials, gradual rollout, feedback loops |
| Integration complexity | API-first design, comprehensive testing |

---

*Document Version: 1.0*
*Created: 2026-03-12*
*Author: @architect*
