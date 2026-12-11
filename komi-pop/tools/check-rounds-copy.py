#!/usr/bin/env python3
"""KOMI & MOMO POP — 20라운드 이동 횟수제 문구·플레이 검증 (390×844)

  · 원본 HTML(크롤러가 보는 정적 문구)에 20라운드가 드러나는지
  · 무한 60초 카드 문구가 바뀐 문구로 뜨는지(i18n 이 되돌리지 않는지), 영어로 바꿔도 같은지
  · 스테이지 시작 → ROUND 1 / 20, 이동 25회, 목표 40개
  · 실제 포인터로 3개 연결 → 점수·이동 횟수 변화
  · 콘솔 오류 0건
"""
import functools
import http.server
import json
import os
import socketserver
import threading
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = "/workspace/work/ajak-studio"
OUT = "/workspace/downloads"
fail, log = [], []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/komi-pop/"

# 1) 정적 HTML — JS 가 돌기 전 문구
raw = urllib.request.urlopen(BASE + "index.html").read().decode("utf-8")
checks = {
    "static startDesc mentions 20 rounds": "1~20라운드" in raw and "startDesc" in raw,
    "static startDesc mentions move limit": "이동 횟수" in raw,
    "static overDesc neutral": "이번 판에 모은 점수예요" in raw,
    "static no 60초 puzzle claim": "60초 퍼즐이에요" not in raw,
    "meta description mentions 20 rounds": "20라운드" in raw,
}
for k, v in checks.items():
    if not v:
        fail.append(k)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    pg = ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
    pg.goto(BASE + "index.html?qa=1", wait_until="load")
    pg.wait_for_function("() => window.__KOMI_QA && window.__KOMI_QA.step !== ''", timeout=30000)
    pg.wait_for_timeout(1200)

    # 무한 모드 카드 문구 (i18n 이 덮어쓴 뒤)
    pg.click('#modeTabs .mode-tab[data-mode="sandbox"]')
    pg.wait_for_timeout(400)
    ko_desc = pg.locator("#sandboxCard .panel-desc").inner_text().strip()
    log.append({"sandboxDescKo": ko_desc})
    if "20라운드" not in ko_desc:
        fail.append("ko: 무한 카드 설명에 20라운드가 없다")
    pg.screenshot(path=f"{OUT}/komi-pop-intro-ko.png")

    # 언어를 영어로
    pg.click("#langBtn")
    pg.wait_for_selector('#langMenu .lang-opt[data-lang="en"]', state="visible")
    pg.click('#langMenu .lang-opt[data-lang="en"]')
    pg.wait_for_timeout(500)
    en_desc = pg.locator("#sandboxCard .panel-desc").inner_text().strip()
    meta = pg.get_attribute('meta[name="description"]', "content")
    log.append({"sandboxDescEn": en_desc, "metaEn": meta[:120]})
    if "20" not in en_desc or "move limit" not in en_desc:
        fail.append("en: 무한 카드 설명이 20라운드/이동 횟수제를 말하지 않는다")
    if "20" not in meta:
        fail.append("en: meta description 이 20라운드를 말하지 않는다")
    pg.click("#langBtn")
    pg.wait_for_selector('#langMenu .lang-opt[data-lang="ko"]', state="visible")
    pg.click('#langMenu .lang-opt[data-lang="ko"]')
    pg.wait_for_timeout(400)

    # 스테이지 시작
    pg.click('#modeTabs .mode-tab[data-mode="stage"]')
    pg.wait_for_timeout(250)
    info0 = pg.evaluate("() => window.__KOMI_QA.info()")
    limit_line = pg.locator("#limitLine").inner_text().strip()
    stage_no = pg.locator("#introStageNum").inner_text().strip()
    stage_total = pg.locator("#introStageTotal").inner_text().strip()
    log.append({"intro": {"stage": stage_no, "total": stage_total, "limitLine": limit_line,
                          "movesMode": info0["movesMode"], "moveLimit": info0["moveLimit"],
                          "goals": info0["goals"], "totalRounds": info0["totalRounds"]}})
    if stage_no != "1" or "20" not in stage_total:
        fail.append("intro: 1 / 20 라운드 표시가 아니다")
    if not info0["movesMode"] or info0["moveLimit"] != 25:
        fail.append("intro: 이동 횟수제(25수)가 아니다")

    pg.click("#startBtn")
    pg.wait_for_timeout(900)
    info1 = pg.evaluate("() => window.__KOMI_QA.info()")
    pg.screenshot(path=f"{OUT}/komi-pop-play-ko.png")

    # 실제 포인터로 3개 연결
    box = pg.locator("#game").bounding_box()
    path = pg.evaluate("() => window.__KOMI_QA.pathOf(3)")
    moved = None
    if path:
        pts = [(box["x"] + x, box["y"] + y) for x, y in path]
        pg.mouse.move(*pts[0])
        pg.mouse.down()
        for pt in pts[1:]:
            pg.mouse.move(pt[0], pt[1], steps=6)
        pg.mouse.up()
        pg.wait_for_timeout(700)
        info2 = pg.evaluate("() => window.__KOMI_QA.info()")
        moved = {"before": {"score": info1["score"], "movesLeft": info1["movesLeft"]},
                 "after": {"score": info2["score"], "movesLeft": info2["movesLeft"], "popped": info2["popped"]}}
        if not (info2["score"] > info1["score"] and info2["movesLeft"] < info1["movesLeft"]):
            fail.append("play: 실제 드래그로 점수·이동 횟수가 변하지 않았다")
    else:
        fail.append("play: pathOf(3) 경로를 못 찾음")
    log.append({"play": {"state": info1["state"], "moves": info1["movesLeft"], "drag": moved}})
    pg.screenshot(path=f"{OUT}/komi-pop-after-move-ko.png")

    # 무한 모드 종료 화면 문구
    pg.evaluate("() => { const q = window.__KOMI_QA; q.moves(1); }")
    pg.wait_for_timeout(200)
    over_desc = pg.locator("#overPanel .panel-desc").inner_text().strip()
    log.append({"overDesc": over_desc})
    if "60초 동안" in over_desc:
        fail.append("over: 종료 화면이 아직 '60초 동안'이라고 한다")

    log.append({"consoleErrors": errs})
    if errs:
        fail.append("콘솔 오류 %d건" % len(errs))
    b.close()

print(json.dumps(log, ensure_ascii=False, indent=1))
print("RESULT:", "PASS" if not fail else "FAIL " + " | ".join(fail))
