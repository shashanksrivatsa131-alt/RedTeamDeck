#!/usr/bin/env python3
"""Phase 6 browser check: core routes x (dark|light) x (desktop|375px).
Verifies HTTP 200-equivalent rendering + zero console/hydration errors.
Usage: browser_check.py <base_url> — prints JSON {ok, failures, routes_checked, views_checked}. Exit 0 = pass.
"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3100"

ROUTES = [
    "/",
    "/academy",
    "/academy/web-exploitation",
    "/academy/web-exploitation/WEB-401",
    "/academy/web-exploitation/WEB-401/WEB-401-L1",
    "/academy/web-exploitation/WEB-401/assessment",
    "/academy/defensive-ops",
    "/academy/defensive-ops/DEF-501",
    "/academy/defensive-ops/DEF-501/DEF-501-L1",
    "/academy/security-leadership",
    "/academy/security-leadership/GOV-601",
    "/academy/security-leadership/GOV-601/GOV-601-L1",
    "/academy/mobile-exploitation",
    "/academy/mobile-exploitation/MOB-501",
    "/academy/mobile-exploitation/MOB-501/MOB-501-L1",
    "/intel",
    "/intel/mgm-2023",
    "/intel/equifax-2017",
    "/intel/capital-one-2019",
    "/intel/agent",
    "/council",
    "/academy/ai-and-llm-red-team",
    "/academy/ai-and-llm-red-team/AI-201",
    "/academy/ai-and-llm-red-team/AI-201/AI-201-L1",
    "/vapt",
    "/bounty/playbook",
    "/workbenches/terminal",
    "/workbenches/repeater",
    "/workbenches/patcher",
    "/workbenches/opsec",
    "/workbenches/purple",
    "/workbenches/soceng",
    "/workbenches/binary",
    "/ctf",
    "/bounty",
    "/bounty/cvss",
    "/bounty/vaultpay",
    "/exam",
    "/exam/red-101",
    "/exam/def-601",
    "/exam/gov-701",
    "/exam/mob-801",
    "/exam/aoc-900",
    "/ctf/machine/cloudvine",
    "/ctf/machine/ironforge",
    "/gauntlet",
    "/leaderboard",
    "/dashboard",
    "/matrix",
    "/labs",
    "/daily",
    "/achievements",
]

VIEWPORTS = {"desktop": (1280, 800), "mobile": (375, 667)}
MODES = ["dark", "light"]

IGNORE_PATTERNS = []


def check_mode_mode(mode, viewport_name, width, height):
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": width, "height": height}, color_scheme=mode)
        # force next-themes into the requested mode
        ctx.add_init_script(f"try {{ localStorage.setItem('theme', '{mode}'); }} catch (e) {{}}")
        for route in ROUTES:
            page = ctx.new_page()  # fresh page per route: clean console scope
            console_errors = []
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda err: console_errors.append(str(err)))
            try:
                resp = page.goto(BASE + route, wait_until="networkidle", timeout=30000)
            except Exception as e:
                failures.append({"route": route, "mode": mode, "viewport": viewport_name, "error": f"navigation failed: {e}"})
                continue
            if resp is None or resp.status != 200:
                failures.append({"route": route, "mode": mode, "viewport": viewport_name, "error": f"HTTP {resp.status if resp else 'no response'}"})
            body_text = page.evaluate("document.body.innerText.length")
            title = page.title()
            if body_text < 200 or not title:
                failures.append({"route": route, "mode": mode, "viewport": viewport_name, "error": f"not really rendered (text={body_text}, title='{title}')"})
            real_errors = [e for e in console_errors if not any(pat in e for pat in IGNORE_PATTERNS)]
            if real_errors:
                failures.append({"route": route, "mode": mode, "viewport": viewport_name, "error": f"console errors ({len(real_errors)}): {real_errors[:4]}"})
            # verify the theme actually applied (class on <html>)
            applied = page.evaluate("document.documentElement.className")
            if mode not in applied:
                failures.append({"route": route, "mode": mode, "viewport": viewport_name, "error": f"theme not applied (class='{applied}')"})
            page.close()
        ctx.close()
        browser.close()
    return failures


def main():
    all_failures = []
    views = 0
    for mode in MODES:
        for name, (w, h) in VIEWPORTS.items():
            views += 1
            all_failures.extend(check_mode_mode(mode, name, w, h))
    report = {
        "ok": len(all_failures) == 0,
        "routes_checked": len(ROUTES),
        "views_checked": f"{len(ROUTES)} routes x {len(MODES)} modes x {len(VIEWPORTS)} viewports = {len(ROUTES) * len(MODES) * len(VIEWPORTS)} page loads",
        "failures": all_failures,
    }
    print(json.dumps(report, indent=2))
    sys.exit(0 if report["ok"] else 1)


if __name__ == "__main__":
    main()
