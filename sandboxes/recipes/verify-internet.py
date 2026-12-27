#!/opt/web/.venv/bin/python
"""Bounded runtime checks for the shipped internet launch profile."""

import argparse
import os
import socket
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("listener_port", type=int, help="host-loopback listener port supplied by the verification harness")
args = parser.parse_args()
if not 1 <= args.listener_port <= 65535:
    parser.error("listener_port must be between 1 and 65535")

assert os.getuid() == 1000
status = Path("/proc/self/status").read_text()
assert "NoNewPrivs:\t1" in status
assert "CapEff:\t0000000000000000" in status
assert "SSH_AUTH_SOCK" not in os.environ
assert not (Path.home() / ".ssh/authorized_keys").exists()
try:
    Path("/etc/image-isolation-probe").write_text("unexpected root write")
except PermissionError:
    pass
else:
    raise AssertionError("guest user can write /etc")

# A controlled host-loopback listener is supplied by the verification harness.
try:
    with socket.create_connection(("host.docker.internal", args.listener_port), timeout=2):
        raise AssertionError("guest reached the host loopback listener")
except OSError:
    pass

with sync_playwright() as playwright:
    with playwright.chromium.launch(channel="chromium", headless=True, chromium_sandbox=True) as browser:
        page = browser.new_page()
        page.goto("chrome://sandbox")
        report = page.locator("body").inner_text()
        assert "Layer 1 Sandbox" in report and "Namespace" in report, report
        rows = page.locator("tr").all_text_contents()
        for name in ("PID namespaces", "Network namespaces", "Seccomp-BPF sandbox"):
            assert any(name in row and "Yes" in row for row in rows), report
        print("CHROMIUM_SANDBOX", report)
        response = page.goto("https://example.com", wait_until="domcontentloaded", timeout=15000)
        assert response is not None and response.status == 200
        assert page.title() == "Example Domain"
        page.screenshot(path="/workspace/browser-proof.png")
print("INTERNET_ISOLATION_OK")
