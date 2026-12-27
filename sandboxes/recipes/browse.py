#!/opt/web/.venv/bin/python
"""Fetch a public web page in sandboxed Chromium; each run uses a fresh profile."""

import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--screenshot", type=Path)
    parser.add_argument("--text", action="store_true", help="Print rendered body text")
    args = parser.parse_args()
    if urlsplit(args.url).scheme not in {"http", "https"}:
        parser.error("only http:// and https:// URLs are accepted")
    with sync_playwright() as playwright:
        with playwright.chromium.launch(channel="chromium", headless=True, chromium_sandbox=True) as browser:
            context = browser.new_context(accept_downloads=False, service_workers="block")
            page = context.new_page()
            response = page.goto(args.url, wait_until="domcontentloaded", timeout=30000)
            if args.screenshot:
                page.screenshot(path=str(args.screenshot), full_page=True)
            print(json.dumps({"url": page.url, "title": page.title(), "status": response.status if response else None}))
            if args.text:
                print(page.locator("body").inner_text())


if __name__ == "__main__":
    main()
