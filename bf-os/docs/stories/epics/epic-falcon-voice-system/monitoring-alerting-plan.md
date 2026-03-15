# Falcon Voice Monitoring and Alert Plan

## Scope
- Task coverage: `T24`
- Goal: detect failures early and route actionable alerts with explicit thresholds

## Signal Inventory

### Service Availability
- `falcon_process_up` (gauge: `1` up, `0` down)
- `falcon_health_ready` (gauge: `1` ready, `0` not ready)
- `falcon_restart_count` (counter)

### Audio Pipeline
- `falcon_stt_requests_total`, `falcon_stt_errors_total` (counters)
- `falcon_tts_requests_total`, `falcon_tts_errors_total` (counters)
- `falcon_stt_latency_ms`, `falcon_tts_latency_ms` (histograms)
- `falcon_wake_word_activations_total` (counter)

### Provider Bridge
- `falcon_provider_requests_total{provider}`
- `falcon_provider_errors_total{provider,error_type}`
- `falcon_provider_latency_ms{provider}`
- `falcon_provider_switch_total`

## SLO Targets (monthly)
- Availability: `>= 99.5%`
- STT success ratio: `>= 98.5%`
- TTS success ratio: `>= 98.5%`
- Provider success ratio: `>= 99.0%`

## Alert Rules (Prometheus-style definitions)

### Critical (page on-call immediately)
1. Service Down
```promql
falcon_process_up == 0
```
For: `2m`

2. Not Ready
```promql
falcon_health_ready == 0
```
For: `3m`

3. Crash Loop
```promql
increase(falcon_restart_count[10m]) >= 3
```
For: `0m`

4. Provider Failure Spike
```promql
sum(increase(falcon_provider_errors_total[10m])) / clamp_min(sum(increase(falcon_provider_requests_total[10m])),1) >= 0.20
```
For: `10m`

### High (urgent, no pager)
1. STT Error Ratio High
```promql
increase(falcon_stt_errors_total[15m]) / clamp_min(increase(falcon_stt_requests_total[15m]),1) >= 0.10
```
For: `15m`

2. TTS Error Ratio High
```promql
increase(falcon_tts_errors_total[15m]) / clamp_min(increase(falcon_tts_requests_total[15m]),1) >= 0.10
```
For: `15m`

3. STT Latency Regression
```promql
histogram_quantile(0.95, sum(rate(falcon_stt_latency_ms_bucket[5m])) by (le)) > 1200
```
For: `15m`

4. TTS Latency Regression
```promql
histogram_quantile(0.95, sum(rate(falcon_tts_latency_ms_bucket[5m])) by (le)) > 1200
```
For: `15m`

### Medium (triage in business hours)
1. Wake-word Activation Anomaly
```promql
abs(
  sum(increase(falcon_wake_word_activations_total[1h]))
  -
  avg_over_time(sum(increase(falcon_wake_word_activations_total[1h]))[24h:1h])
)
/
clamp_min(avg_over_time(sum(increase(falcon_wake_word_activations_total[1h]))[24h:1h]),1)
> 0.50
```
For: `1h`

2. Provider Switch Spike
```promql
increase(falcon_provider_switch_total[1h]) > 3 * avg_over_time(increase(falcon_provider_switch_total[1h])[24h:1h])
```
For: `30m`

## Notification Routing
- Critical: PagerDuty `falcon-voice-primary` + Slack `#incidents-falcon-voice`.
- High: Slack `#ops-falcon-voice` and ticket auto-created.
- Medium: Slack `#ops-falcon-voice` only.

## Dashboard Requirements
1. Service health: `up`, `ready`, restart count, version marker.
2. STT/TTS: request volume, error ratios, p95 latency.
3. Provider: per-provider success ratio, p95 latency, switch count.
4. Release overlay: deploy timestamps and release IDs.

## On-Call Playbook
1. Acknowledge alert in <= 5 minutes.
2. Check last deployment and secrets changes.
3. Run probes:
   - `node /opt/falcon/current/bin/falcon.js status`
   - `node /opt/falcon/current/bin/falcon.js test-stt --duration 3`
   - `node /opt/falcon/current/bin/falcon.js test-tts --text "alert probe"`
4. If unresolved after 15 minutes for critical alerts, execute `rollback.md`.
5. Post incident timeline and remediation in incident channel.

## Alert Quality Checks (weekly)
- [ ] At least one synthetic test validates paging route.
- [ ] False-positive count for critical alerts <= 2/week.
- [ ] Alert runbooks linked in alert metadata.
- [ ] Thresholds reviewed against last 4 weeks baseline.
