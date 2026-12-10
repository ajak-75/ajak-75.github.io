#!/usr/bin/env python3
"""K-Sajoo 프리뷰 캡처 — 390×844 모바일 뷰, 콘솔 오류 0건 확인.

    python3 tools/shoot_preview.py [port]

로컬 http 서버(기본 8811)가 떠 있어야 한다.
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT.parents[2] / "downloads"
PORT = sys.argv[1] if len(sys.argv) > 1 else "8811"
BASE = f"http://127.0.0.1:{PORT}/"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    messages = []
    errors = []

    with sync_playwright() as p:
        def launch(name):
            if name == "chromium":
                return p.chromium.launch(args=["--force-color-profile=srgb", "--font-render-hinting=none"])
            return p.firefox.launch()

        browser = None
        for name in [os.environ.get("KSAJOO_BROWSER", "chromium"), "firefox"]:
            try:
                browser = launch(name)
                print("browser:", name)
                break
            except Exception as exc:  # noqa: BLE001
                print("browser launch failed:", name, str(exc).splitlines()[0][:160])
        if browser is None:
            raise SystemExit("no browser available")
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  locale="ko-KR", timezone_id="Asia/Seoul")
        page = ctx.new_page()
        page.on("console", lambda m: (messages.append((m.type, m.text)),
                                      errors.append(m.text) if m.type == "error" else None))
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))

        def shot(name, full=False):
            # 고정 배경 레이어가 다시 그려질 시간을 준다 (headless 캡처에서 빈 띠가 남지 않도록)
            page.mouse.wheel(0, 1)
            page.wait_for_timeout(450)
            page.mouse.wheel(0, -1)
            page.wait_for_timeout(350)
            page.screenshot(path=str(OUT / name), full_page=full)
            print("saved", OUT / name)

        # 0) 같은 단위 테스트를 Chromium 에서도 돌린다
        page.goto(BASE + "test/run.html", wait_until="networkidle")
        page.wait_for_timeout(400)
        res = page.evaluate("() => window.__RESULTS__ ? {passed: window.__RESULTS__.passed, total: window.__RESULTS__.total} : null")
        print("chromium tests:", json.dumps(res))
        if not res or res["passed"] != res["total"]:
            errors.append("chromium unit tests failed: " + json.dumps(res))

        # 1) 입력 화면 (히어로 + 폼)
        page.goto(BASE + "index.html", wait_until="networkidle")
        page.wait_for_timeout(600)
        shot("k-sajoo-v2-home.png")

        # 1-1) 출생 국가 셀렉트 — 라벨 '출생 국가'와 기본값 '대한민국'이 그대로 보이는지
        page.evaluate("document.getElementById('formPanel').scrollIntoView({block:'start'})")
        page.wait_for_timeout(400)
        print("birth country label:", page.inner_text("label[for=place]"))
        print("birth country value:", page.eval_on_selector("#place", "el => el.options[el.selectedIndex].textContent"))
        print("country options:", page.eval_on_selector("#place", "el => el.options.length"))
        shot("k-sajoo-v2-country.png")

        # 2) 명식 결과 (양력 1990-05-20 14:30 대한민국)
        page.fill("#birthDate", "1990-05-20")
        page.fill("#birthTime", "14:30")
        page.select_option("#place", "kr")
        page.evaluate("document.getElementById('gender').value='male'")
        page.click("#formPanel button[type=submit]")
        page.wait_for_timeout(900)
        page.evaluate("document.getElementById('result').scrollIntoView({block:'start'})")
        page.wait_for_timeout(400)
        shot("k-sajoo-v2-result.png")
        page.evaluate("document.getElementById('readingBlock').scrollIntoView({block:'start'})")
        page.wait_for_timeout(300)
        shot("k-sajoo-v2-reading.png")
        shot("k-sajoo-v2-full.png", full=True)

        # 3) 음력 입력 화면 (1988년 윤달 안내가 보이도록)
        page.evaluate("window.scrollTo(0,0)")
        page.click("input[name=calendarType][value=lunar]")
        page.wait_for_timeout(250)
        page.select_option("#lunarYear", "2023")
        page.wait_for_timeout(200)
        page.select_option("#lunarMonth", "2")
        page.select_option("#lunarDay", "15")
        page.evaluate("document.getElementById('formPanel').scrollIntoView({block:'start'})")
        page.wait_for_timeout(300)
        shot("k-sajoo-v2-lunar.png")

        # 음력으로 명식 보기 → 안내 문구 확인
        page.click("#formPanel button[type=submit]")
        page.wait_for_timeout(800)
        lunar_note = page.inner_text("#resultLunar")
        print("lunar note:", lunar_note)

        # 4) K-스타 궁합 — 양력 명식으로 되돌린 뒤, 스타 이름·생년월일을 직접 넣어 본다
        page.evaluate("window.scrollTo(0,0)")
        page.click("input[name=calendarType][value=solar]")
        page.fill("#birthDate", "1990-05-20")
        page.fill("#birthTime", "14:30")
        page.click("#formPanel button[type=submit]")
        page.wait_for_timeout(800)

        # 4-1) 비어 있는 폼 — placeholder·기본값(시간 모름) 확인
        page.evaluate("document.getElementById('chemiBlock').scrollIntoView({block:'start'})")
        page.wait_for_timeout(400)
        shot("k-sajoo-v2-kstar-form.png")
        print("name placeholder:", page.get_attribute("#partnerName", "placeholder"))
        print("time unknown default:", page.is_checked("#partnerUnknown"),
              "| time disabled:", page.is_disabled("#partnerTime"))

        # 4-2) 자유 입력 — 이름 + 생년월일
        page.fill("#partnerName", "아이유")
        page.fill("#partnerDate", "1993-05-16")
        page.click("#chemiForm button[type=submit]")
        page.wait_for_timeout(700)
        page.evaluate("document.getElementById('chemiBlock').scrollIntoView({block:'start'})")
        page.wait_for_timeout(400)
        shot("k-sajoo-v2-kstar-custom.png")
        score = page.inner_text("#chemiScoreNum")
        band = page.inner_text("#chemiBand")
        print("chemi:", page.inner_text("#chemiName"), "|", page.inner_text("#chemiSub"), "|", score, band[:40])

        # 4-3) 상대 생일을 음력으로도 넣어 본다
        page.click("input[name=partnerCalendar][value=lunar]")
        page.wait_for_timeout(300)
        page.select_option("#partnerLunarYear", "1993")
        page.wait_for_timeout(250)
        page.select_option("#partnerLunarMonth", "3")
        page.wait_for_timeout(250)
        print("partner leap hint:", page.inner_text("#partnerLeapHint"))
        page.click("input[name=partnerCalendar][value=lunarLeap]")
        page.wait_for_timeout(250)
        page.click("#chemiForm button[type=submit]")
        page.wait_for_timeout(600)
        print("lunar chemistry:", page.inner_text("#chemiSub"), "|", page.inner_text("#chemiScoreNum"))
        page.evaluate("document.getElementById('chemiResult').scrollIntoView({block:'start'})")
        page.wait_for_timeout(350)
        shot("k-sajoo-v2-kstar-lunar.png")
        page.click("input[name=partnerCalendar][value=solar]")
        page.wait_for_timeout(250)

        # 4-4) PNG 카드가 실제로 만들어지는지 (다운로드 이벤트로 확인)
        try:
            with page.expect_download(timeout=8000) as dl:
                page.click("#chemiSave")
            card = dl.value.suggested_filename
            dl.value.save_as(str(OUT / "k-sajoo-v2-kstar-card.png"))
        except Exception as exc:  # noqa: BLE001
            card = "download failed: " + str(exc)
            errors.append(card)
        print("chemi card file:", card)

        # 4-5) 명식 결과 카드도 같은 꼬리 규칙으로 나오는지
        try:
            with page.expect_download(timeout=8000) as dl2:
                page.click("#downloadBtn")
            dl2.value.save_as(str(OUT / "k-sajoo-v2-card.png"))
            print("sajoo card file:", dl2.value.suggested_filename)
        except Exception as exc:  # noqa: BLE001
            errors.append("sajoo card: " + str(exc))
            print("sajoo card failed:", str(exc)[:120])

        # 5) PNG 카드 실제 생성 검증 (다운로드 없이 캔버스 결과만 확인)
        card = page.evaluate("""() => {
          const btnErr = window.__CARD_ERR || null;
          return { sajooErr: btnErr, chemiErr: window.__CHEMI_CARD_ERR || null };
        }""")
        print("card errors:", json.dumps(card, ensure_ascii=False))

        # 6) 영어·일본어 화면도 한 장씩 (번역 확인)
        page.select_option("#langSelect", "en")
        page.wait_for_timeout(500)
        page.evaluate("document.getElementById('readingBlock').scrollIntoView({block:'start'})")
        page.wait_for_timeout(300)
        shot("k-sajoo-v2-en.png")

        ctx.close()
        browser.close()

    print("\nconsole messages:", len(messages))
    for kind, text in messages:
        print(" ", kind, text[:140])
    print("console errors:", len(errors))
    for e in errors:
        print("  ERR", e)
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
