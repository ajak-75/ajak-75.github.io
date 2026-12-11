#!/usr/bin/env python3
"""CJK 가격표 OCR 실측 — 지금 엔진(eng)이 한국어·일본어·중국어 가격표의 숫자와 통화 표기를
   얼마나 읽는지, 그리고 CJK 언어팩을 붙이면 무엇이 달라지는지 같은 사진으로 비교한다.

   결과: downloads/snap-rate-cjk-*.png (앱 화면), 표준출력 JSON
"""
import functools
import http.server
import base64
import json
import os
import socketserver
import sys
import threading
import time

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = "/workspace/work/ajak-studio/snap-rate"
OUT = "/workspace/downloads"
TMP = "/workspace/tmp/cjk-tags"
os.makedirs(TMP, exist_ok=True)
PORT = 8931


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/"


def font(size, cjk=True):
    paths = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
             "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
             "/workspace/.fonts/NotoSansKR-Regular.ttf",
             "/workspace/.fonts/Roboto-Regular.ttf"]
    for p in paths:
        try:
            return ImageFont.truetype(p, size)
        except Exception:
            continue
    return ImageFont.load_default()


CASES = [
    ("ja-super", "牛乳", "1,280円", 1280.0, "JPY"),
    ("ja-taxin", "税込", "¥980", 980.0, "JPY"),
    ("zh-cny", "矿泉水", "12.50元", 12.5, "CNY"),
    ("zh-yen", "拉面", "¥38", 38.0, "CNY"),
    ("ko-won", "김치찌개", "12,000원", 12000.0, "KRW"),
]

paths = {}
for key, head, price, val, cur in CASES:
    img = Image.new("RGB", (1000, 620), (252, 250, 245))
    d = ImageDraw.Draw(img)
    d.text((70, 70), head, font=font(48), fill=(120, 112, 98))
    d.text((70, 230), price, font=font(120), fill=(25, 22, 18))
    p = os.path.join(TMP, key + ".jpg")
    img.save(p, quality=92)
    paths[key] = p


results = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "index.html", wait_until="load")
    page.wait_for_timeout(800)

    # 앱의 eng 엔진 그대로: 사진을 파일 입력에 넣고 결과를 읽는다
    for key, head, price, val, cur in CASES:
        page.click("#localBtn")
        page.wait_for_selector("#curSheet:not([hidden])")
        chip = page.locator(f'#curSheet .pop-chip:has-text("{cur}")')
        if chip.count():
            chip.first.click()
        else:
            page.fill("#curSearch", cur)
            page.wait_for_timeout(200)
            row = page.locator("#curList .cur-item").first
            if row.count():
                row.click()
            else:
                page.click("#curClose")
        page.wait_for_timeout(300)
        page.set_input_files("#libInput", paths[key])
        page.wait_for_selector("#scanSheet:not([hidden])")
        try:
            page.wait_for_function(
                "() => { const l = document.getElementById('shotLoading'); return l && l.hidden; }",
                timeout=45000)
        except Exception:
            pass
        dbg = page.evaluate("() => window.__srDebug()")
        results[key] = {"expect": {"value": val, "currency": cur, "text": price},
                        "app": {"pick": dbg["pick"], "cands": [c["value"] for c in dbg["cands"]][:4],
                                "hint": (dbg["hint"] or {}).get("sym"), "text": (dbg["text"] or "")[:120]}}
        page.screenshot(path=f"{OUT}/snap-rate-cjk-{key}.png")
        page.click("#scanClose")
        page.wait_for_timeout(200)

    # 같은 사진을 jpn / chi_sim 언어팩으로 읽어 보면 무엇이 달라지는지(비교용, 배포에는 안 씀)
    page.add_script_tag(url="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js")
    page.wait_for_function("() => !!window.Tesseract", timeout=30000)
    for key, langs in (("ja-super", "jpn"), ("zh-cny", "chi_sim")):
        try:
            r = page.evaluate(
                """async (args) => {
                  const T = window.Tesseract; const t0 = performance.now();
                  const w = await T.createWorker(args.langs, 1, {
                    workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
                    corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0',
                    langPath: 'https://tessdata.projectnaptha.com/4.0.0'
                  });
                  await w.setParameters({ tessedit_pageseg_mode: '11', user_defined_dpi: '300' });
                  const out = await w.recognize(args.file);
                  await w.terminate();
                  return { ms: Math.round(performance.now() - t0), text: (out.data.text || '').replace(/\\s+/g, ' ').trim() };
                }""",
                {"file": "data:image/jpeg;base64," + base64.b64encode(open(paths[key], "rb").read()).decode(), "langs": langs})
            results[key][f"{langs}_engine"] = r
        except Exception as e:
            results[key][f"{langs}_engine"] = {"error": str(e)[:200]}

    results["consoleErrors"] = errs
    b.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
