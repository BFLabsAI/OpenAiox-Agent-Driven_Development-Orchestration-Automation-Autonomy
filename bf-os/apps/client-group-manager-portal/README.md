# Client Group Manager Portal

Frontend console for `client-group-manager-service`.

## Run
```bash
cd apps/client-group-manager-portal
npm install
npm run dev -- --host 127.0.0.1 --port 5182
```

## Backend URL
- Default: `http://127.0.0.1:8081`
- Override with env: `VITE_API_BASE_URL`

## Features
- Send inbound WhatsApp event (`/events/whatsapp`)
- Dispatch task to Discord (`/tasks/{task_id}/dispatch/discord`)
- Run SLA check (`/jobs/sla-check`)
- Fetch health metrics (`/metrics/health`)
- Fetch internal report (`/reports/internal`)
