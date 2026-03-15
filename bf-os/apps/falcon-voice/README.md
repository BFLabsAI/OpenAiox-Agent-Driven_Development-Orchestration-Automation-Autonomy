# Falcon Voice Web App

Minimal runbook for the Falcon/Jarvis web app (`web/server.js`).

## Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm 9+
- Gemini Live API key (`GEMINI_API_KEY`, or `GOOGLE_API_KEY`)

## Local run

```bash
cd BF-OS/apps/falcon-voice
cp .env.example .env
# edit .env and set GEMINI_API_KEY (or GOOGLE_API_KEY)
npm install
npm run app
```

Default URL: `http://127.0.0.1:8789`  
Health: `http://127.0.0.1:8789/health`

## Docker run (single container)

```bash
cd BF-OS/apps/falcon-voice
cp .env.example .env
# edit .env and set GEMINI_API_KEY (or GOOGLE_API_KEY)
docker build -t falcon-web:latest .
docker run --rm -p 8789:8789 --env-file .env -e FALCON_WEB_HOST=0.0.0.0 falcon-web:latest
```

## Docker Compose run

```bash
cd BF-OS/apps/falcon-voice
cp .env.example .env
# edit .env and set GEMINI_API_KEY (or GOOGLE_API_KEY)
docker compose up -d --build
docker compose logs -f falcon-web
```

Stop:

```bash
docker compose down
```

## Troubleshooting

- `GEMINI_API_KEY_MISSING`: set `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) in `.env`.
- Web app not reachable from host in Docker: ensure `FALCON_WEB_HOST=0.0.0.0` (already set in compose).
- Healthcheck failing: verify with `curl http://127.0.0.1:8789/health` and inspect logs.
- Port in use: change `FALCON_WEB_PORT` in `.env` (compose maps host/container using that value).
