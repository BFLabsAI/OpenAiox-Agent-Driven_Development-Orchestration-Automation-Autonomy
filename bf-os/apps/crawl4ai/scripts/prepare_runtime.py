from pathlib import Path
import os


def main() -> int:
    base_directory = Path(os.getenv("CRAWL4_AI_BASE_DIRECTORY", str(Path.home())))
    home = base_directory / ".crawl4ai"

    for path in [
        home,
        home / "cache",
        home / "models",
        home / ".crawl4ai",
        home / ".crawl4ai" / "robots",
    ]:
        path.mkdir(parents=True, exist_ok=True)

    print(f"Prepared Crawl4AI runtime at {home}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
