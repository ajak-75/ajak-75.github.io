#!/usr/bin/env python3
"""쇼케이스 SnapRate 카드 문구 확인 + 콘솔 오류 0건 (390×844)."""
import functools, http.server, json, socketserver, threading
from playwright.sync_api import sync_playwright

ROOT = "/workspace/work/ajak-studio"
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/"

with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    pg = ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "index.html", wait_until="load")
    pg.wait_for_timeout(1500)
    card = pg.locator(".card", has_text="SnapRate").first
    card.scroll_into_view_if_needed()
    pg.wait_for_timeout(400)
    txt = card.inner_text()
    pg.screenshot(path="/workspace/downloads/studio-snaprate-card.png")
    body = pg.inner_text("body")
    print(json.dumps({"card": txt[:400],
                      "taxFreeInPage": ("택스프리" in body) or ("tax-free" in body.lower()),
                      "errors": errs}, ensure_ascii=False, indent=1))
    b.close()
