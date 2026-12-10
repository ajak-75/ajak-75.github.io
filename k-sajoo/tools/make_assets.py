#!/usr/bin/env python3
"""K-Sajoo 자산 생성 — 수공예 클레이 일월오봉도 원화 한 장에서
배경(bg-ilwol.jpg), 앱 아이콘 5종, OG 미리보기(1200×630)를 만든다.

사용:
    python3 tools/make_assets.py <원본.jpg>

원본은 흰 여백 + 둥근 사각 테두리를 가진 촬영본이다. 테두리 안쪽만 남기고
모서리는 같은 클레이 남색으로 이어 붙여, 배경으로 깔아도 액자 선이 보이지 않게 한다.
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
import numpy as np
import cv2
import random
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent
SERIF = "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf"
SANS = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"

# 촬영본에서 그림(둥근 사각형)의 바깥 경계 — make_assets.py 실행 시 자동 검출
def find_bounds(a):
    lum = a.mean(axis=2)
    m = lum < 200
    ys, xs = np.where(m)
    return xs.min(), xs.max() + 1, ys.min(), ys.max() + 1


def inside_mask(crop, shrink=18):
    """둥근 사각형 안쪽만 True. 행·열별 그림자 구간의 교집합으로 모서리를 따라간다."""
    H, W = crop.shape[:2]
    dark = crop.mean(axis=2) < 180
    row_ok = np.zeros((H, W), bool)
    col_ok = np.zeros((H, W), bool)
    for y in range(H):
        idx = np.where(dark[y])[0]
        if len(idx):
            row_ok[y, idx.min():idx.max() + 1] = True
    for x in range(W):
        idx = np.where(dark[:, x])[0]
        if len(idx):
            col_ok[idx.min():idx.max() + 1, x] = True
    inside = row_ok & col_ok
    k = shrink * 2 + 1
    inside = cv2.erode(inside.astype(np.uint8), np.ones((k, k), np.uint8), 1).astype(bool)
    return inside


def fill_corners(crop, inside, seed=3):
    """바깥(모서리 삼각형)은 그림의 남색 클레이 질감을 이어 붙여 메운다."""
    H, W = crop.shape[:2]
    patch = crop[10:90, 330:470].copy()
    ph, pw = patch.shape[:2]
    rng = np.random.default_rng(seed)
    fill = np.zeros_like(crop)
    for oy in range(0, H, ph):
        for ox in range(0, W, pw):
            sy, sx = int(rng.integers(0, ph)), int(rng.integers(0, pw))
            tile = np.roll(np.roll(patch, -sy, axis=0), -sx, axis=1)
            h, w = min(ph, H - oy), min(pw, W - ox)
            fill[oy:oy + h, ox:ox + w] = tile[:h, :w]
    fill = cv2.GaussianBlur(fill, (9, 9), 0)
    m = cv2.GaussianBlur(inside.astype(np.float32), (7, 7), 0)[..., None]
    return (crop * m + fill * (1 - m)).clip(0, 255).astype(np.uint8)


def main(src_path):
    a = np.array(Image.open(src_path).convert("RGB"))
    x0, x1, y0, y1 = find_bounds(a)
    crop = a[y0:y1, x0:x1].copy()
    art = fill_corners(crop, inside_mask(crop))
    art_img = Image.fromarray(art)

    # 배경 — 세로로 아주 살짝 긴 원본을 정사각으로 맞추고 1400px로
    H, W = art.shape[:2]
    side = min(W, H)
    art_img = ImageOps.fit(art_img, (side, side), method=Image.LANCZOS, centering=(0.5, 0.5))
    bg = art_img.resize((1400, 1400), Image.LANCZOS)
    bg.save(OUT / "bg-ilwol.jpg", quality=88, optimize=True, progressive=True)

    # 아이콘 — 정사각 원화를 그대로
    def icon(size):
        return art_img.resize((size, size), Image.LANCZOS)

    icon(512).save(OUT / "icon-512.png", optimize=True)
    icon(192).save(OUT / "icon-192.png", optimize=True)
    icon(180).save(OUT / "apple-touch-icon.png", optimize=True)
    icon(32).save(OUT / "icon-32.png", optimize=True)

    # maskable — 안전 영역(중앙 80%) 안에 그림이 들어오도록 남색 바탕에 78%로
    navy = tuple(int(v) for v in np.array(art)[12:40, 360:430].reshape(-1, 3).mean(axis=0))
    m512 = Image.new("RGB", (512, 512), navy)
    inner = art_img.resize((400, 400), Image.LANCZOS)
    m512.paste(inner, (56, 56))
    m512.save(OUT / "icon-maskable-512.png", optimize=True)

    # OG 1200×630 — 왼쪽에 원화, 오른쪽에 이름과 한 줄 소개
    W2, H2 = 1200, 630
    og = Image.new("RGB", (W2, H2), navy)
    # 배경에 원화를 크게 흐리게 한 겹
    haze = ImageOps.fit(art_img, (H2, H2), method=Image.LANCZOS).filter(ImageFilter.GaussianBlur(22))
    og.paste(Image.blend(Image.new("RGB", (H2, H2), navy), haze, 0.55), (0, 0))
    og.paste(Image.blend(Image.new("RGB", (H2, H2), navy), haze, 0.55), (W2 - H2, 0))
    card = art_img.resize((470, 470), Image.LANCZOS)
    shadow = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([72, 86, 72 + 470, 86 + 470], radius=26, fill=(0, 0, 0, 130))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    og = Image.alpha_composite(og.convert("RGBA"), shadow).convert("RGB")
    og.paste(card, (76, 80))

    d = ImageDraw.Draw(og)
    cream = (249, 240, 224)
    gold = (216, 178, 108)
    muted = (198, 190, 176)
    f_title = ImageFont.truetype(SERIF, 96)
    f_sub = ImageFont.truetype(SERIF, 40)
    f_lead = ImageFont.truetype(SANS, 28)
    f_seal = ImageFont.truetype(SERIF, 34)
    x = 600
    d.text((x, 176), "K-Sajoo", font=f_title, fill=cream)
    d.text((x, 296), "글로벌 만세력 · 사주 네 기둥", font=f_sub, fill=gold)
    d.text((x, 366), "24절기와 진태양시로 세우는 명식", font=f_lead, fill=muted)
    d.text((x, 410), "오행의 균형 · 심층 풀이 · K-스타 궁합", font=f_lead, fill=muted)
    # 낙관
    d.rounded_rectangle([x, 480, x + 108, 480 + 108], radius=16, fill=(168, 50, 42))
    d.text((x + 18, 480 + 26), "사주", font=f_seal, fill=cream)
    d.text((x + 130, 528), "ajak-75.github.io/k-sajoo", font=f_lead, fill=muted)
    og.save(OUT / "og-image.jpg", quality=90, optimize=True, progressive=True)

    print("bg", bg.size, "og", og.size, "navy", navy)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else
         "../../../attachments/2026-12-10/1000027291-5fe9b73c342c43938af84e38b28a1847.jpg")
