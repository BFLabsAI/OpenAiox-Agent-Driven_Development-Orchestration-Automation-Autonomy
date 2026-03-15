# iTarget Admin Dashboard

Admin dashboard for the iTarget event management middleware system.

## Features

- **Dashboard Home**: Overview with stats, revenue charts, and recent activity
- **Users Page**: View and search users, filter by financial status
- **Events Catalog**: Browse events with categories, pricing, and vacancies
- **Subscriptions**: Track all subscriptions, payments, and cancellations
- **API Logs**: View API request logs with performance metrics

## Setup

### Prerequisites

- Node.js 18+ installed
- Supabase project with the iTarget schema

### Installation

1. Navigate to the dashboard directory:
```bash
cd Itarget/dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Running the Dashboard

Development mode:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Database Setup

Before running the dashboard, ensure your Supabase database has the required tables:

1. Run the schema migration:
```sql
-- See ../requests_and_outputs/automations/DATABASE-SCHEMA.sql
```

2. (Optional) Run the logging table migration:
```sql
-- See ../database/002-add-logging-table.sql
```

## Project Structure

```
dashboard/
├── app/                          # Next.js app directory
│   ├── dashboard/                # Dashboard pages
│   │   ├── page.tsx             # Home dashboard
│   │   ├── users/               # Users management
│   │   ├── events/              # Events catalog
│   │   ├── subscriptions/       # Subscriptions list
│   │   └── api-logs/            # API request logs
│   ├── api/                     # API routes
│   │   └── docs/                # OpenAPI spec endpoint
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home (redirect to /dashboard)
│   └── globals.css              # Global styles
├── components/
│   └── ui/                      # shadcn/ui components
├── lib/
│   ├── types.ts                 # TypeScript types
│   ├── supabase.ts              # Supabase client and helpers
│   └── utils.ts                 # Utility functions
└── package.json
```

## Pages

### `/dashboard` - Home
- Total users, events, revenue, pending payments
- Revenue by category chart
- Recent activity feed

### `/dashboard/users` - Users
- List of all users
- Filter by financial status (Q=Paid, D=In Debt)
- Search by name, email, phone, CPF

### `/dashboard/events` - Events
- Grid view of all events
- Filter by category
- Pricing and vacancy info

### `/dashboard/subscriptions` - Subscriptions
- List of all subscriptions
- Filter by status
- Direct payment links for pending subscriptions
- Receipt links for paid subscriptions

### `/dashboard/api-logs` - API Logs
- API request history
- Filter by endpoint and status
- Performance metrics

## API Documentation

Access the OpenAPI documentation at:
- `/api/docs` - JSON spec
- See `/docs/API-DOCUMENTATION.md` for full documentation with curl examples

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui (Radix UI primitives)
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts

## License

MIT
