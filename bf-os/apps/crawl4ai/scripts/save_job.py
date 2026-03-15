from __future__ import annotations

import argparse
import json
import re
import shutil
from datetime import datetime
from pathlib import Path


APP_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_JOBS_DIR = APP_ROOT / "jobs"


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", value.strip().lower()).strip("-")
    return slug or "job"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Save a Crawl4AI job into apps/crawl4ai/jobs/<timestamp>-<name>."
    )
    parser.add_argument("--source-dir", required=True, help="Directory containing job artifacts.")
    parser.add_argument("--job-name", required=True, help="Human-readable job name.")
    parser.add_argument(
        "--jobs-dir",
        default=str(DEFAULT_JOBS_DIR),
        help="Base directory where archived jobs will be stored.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    source_dir = Path(args.source_dir).expanduser().resolve()
    jobs_dir = Path(args.jobs_dir).expanduser().resolve()

    if not source_dir.exists() or not source_dir.is_dir():
        raise SystemExit(f"Source directory not found: {source_dir}")

    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    target_dir = jobs_dir / f"{timestamp}-{slugify(args.job_name)}"
    target_dir.mkdir(parents=True, exist_ok=False)

    copied_files: list[str] = []
    for entry in sorted(source_dir.iterdir()):
        destination = target_dir / entry.name
        if entry.is_dir():
            shutil.copytree(entry, destination)
        else:
            shutil.copy2(entry, destination)
        copied_files.append(entry.name)

    metadata = {
        "job_name": args.job_name,
        "created_at": datetime.now().isoformat(timespec="seconds"),
        "source_dir": str(source_dir),
        "copied_files": copied_files,
    }
    (target_dir / "job.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(target_dir)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
