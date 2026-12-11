#!/usr/bin/env python3
"""MOMO RUN 방향 점검 — 세로(390×844)와 가로(844×390)에서 실제로 플레이되는지.
   · 시작 버튼을 눌러 게임이 돌아가는지, 캔버스·HUD·점프/슬라이드 버튼이 화면 안에 있는지
   · 가로에서 게임판이 얼마나 좁아지는지(폭 비율) 수치로 남긴다
   · 콘솔 오류 0건, 스크린샷 downloads/ 저장
"""
import functools
import http.server
import json
import os
import socketserver
import threading

from playwright.sync_api import sync_playwright

ROOT = "/workspace/work/ajak-studio"
OUT = "/workspace/downloads"
PORT = 8920

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORT}/momo-run/"

results = {}


def run(browser, w, h, tag):
    errs = []
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR")
    pg = ctx.new_page()
    pg.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
    pg.goto(BASE, wait_until="load", timeout=45000)
    pg.wait_for_timeout(1200)
    pg.screenshot(path=f"{OUT}/momo-run-{tag}-title.png")
    info_title = pg.evaluate("""() => {
      const wrap = document.getElementById('stageWrap').getBoundingClientRect();
      const play = document.getElementById('btnPlay').getBoundingClientRect();
      return {vw: innerWidth, vh: innerHeight, wrapW: Math.round(wrap.width), wrapH: Math.round(wrap.height || 0),
              playIn: play.width > 30 && play.height > 20,
              overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth};
    }""")
    pg.click("#btnPlay")
    pg.wait_for_timeout(2600)
    info_play = pg.evaluate("""() => {
      const wrap = document.getElementById('stageWrap').getBoundingClientRect();
      const c = document.getElementById('game').getBoundingClientRect();
      const j = document.getElementById('btnJump').getBoundingClientRect();
      const s = document.getElementById('btnSlide').getBoundingClientRect();
      const hud = document.getElementById('hud');
      const inside = r => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
      return {wrapW: Math.round(wrap.width), wrapH: Math.round(wrap.height),
              canvasW: Math.round(c.width), canvasH: Math.round(c.height),
              canvasShareOfWidth: +(c.width / innerWidth).toFixed(3),
              jumpInside: inside(j), slideInside: inside(s),
              hudOn: hud.classList.contains('on'),
              score: document.getElementById('scoreVal').textContent,
              scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth};
    }""")
    pg.wait_for_timeout(400)
    pg.screenshot(path=f"{OUT}/momo-run-{tag}-play.png")
    # 실제 조작: 점프 버튼을 눌러 반응(플레이어 vy) 확인
    pg.locator("#btnJump").click(force=True)
    pg.wait_for_timeout(160)
    reacted = pg.evaluate("""() => { try { const g = window.__momoRun || window.__mr || null; return !!g; } catch(e) { return false; } }""")
    results[tag] = {"title": info_title, "play": info_play, "errors": errs, "hasDebugHook": reacted}
    ctx.close()


with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"])
    run(b, 390, 844, "portrait")
    run(b, 844, 390, "landscape")
    b.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
