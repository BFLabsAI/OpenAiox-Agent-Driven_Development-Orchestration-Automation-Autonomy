import asyncio
import functools
import threading
import sys
from contextlib import contextmanager
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

from crawl4ai import AsyncWebCrawler


FIXTURE_DIR = Path(__file__).resolve().parent.parent / "fixtures"


class QuietFixtureHandler(SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        return


@contextmanager
def local_fixture_server():
    handler = functools.partial(QuietFixtureHandler, directory=str(FIXTURE_DIR))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    try:
        yield f"http://127.0.0.1:{server.server_address[1]}/index.html"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)


async def main() -> int:
    with local_fixture_server() as url:
        async with AsyncWebCrawler() as crawler:
            result = await crawler.arun(url=url)

    if not result.success:
        print("Smoke test failed: crawl was not successful", file=sys.stderr)
        return 1

    markdown = (result.markdown or "").strip()
    title = getattr(result, "metadata", {}).get("title") if getattr(result, "metadata", None) else None
    final_url = getattr(result, "url", "")

    if not markdown:
        print("Smoke test failed: empty markdown output", file=sys.stderr)
        return 1

    if "Crawl4AI Local Fixture" not in markdown:
        print("Smoke test failed: expected content not found in markdown", file=sys.stderr)
        return 1

    if not final_url:
        print("Smoke test failed: final URL missing", file=sys.stderr)
        return 1

    print("Crawl4AI smoke test passed")
    print(f"Final URL: {final_url}")
    if title:
        print(f"Title: {title}")
    print(f"Markdown chars: {len(markdown)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
