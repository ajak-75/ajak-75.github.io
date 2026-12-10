#!/usr/bin/env python3
"""음력 표 전수 검증 — KASI 기준 라이브러리(korean_lunar_calendar)와 1900~2050 전 날짜 대조.

    python3 tools/verify_lunar.py <경로/korean_lunar_calendar>

배포용이 아니라 개발 검증용. engine.js 의 LUNAR_DATA 와 변환 함수가
KASI 음력 표와 하루도 어긋나지 않는지 확인한다.
"""
import json
import sys
import datetime
from pathlib import Path

import quickjs

HERE = Path(__file__).resolve().parent
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else "korean_lunar_calendar")
from korean_lunar_calendar import KoreanLunarCalendar  # noqa: E402


def main():
    ctx = quickjs.Context()
    ctx.eval(r"""
    globalThis.Intl = { DateTimeFormat: function (l, o) { this.tz = (o && o.timeZone) || 'UTC'; } };
    globalThis.Intl.DateTimeFormat.prototype.formatToParts = function (d) {
      var ms = d.getTime();
      var t = Math.floor(ms / 1000); var s = ((t % 86400) + 86400) % 86400;
      var day = Math.floor((t - s) / 86400);
      var dt = new Date(day * 86400000);
      return [
        { type: 'year', value: String(dt.getUTCFullYear()).padStart(4, '0') },
        { type: 'month', value: String(dt.getUTCMonth() + 1).padStart(2, '0') },
        { type: 'day', value: String(dt.getUTCDate()).padStart(2, '0') },
        { type: 'hour', value: '12' }, { type: 'minute', value: '00' }, { type: 'second', value: '00' }
      ];
    };
    """)
    ctx.eval((HERE.parent / "engine.js").read_text(encoding="utf-8"))

    bad = []
    n = 0
    # 1) 음력 → 양력 전 날짜
    for y in range(1900, 2051):
        leap_month = ctx.eval(f"KSajoo.lunarLeapMonth({y})")
        months = [(m, False) for m in range(1, 13)]
        if leap_month:
            months.insert(leap_month, (leap_month, True))
        for m, is_leap in months:
            length = ctx.eval(f"KSajoo.lunarMonthLength({y},{m},{'true' if is_leap else 'false'})")
            for d in range(1, length + 1):
                got = json.loads(ctx.eval(f"JSON.stringify(KSajoo.lunarToSolar({y},{m},{d},{'true' if is_leap else 'false'}))"))
                cal = KoreanLunarCalendar()
                cal.setLunarDate(y, m, d, is_leap)
                iso = cal.SolarIsoFormat()
                exp = (int(iso[:4]), int(iso[5:7]), int(iso[8:10]))
                if exp == (2026, 12, 10):      # 라이브러리 범위(2050-11-18) 밖 — 대조 제외
                    continue
                n += 1
                if not got.get("ok") or (got["year"], got["month"], got["day"]) != exp:
                    bad.append(("L2S", y, m, d, is_leap, got, exp))

    # 2) 양력 → 음력 매일
    day = datetime.date(1900, 1, 31)
    end = datetime.date(2050, 12, 31)
    while day <= end:
        got = json.loads(ctx.eval(
            f"JSON.stringify(KSajoo.solarToLunar({day.year},{day.month},{day.day}))"))
        cal = KoreanLunarCalendar()
        cal.setSolarDate(day.year, day.month, day.day)
        exp = (cal.lunarYear, cal.lunarMonth, cal.lunarDay, bool(cal.isIntercalation))
        n += 1
        if not got or (got["year"], got["month"], got["day"], got["leap"]) != exp:
            bad.append(("S2L", day.isoformat(), got, exp))
        day += datetime.timedelta(days=1)

    print(f"checked {n} conversions, mismatches {len(bad)}")
    for row in bad[:25]:
        print(" ", row)
    return 0 if not bad else 1


if __name__ == "__main__":
    sys.exit(main())
