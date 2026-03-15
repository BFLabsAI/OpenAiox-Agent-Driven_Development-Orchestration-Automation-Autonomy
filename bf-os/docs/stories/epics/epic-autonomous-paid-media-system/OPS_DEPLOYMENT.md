# APMS Ops Deployment (Local macOS)

## 1) Prepare env
```bash
set -a; source .env; set +a
```

Required:
- `CONTROL_PLANE_ADMIN_KEY` (or legacy `CONTROL_PLANE_API_KEY`)
- `CONTROL_PLANE_OPERATOR_KEY` (recommended)
- `CONTROL_PLANE_REQUIRE_AUTH=true`
- `META_ADS_ACCOUNT_ID`

## 2) Managed start/stop
```bash
./BF-OS/.agents/skills/metaads/tools/start_control_plane.sh
./BF-OS/.agents/skills/metaads/tools/control_plane_healthcheck.sh
./BF-OS/.agents/skills/metaads/tools/stop_control_plane.sh
```

## 3) launchd install (persistent)
```bash
ACCOUNT_ID="$META_ADS_ACCOUNT_ID" ./BF-OS/.agents/skills/metaads/tools/install_launchd_templates.sh
launchctl load ~/Library/LaunchAgents/com.bfos.metaads.controlplane.plist
launchctl load ~/Library/LaunchAgents/com.bfos.metaads.report.daily.plist
launchctl load ~/Library/LaunchAgents/com.bfos.metaads.report.weekly.plist
```

## 4) Key rotation
```bash
APPLY=true ./BF-OS/.agents/skills/metaads/tools/rotate_control_plane_key.sh
./BF-OS/.agents/skills/metaads/tools/stop_control_plane.sh
./BF-OS/.agents/skills/metaads/tools/start_control_plane.sh
```

## 5) Release gate (before rollout)
```bash
./BF-OS/.agents/skills/metaads/tools/release_gate.sh
```

## 6) DB resilience
```bash
./BF-OS/.agents/skills/metaads/tools/db_integrity_check.sh
./BF-OS/.agents/skills/metaads/tools/db_backup.sh
# restore example:
./BF-OS/.agents/skills/metaads/tools/db_restore.sh Analytics/meta-ads/backups/metaads_entities.20260222-120000.db
```

## 7) Reverse proxy + TLS perimeter
```bash
DOMAIN=ads.example.com ./BF-OS/.agents/skills/metaads/tools/deploy/render_proxy_templates.sh
# outputs:
# Analytics/meta-ads/deploy/Caddyfile
# Analytics/meta-ads/deploy/nginx-metaads.conf
```

## 8) Go-live checklist
Use `GO_LIVE_CHECKLIST.md` to capture final operational owners and stakeholder signoff before external rollout.
