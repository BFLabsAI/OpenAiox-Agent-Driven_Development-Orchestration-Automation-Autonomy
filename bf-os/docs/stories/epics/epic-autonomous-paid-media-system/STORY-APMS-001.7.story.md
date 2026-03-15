# Story: Reporting Automation and KPI Diagnostics

## Story ID
STORY-APMS-001.7

## Status
Done

## Objective
Generate scheduled reports and benchmark diagnostics across accounts/campaigns/ad sets/ads.

## Acceptance Criteria
- [x] Daily and weekly report jobs configured
- [x] KPI benchmark classifications included
- [x] Trend and anomaly summaries generated
- [x] Report exports available for leadership review

## Implementation Notes (2026-02-22)
- Added `tools/ReportAutomation.py` to generate markdown reports for daily/weekly/custom windows.
- Added scheduled mode (`--scheduled`) to generate daily + weekly reports in one run.
- Added KPI benchmark labels and period-over-period trend/anomaly diagnostics in markdown reports.
- Added `POST /reports/generate` endpoint in `tools/ControlPlaneApi.py`.
- Added `POST /reports/generate-scheduled` endpoint in `tools/ControlPlaneApi.py`.
- Added operator intents: `generate report <days>`, `weekly report`, and `daily report`.
- Added operator intent `generate scheduled reports`.
- Added Control Plane UI actions for markdown report generation.
