from __future__ import annotations

import argparse
import asyncio
import html
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

from crawl4ai import AsyncWebCrawler, CacheMode, CrawlerRunConfig
from crawl4ai.content_filter_strategy import PruningContentFilter
from crawl4ai.markdown_generation_strategy import DefaultMarkdownGenerator


APP_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_JOBS_DIR = APP_ROOT / "jobs"
USER_AGENT = "Mozilla/5.0 (compatible; BF-OS Crawl4AI/1.0)"


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", value.strip().lower()).strip("-")
    return slug or "job"


def normalize_base_url(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    if not parsed.scheme:
        url = f"https://{url}"
        parsed = urllib.parse.urlparse(url)
    normalized = parsed._replace(params="", query="", fragment="")
    path = normalized.path or "/"
    if path != "/" and path.endswith("/"):
        path = path[:-1]
    return normalized._replace(path=path).geturl()


def fetch_json(url: str) -> list[dict]:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        data = response.read().decode("utf-8")
    return json.loads(data)


def discover_wordpress_urls(base_url: str) -> dict[str, list[dict]]:
    endpoints = {
        "pages": f"{base_url}/wp-json/wp/v2/pages?per_page=100&_fields=link,slug,title",
        "posts": f"{base_url}/wp-json/wp/v2/posts?per_page=100&_fields=link,slug,title",
        "categories": f"{base_url}/wp-json/wp/v2/categories?per_page=100&_fields=link,slug,name",
    }

    discovered: dict[str, list[dict]] = {}
    for key, endpoint in endpoints.items():
        try:
            discovered[key] = fetch_json(endpoint)
        except (urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError):
            discovered[key] = []
    return discovered


def extract_urls(base_url: str, records: dict[str, list[dict]]) -> list[str]:
    urls: list[str] = [base_url if base_url.endswith("/") else f"{base_url}/"]
    seen = set(urls)
    for group in ("pages", "posts", "categories"):
        for item in records.get(group, []):
            url = item.get("link")
            if isinstance(url, str) and url.startswith(base_url) and url not in seen:
                urls.append(url)
                seen.add(url)
    return urls


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Crawl a site and save fit markdown into apps/crawl4ai/jobs/<timestamp>-<job-name>."
    )
    parser.add_argument("--url", required=True, help="Base site URL.")
    parser.add_argument("--job-name", required=True, help="Human-readable job name.")
    parser.add_argument(
        "--jobs-dir",
        default=str(DEFAULT_JOBS_DIR),
        help="Directory where job subfolders are created.",
    )
    parser.add_argument(
        "--max-urls",
        type=int,
        default=0,
        help="Optional limit for requested URLs. Useful for smoke validation.",
    )
    return parser.parse_args()


async def run() -> int:
    args = parse_args()
    base_url = normalize_base_url(args.url)
    jobs_dir = Path(args.jobs_dir).expanduser().resolve()
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    job_dir = jobs_dir / f"{timestamp}-{slugify(args.job_name)}"
    job_dir.mkdir(parents=True, exist_ok=False)

    os.environ.setdefault("CRAWL4_AI_BASE_DIRECTORY", "/tmp/bf-os-crawl4ai")

    discovered = discover_wordpress_urls(base_url.rstrip("/"))
    requested_urls = extract_urls(base_url.rstrip("/"), discovered)
    if args.max_urls > 0:
        requested_urls = requested_urls[: args.max_urls]

    prune_filter = PruningContentFilter(
        threshold=0.48,
        threshold_type="fixed",
        min_word_threshold=10,
    )
    md_generator = DefaultMarkdownGenerator(content_filter=prune_filter)
    config = CrawlerRunConfig(
        markdown_generator=md_generator,
        cache_mode=CacheMode.BYPASS,
        exclude_external_links=True,
        exclude_social_media_links=True,
        exclude_external_images=True,
        page_timeout=45000,
        stream=False,
    )

    manifest: dict[str, object] = {
        "job_name": args.job_name,
        "created_at": datetime.now().isoformat(timespec="seconds"),
        "base_url": base_url,
        "counts": {
            "pages": len(discovered["pages"]),
            "posts": len(discovered["posts"]),
            "categories": len(discovered["categories"]),
            "total_requested": len(requested_urls),
        },
        "pages": [],
    }
    chunks: list[str] = []

    async with AsyncWebCrawler() as crawler:
        results = await crawler.arun_many(requested_urls, config=config)

    for result in results:
        title = None
        if getattr(result, "metadata", None):
            title = result.metadata.get("title")
        entry = {
            "url": getattr(result, "url", None),
            "success": bool(getattr(result, "success", False)),
            "title": title,
            "error": getattr(result, "error_message", None),
            "fit_chars": 0,
            "raw_chars": 0,
        }
        if result.success:
            md_obj = getattr(result, "markdown", None)
            fit_markdown = ""
            raw_markdown = ""
            if hasattr(md_obj, "fit_markdown"):
                fit_markdown = (md_obj.fit_markdown or "").strip()
                raw_markdown = (md_obj.raw_markdown or "").strip()
            elif isinstance(md_obj, str):
                raw_markdown = md_obj.strip()
            content = fit_markdown or raw_markdown
            content = html.unescape(content)
            content = re.sub(r"\n{3,}", "\n\n", content).strip()
            entry["fit_chars"] = len(fit_markdown)
            entry["raw_chars"] = len(raw_markdown)
            if content:
                page_title = title or result.url
                chunks.append(f"# {page_title}\n\nSource: {result.url}\n\n{content}\n")
        manifest["pages"].append(entry)

    manifest["success_count"] = sum(1 for page in manifest["pages"] if page["success"])
    manifest["failure_count"] = sum(1 for page in manifest["pages"] if not page["success"])

    if discovered["pages"]:
        (job_dir / "pages.json").write_text(
            json.dumps(discovered["pages"], ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
    if discovered["posts"]:
        (job_dir / "posts.json").write_text(
            json.dumps(discovered["posts"], ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
    if discovered["categories"]:
        (job_dir / "categories.json").write_text(
            json.dumps(discovered["categories"], ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    markdown_name = f"{slugify(args.job_name)}-fit.md"
    manifest_name = f"{slugify(args.job_name)}-manifest.json"
    (job_dir / markdown_name).write_text("\n\n---\n\n".join(chunks), encoding="utf-8")
    (job_dir / manifest_name).write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(
        json.dumps(
            {
                "job_dir": str(job_dir),
                "markdown_file": str(job_dir / markdown_name),
                "manifest_file": str(job_dir / manifest_name),
                "counts": manifest["counts"],
                "success_count": manifest["success_count"],
                "failure_count": manifest["failure_count"],
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(run()))
