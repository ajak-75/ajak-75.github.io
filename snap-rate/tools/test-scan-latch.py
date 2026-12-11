#!/usr/bin/env python3
"""SnapRate 스캔 잠금(래치) 회귀 시험.

  1) 네트워크가 끊겨 OCR 엔진을 못 받은 뒤, 연결이 돌아오면 '다시 찍기'가 실제로 되는가
     (예전 코드는 첫 실패에서 scan.broken 이 켜진 채 굳어 모든 스캔이 실패로 막혔다)
  2) 스캔 도중 창을 닫고 곧바로 다른 사진을 찍으면, 새 사진 결과가 뜨고 로딩 막이 안 남는가
  3) 같은 사진을 연달아 두 번 스캔해도 되는가(파일 입력 초기화·잠금 없음)
  4) 엔진이 응답하지 않을 때 30초 뒤 화면이 풀리는가(타임아웃)
"""
import functools
import http.server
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
TMP = "/workspace/tmp/snap-latch"
os.makedirs(TMP, exist_ok=True)

fail, log = [], []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/"


def font(size):
    for p in ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/workspace/.fonts/Roboto-Regular.ttf"]:
        try:
            return ImageFont.truetype(p, size)
        except Exception:
            pass
    return ImageFont.load_default()


def make_tag(name, title, price, color=(30, 27, 22)):
    img = Image.new("RGB", (1000, 700), (252, 250, 245))
    d = ImageDraw.Draw(img)
    d.text((70, 70), title, font=font(52), fill=(120, 112, 98))
    d.text((70, 260), price, font=font(150), fill=color)
    p = os.path.join(TMP, name)
    img.save(p, quality=92)
    return p


TAG_A = make_tag("a.jpg", "COFFEE", "$4.50")
TAG_B = make_tag("b.jpg", "NOODLES", "$12.80")


def state(pg):
    return pg.evaluate("""() => ({
      msg: document.getElementById('scanMsg').textContent.trim(),
      loadingHidden: document.getElementById('shotLoading').hidden,
      chips: [...document.querySelectorAll('#scanChips .chip')].map(c => c.textContent.trim()),
      pickHidden: document.getElementById('pickBar').hidden,
      sheetOpen: !document.getElementById('scanSheet').hidden
    })""")


def wait_scan(pg, timeout=60000):
    pg.wait_for_function("() => document.getElementById('shotLoading').hidden", timeout=timeout)
    pg.wait_for_timeout(250)


def scan(pg, path):
    pg.set_input_files("#libInput", path)
    pg.wait_for_selector("#scanSheet:not([hidden])")
    wait_scan(pg)


with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "index.html", wait_until="load")
    pg.wait_for_timeout(700)

    # ── 1) 엔진을 못 받는 상황 → 연결 복구 후 재스캔
    pg.route("**://cdn.jsdelivr.net/**", lambda r: r.abort())
    pg.route("**://tessdata.projectnaptha.com/**", lambda r: r.abort())
    scan(pg, TAG_A)
    s1 = state(pg)
    log.append({"case": "offline-fail", **s1})
    if "스캔을 쓸 수 없어요" not in s1["msg"]:
        fail.append("offline: 실패 안내가 안 떴다")
    pg.unroute("**://cdn.jsdelivr.net/**")
    pg.unroute("**://tessdata.projectnaptha.com/**")
    pg.click("#scanClose")
    pg.wait_for_timeout(200)

    t0 = time.time()
    scan(pg, TAG_A)
    s2 = state(pg)
    log.append({"case": "retry-after-online", "seconds": round(time.time() - t0, 1), **s2})
    if not s2["chips"]:
        fail.append("retry: 연결이 돌아왔는데도 스캔이 잠겨 있다(래치)")
    if s2["loadingHidden"] is not True:
        fail.append("retry: 로딩 막이 남아 있다")

    # ── 2) 스캔 도중 닫고 다른 사진
    pg.click("#scanClose")
    pg.wait_for_timeout(150)
    pg.set_input_files("#libInput", TAG_B)
    pg.wait_for_selector("#scanSheet:not([hidden])")
    pg.wait_for_timeout(300)
    pg.click("#scanClose")          # 인식 중에 닫기
    pg.wait_for_timeout(150)
    scan(pg, TAG_A)
    s3 = state(pg)
    log.append({"case": "close-mid-scan-then-new", **s3})
    if not s3["chips"] or not any("4.50" in c for c in s3["chips"]):
        fail.append("close-mid-scan: 새 사진 결과가 안 떴다")

    # ── 3) 같은 사진 연달아
    pg.click("#scanClose")
    pg.wait_for_timeout(150)
    scan(pg, TAG_A)
    s4 = state(pg)
    log.append({"case": "same-photo-twice", **s4})
    if not s4["chips"]:
        fail.append("same-photo: 두 번째 스캔이 잠겼다")

    # ── 4) 워커가 응답하지 않을 때 30초 타임아웃
    #    새 페이지에서 CDN 요청을 붙잡아 두면 엔진 스크립트가 영영 오지 않는다.
    pg.close()
    ctx2 = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                         is_mobile=True, has_touch=True, locale="ko-KR")
    pg2 = ctx2.new_page()
    errs2 = []
    pg2.on("pageerror", lambda e: errs2.append(str(e)))
    pg2.route("**://cdn.jsdelivr.net/**", lambda r: None)
    pg2.goto(BASE + "index.html", wait_until="load")
    pg2.wait_for_timeout(700)
    t1 = time.time()
    pg2.set_input_files("#libInput", TAG_B)
    pg2.wait_for_selector("#scanSheet:not([hidden])")
    try:
        pg2.wait_for_function("() => document.getElementById('shotLoading').hidden", timeout=45000)
        s5 = state(pg2)
        log.append({"case": "hang-timeout", "seconds": round(time.time() - t1, 1), **s5})
        if "스캔을 쓸 수 없어요" not in s5["msg"]:
            fail.append("hang: 타임아웃 뒤 실패 안내가 안 떴다")
        if time.time() - t1 > 40:
            fail.append("hang: 타임아웃이 너무 늦다")
    except Exception as e:
        log.append({"case": "hang-timeout", "error": str(e)[:120]})
        fail.append("hang: 45초 안에 화면이 안 풀렸다")

    log.append({"pageerrors": errs + errs2})
    pg2.screenshot(path=f"{OUT}/snap-rate-scan-latch.png")
    b.close()

print(json.dumps(log, ensure_ascii=False, indent=1))
print("RESULT:", "PASS" if not fail else "FAIL " + " | ".join(fail))
sys.exit(0 if not fail else 1)
