# Falcon Voice Service Supervision Blueprint

## Scope
- Task coverage: `T22`
- Goal: deterministic process lifecycle, bounded restart behavior, and operationally clear health contract

## Supervision Contract

### Process Contract
- Entrypoint: `node /opt/falcon/current/index.js`
- Working directory: `/opt/falcon/current`
- Non-zero exit: treated as failure and restartable.
- Graceful stop window: `20s` before forced termination.

### Health Contract
Use CLI status plus synthetic probes as readiness contract:

```bash
node /opt/falcon/current/bin/falcon.js status
node /opt/falcon/current/bin/falcon.js test-stt --duration 3
node /opt/falcon/current/bin/falcon.js test-tts --text "health probe"
```

Expected results:
- `status` exits `0` and prints configured credentials.
- STT/TTS probes exit `0`.
- Any probe failure marks service degraded.

### Restart Contract
- Policy: `on-failure`
- Restart delay: `5s`
- Cap: max `5` starts in `300s`
- Crash-loop threshold: `>=3` restarts in `10m` triggers critical alert.

## Systemd Production Blueprint
Use this unit as baseline:

```ini
[Unit]
Description=Falcon Voice Service
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=300
StartLimitBurst=5

[Service]
Type=simple
User=falcon
Group=falcon
WorkingDirectory=/opt/falcon/current
EnvironmentFile=/etc/falcon/falcon.env
ExecStart=/usr/bin/node /opt/falcon/current/index.js
Restart=on-failure
RestartSec=5
TimeoutStopSec=20
KillSignal=SIGTERM
KillMode=mixed
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/falcon /var/log/falcon /etc/falcon
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

Operational commands:

```bash
sudo systemctl daemon-reload
sudo systemctl enable falcon-voice
sudo systemctl restart falcon-voice
sudo systemctl status falcon-voice --no-pager
sudo systemctl show falcon-voice -p NRestarts -p ActiveState -p SubState
```

## Container Supervision Blueprint

### Runtime Requirements
- Immutable image digest pinning.
- `restart: unless-stopped` (or orchestration equivalent).
- Read-only root filesystem where possible.
- CPU and memory limits explicitly set.
- Secrets provided by runtime secret mount, not baked into image.

### Docker Compose baseline
```yaml
services:
  falcon-voice:
    image: ghcr.io/<org>/falcon-voice@sha256:<digest>
    restart: unless-stopped
    read_only: true
    env_file:
      - /etc/falcon/falcon.env
    volumes:
      - /etc/falcon/credentials:/etc/falcon/credentials:ro
      - /var/log/falcon:/var/log/falcon
    healthcheck:
      test: ["CMD", "node", "/opt/falcon/current/bin/falcon.js", "status"]
      interval: 15s
      timeout: 3s
      retries: 3
      start_period: 20s
    deploy:
      resources:
        limits:
          cpus: "1.0"
          memory: 1024M
```

## Failure Handling Rules
1. `status` fails 3 consecutive checks: mark `not ready` and page on-call.
2. Crash loop detected: stop rollout and evaluate rollback trigger.
3. Dependency degradation only (provider/API): keep process up, emit high-priority alert.
4. Repeated startup failure after 2 manual restart attempts: rollback.

## Validation Checklist
- [ ] Forced process crash restarts successfully within policy.
- [ ] `StartLimitBurst` enforcement confirmed.
- [ ] Graceful stop completes in <= 20s.
- [ ] STT/TTS probe failures produce alert.
- [ ] Supervisor metadata captured in incident timeline.
