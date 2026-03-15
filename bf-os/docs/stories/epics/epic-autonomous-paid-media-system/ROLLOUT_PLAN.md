# APMS Rollout Plan

## Pilot Cohort
- Phase 1 pilot account: `act_567109268938785`
- Operators: paid media team (role `operator`)
- Admin approvers: owner + lead strategist (role `admin`)

## Rollout Phases
1. Phase A (Day 1-2): read/report only
   - Use `/reports/*`, `/entities/*`, `/campaigns?source=db`.
2. Phase B (Day 3-5): controlled write actions
   - Enable sync + creative review paths.
3. Phase C (Day 6-7): admin action gates
   - Test pause/resume + approve/reject with confirmation.
4. Phase D (Week 2): expand to next account cohort.

## Rollback Strategy
- Immediate:
  - Stop API process.
  - Set `CONTROL_PLANE_REQUIRE_AUTH=true` and rotate `CONTROL_PLANE_API_KEY`.
  - Restrict operations to read-only scripts.
- Operational:
  - Pause automated jobs (cron or scheduler).
  - Revert to direct `Publish.py` manual campaign controls.
- Data:
  - SQLite is append/update local cache. Keep DB snapshot before rollout:
```bash
cp Analytics/meta-ads/metaads_entities.db Analytics/meta-ads/metaads_entities.db.bak.$(date +%Y%m%d%H%M%S)
```

## Go/No-Go Checklist
- [ ] `qa_release_smoke.sh` pass recorded
- [ ] `/policy` confirms auth enabled + key configured
- [ ] Admin roles assigned and tested
- [ ] Rollback owner on-call identified
