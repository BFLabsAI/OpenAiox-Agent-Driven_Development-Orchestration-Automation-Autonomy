# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "python-dotenv",
#   "requests",
# ]
# ///
"""
Meta Ads Report Automation

Generate markdown reports from Analytics endpoints.

Usage:
  uv run ~/.claude/skills/MetaAds/tools/ReportAutomation.py --account-id act_123 --days 7
  uv run ~/.claude/skills/MetaAds/tools/ReportAutomation.py --account-id act_123 --weekly
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys

THIS_DIR = Path(__file__).resolve().parent
if str(THIS_DIR) not in sys.path:
    sys.path.insert(0, str(THIS_DIR))

import Analytics as analytics  # noqa: E402
import Publish as publish  # noqa: E402


def _f(value, default=0.0):
    try:
        return float(value)
    except Exception:
        return default


def _pct_change(current: float, previous: float) -> float | None:
    if abs(previous) < 1e-9:
        return None
    return ((current - previous) / previous) * 100.0


def _label(metric: str, value: float) -> str:
    if metric == "ctr":
        if value >= 2.0:
            return "strong"
        if value >= 1.2:
            return "ok"
        return "risk"
    if metric == "cpc":
        if value <= 0.8:
            return "strong"
        if value <= 1.5:
            return "ok"
        return "risk"
    if metric == "cpm":
        if value <= 12:
            return "strong"
        if value <= 22:
            return "ok"
        return "risk"
    if metric == "roas":
        if value >= 2.2:
            return "strong"
        if value >= 1.5:
            return "ok"
        return "risk"
    return "n/a"


def _window(days: int) -> tuple[str, str, str, str]:
    today = datetime.now(timezone.utc).date()
    current_until = today
    current_since = current_until - timedelta(days=days)
    previous_until = current_since
    previous_since = previous_until - timedelta(days=days)
    return (
        str(current_since),
        str(current_until),
        str(previous_since),
        str(previous_until),
    )


def _account_insights_for_range(account_id: str, since: str, until: str) -> dict:
    prev = analytics.ACCOUNT_ID
    try:
        analytics.ACCOUNT_ID = account_id
        payload = analytics.api_request(
            f"{analytics.ACCOUNT_ID}/insights",
            params={
                "fields": analytics.INSIGHT_FIELDS,
                "time_range": json.dumps({"since": since, "until": until}),
                "level": "account",
            },
        )
    finally:
        analytics.ACCOUNT_ID = prev
    if not payload:
        return {}
    rows = payload.get("data", [])
    return rows[0] if rows else {}


def build_report(account_id: str, days: int) -> str:
    account_id = analytics.normalize_account_id(account_id)
    prev = analytics.ACCOUNT_ID
    try:
        analytics.ACCOUNT_ID = account_id
        summary = analytics.get_account_insights(days) or {}
        campaigns = analytics.get_campaigns_insights(days) or []
    finally:
        analytics.ACCOUNT_ID = prev

    spend = _f(summary.get("spend", 0))
    impressions = int(_f(summary.get("impressions", 0)))
    clicks = int(_f(summary.get("clicks", 0)))
    ctr = _f(summary.get("ctr", 0))
    cpc = _f(summary.get("cpc", 0))
    cpm = _f(summary.get("cpm", 0))
    roas = analytics.extract_roas(summary.get("purchase_roas"))

    since, until, prev_since, prev_until = _window(days)
    previous_summary = _account_insights_for_range(account_id, prev_since, prev_until)
    prev_spend = _f(previous_summary.get("spend", 0))
    prev_ctr = _f(previous_summary.get("ctr", 0))
    prev_cpc = _f(previous_summary.get("cpc", 0))
    prev_roas = analytics.extract_roas(previous_summary.get("purchase_roas")) or 0.0

    spend_delta = _pct_change(spend, prev_spend)
    ctr_delta = _pct_change(ctr, prev_ctr)
    cpc_delta = _pct_change(cpc, prev_cpc)
    roas_delta = _pct_change(roas, prev_roas) if roas and prev_roas else None

    top = sorted(campaigns, key=lambda r: _f(r.get("spend", 0)), reverse=True)[:10]
    creative_rows = publish.db_list_creatives(account_id=account_id, limit=1000)
    creative_links = publish.db_creative_campaign_links(account_id=account_id, limit=2000)
    by_status: dict[str, int] = {}
    for r in creative_rows:
        st = str(r["status"] or "unknown")
        by_status[st] = by_status.get(st, 0) + 1

    lines = []
    lines.append(f"# Meta Ads Report ({days}d)")
    lines.append("")
    lines.append(f"- Account: `{account_id}`")
    lines.append(f"- Generated (UTC): {datetime.now(timezone.utc).isoformat()}")
    lines.append(f"- Window: {since} -> {until}")
    lines.append("")
    lines.append("## Account Summary")
    lines.append("")
    lines.append(f"- Spend: ${spend:,.2f}")
    lines.append(f"- Impressions: {impressions:,}")
    lines.append(f"- Clicks: {clicks:,}")
    lines.append(f"- CTR: {ctr:.2f}%")
    lines.append(f"- CPC: ${cpc:.2f}")
    lines.append(f"- CPM: ${cpm:.2f}")
    lines.append(f"- ROAS: {roas:.2f}x" if roas else "- ROAS: N/A")
    lines.append("")
    lines.append("## KPI Diagnostics")
    lines.append("")
    lines.append("| KPI | Value | Benchmark |")
    lines.append("|---|---:|---|")
    lines.append(f"| CTR | {ctr:.2f}% | {_label('ctr', ctr)} |")
    lines.append(f"| CPC | ${cpc:.2f} | {_label('cpc', cpc)} |")
    lines.append(f"| CPM | ${cpm:.2f} | {_label('cpm', cpm)} |")
    lines.append(f"| ROAS | {roas:.2f}x | {_label('roas', roas)} |" if roas else "| ROAS | N/A | n/a |")
    lines.append("")
    lines.append("## Trend Summary")
    lines.append("")
    lines.append(f"- Comparison window: {prev_since} -> {prev_until}")
    lines.append(
        f"- Spend change: {spend_delta:+.1f}%"
        if spend_delta is not None
        else "- Spend change: N/A"
    )
    lines.append(
        f"- CTR change: {ctr_delta:+.1f}%"
        if ctr_delta is not None
        else "- CTR change: N/A"
    )
    lines.append(
        f"- CPC change: {cpc_delta:+.1f}%"
        if cpc_delta is not None
        else "- CPC change: N/A"
    )
    lines.append(
        f"- ROAS change: {roas_delta:+.1f}%"
        if roas_delta is not None
        else "- ROAS change: N/A"
    )
    lines.append("")
    lines.append("## Anomaly Flags")
    lines.append("")
    anomalies = []
    if ctr_delta is not None and ctr_delta <= -25:
        anomalies.append(f"CTR dropped {abs(ctr_delta):.1f}% vs previous window.")
    if cpc_delta is not None and cpc_delta >= 25:
        anomalies.append(f"CPC increased {cpc_delta:.1f}% vs previous window.")
    if spend_delta is not None and spend_delta >= 40:
        anomalies.append(f"Spend increased {spend_delta:.1f}% vs previous window.")
    if roas_delta is not None and roas_delta <= -20:
        anomalies.append(f"ROAS dropped {abs(roas_delta):.1f}% vs previous window.")
    if anomalies:
        lines.extend([f"- {item}" for item in anomalies])
    else:
        lines.append("- No major anomalies detected with current thresholds.")
    lines.append("")
    lines.append("## Top Campaigns by Spend")
    lines.append("")
    lines.append("| Campaign | Spend | CTR | CPC | ROAS |")
    lines.append("|---|---:|---:|---:|---:|")
    for c in top:
        name = str(c.get("campaign_name", "")).replace("|", " ")
        spend_c = _f(c.get("spend", 0))
        ctr_c = _f(c.get("ctr", 0))
        cpc_c = _f(c.get("cpc", 0))
        roas_c = analytics.extract_roas(c.get("purchase_roas"))
        roas_txt = f"{roas_c:.2f}x" if roas_c else "N/A"
        lines.append(f"| {name} | ${spend_c:,.2f} | {ctr_c:.2f}% | ${cpc_c:.2f} | {roas_txt} |")

    lines.append("")
    lines.append("## Creative Pipeline Snapshot")
    lines.append("")
    lines.append(f"- Creative rows in DB: {len(creative_rows)}")
    lines.append(f"- Creative-campaign links: {len(creative_links)}")
    if by_status:
        status_bits = ", ".join([f"{k}={v}" for k, v in sorted(by_status.items())])
        lines.append(f"- Status distribution: {status_bits}")
    else:
        lines.append("- Status distribution: N/A")
    lines.append("")
    lines.append("## Notes")
    lines.append("- This report is generated from Meta API data available at generation time.")
    lines.append("- Use campaign-level drilldown endpoints for deeper diagnosis.")
    lines.append("")

    return "\n".join(lines)


def generate_report(account_id: str, days: int, outdir: Path) -> Path:
    content = build_report(account_id, days)
    outdir.mkdir(parents=True, exist_ok=True)
    filename = f"meta-report-{account_id.replace('act_', '')}-{days}d-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}.md"
    path = outdir / filename
    path.write_text(content, encoding="utf-8")
    return path


def generate_scheduled_reports(account_id: str, outdir: Path) -> dict[str, str]:
    daily = generate_report(account_id=account_id, days=1, outdir=outdir)
    weekly = generate_report(account_id=account_id, days=7, outdir=outdir)
    return {"daily": str(daily), "weekly": str(weekly)}


def main():
    parser = argparse.ArgumentParser(description="Meta Ads Report Automation")
    parser.add_argument("--account-id", required=True, help="Ad account ID (act_...)" )
    parser.add_argument("--days", type=int, default=7, help="Lookback days")
    parser.add_argument("--weekly", action="store_true", help="Shortcut for 7-day report")
    parser.add_argument("--daily", action="store_true", help="Shortcut for 1-day report")
    parser.add_argument("--scheduled", action="store_true", help="Generate both daily and weekly reports")
    parser.add_argument("--output-dir", default="Analytics/meta-ads/reports", help="Output directory")
    args = parser.parse_args()

    if args.scheduled:
        paths = generate_scheduled_reports(args.account_id, Path(args.output_dir))
        print(f"Daily report generated: {paths['daily']}")
        print(f"Weekly report generated: {paths['weekly']}")
        return

    days = 7 if args.weekly else 1 if args.daily else max(1, min(90, args.days))
    path = generate_report(args.account_id, days, Path(args.output_dir))
    print(f"Report generated: {path}")


if __name__ == "__main__":
    main()
