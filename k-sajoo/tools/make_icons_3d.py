#!/usr/bin/env python3
"""K-Sajoo 아이콘 — 3D 클레이 스쿼클 버튼 원본(점토 부조 일월오봉도)을 그대로 살린다.

원본은 흰 바탕 위에 떠 있는 입체 둥근 사각형(스쿼클) 앱 버튼이다.
이 스크립트는
  1) 흰 바탕 + 바깥 그림자를 '흰색에 합성된 알파'로 되돌려(unmultiply) 투명 PNG로 만들고,
  2) 버튼 몸통(스쿼클)은 원본에서 실루엣을 그대로 떠서 불투명하게 지킨다 —
     둥근 모서리·두께·그림자가 네모로 잘리지 않는다.
     (실루엣은 그림자까지 포함한 알파에서 '거의 새까만 테두리'만 남겨 떠낸 뒤 1px 부풀린 것:
      원본 3D 버튼의 윤곽 그대로다.)
  3) 애플 터치 아이콘·마스커블은 OS가 모서리를 깎으므로 바탕 위 안전 영역에 버튼을 앉힌다.

사용: python3 k-sajoo/tools/make_icons_3d.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent                      # work/ajak-studio
SRC = HERE / "source" / "k-sajoo-clay.jpg"
KS = ROOT / "k-sajoo"
APPS = ROOT / "apps"

HANJI = (239, 227, 205)                        # 안전 영역 바탕 — K-Sajoo 한지색
SIL_BOX = (86, 57, 1163, 1159)                 # 버튼 실루엣 경계(원본 좌표) — 32px 아이콘용


def load():
    img = Image.open(SRC).convert("RGB")
    return img, np.asarray(img).astype(np.float32)


def button_silhouette(alpha):
    """3D 버튼 몸통 실루엣 — 테두리부터 몸통까지 이어진 잉크(알파 0.6 이상)를 떠내고 구멍을 메운다.

    바탕 그림자는 알파 0.6 아래로 떨어지므로 버튼 몸통만 남는다(하단 접촉부 1~2px 포함).
    """
    sil = alpha > 0.6
    sil = ndimage.binary_closing(sil, np.ones((3, 3)))
    sil = ndimage.binary_fill_holes(sil)
    lab, n = ndimage.label(sil)
    if n > 1:                                  # 가장 큰 덩어리 = 버튼
        sizes = ndimage.sum(sil, lab, range(1, n + 1))
        sil = lab == (1 + int(np.argmax(sizes)))
    return sil


def antialias(sil, ss=4):
    """이진 실루엣 → 1px 폭 안티에일리어스 마스크(0~1)."""
    h, w = sil.shape
    big = np.repeat(np.repeat(sil.astype(np.uint8) * 255, ss, axis=0), ss, axis=1)
    m = Image.fromarray(big, "L").filter(ImageFilter.GaussianBlur(ss * 0.45))
    m = m.resize((w, h), Image.LANCZOS)
    return np.asarray(m).astype(np.float32) / 255.0


def fill_color(rgb, known, rounds=10):
    """투명 영역의 RGB를 이웃 색으로 메운다(축소할 때 검은 테두리가 끼지 않게)."""
    w = known.astype(np.float32)
    rgb = np.where(known[..., None], rgb, 0.0)
    for _ in range(rounds):
        bw = ndimage.gaussian_filter(w, 1.4)
        brgb = ndimage.gaussian_filter(rgb, (1.4, 1.4, 0))
        fill = brgb / np.maximum(bw, 1e-4)[..., None]
        rgb = np.where(known[..., None], rgb, fill)
        w = np.maximum(w, np.clip(bw * 2.0, 0, 1))
        known = known | (bw > 0.25)
        if known.all():
            break
    return rgb


def build_rgba():
    img, arr = load()
    h, w = arr.shape[:2]

    # 흰 바탕에 합성된 그림자 → 알파. (합성식 C = a·F + (1-a)·255 의 역산)
    minc = arr.min(axis=2)
    a = np.clip((254.0 - minc) / 254.0, 0.0, 1.0)
    a[a < 0.02] = 0.0                            # JPEG 잔결 제거

    sil = button_silhouette(a)
    mask = antialias(sil)
    alpha = np.maximum(mask, a)

    safe = np.maximum(alpha, 1e-4)[..., None]
    fg = np.clip((arr - 255.0 * (1.0 - safe)) / safe, 0, 255)

    fg = fill_color(fg, alpha >= 0.02)
    rgba = np.dstack([fg, alpha * 255.0]).round().clip(0, 255).astype(np.uint8)
    out = Image.fromarray(rgba, "RGBA")

    ys, xs = np.where(sil)
    print(f"  버튼 실루엣: x {xs.min()}~{xs.max()}  y {ys.min()}~{ys.max()} "
          f"({xs.max()-xs.min()+1}×{ys.max()-ys.min()+1})")
    return out


def content_box(im, thresh=2):
    a = np.asarray(im)[:, :, 3]
    ys, xs = np.where(a > thresh)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def square_canvas(im, pad_ratio=0.018):
    """그림자까지 포함한 내용을 정사각 캔버스 가운데에 앉힌다(그림자가 숨 쉴 여백)."""
    x0, y0, x1, y1 = content_box(im)
    im = im.crop((x0, y0, x1, y1))
    w, h = im.size
    side = int(round(max(w, h) * (1 + pad_ratio * 2)))
    out = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    out.paste(im, ((side - w) // 2, (side - h) // 2), im)
    return out


def on_paper(art, size, art_ratio, bg=HANJI):
    """OS 마스킹용 — 바탕 위 안전 영역에 3D 버튼을 앉힌 불투명 아이콘."""
    base = Image.new("RGBA", (size, size), bg + (255,))
    inner = int(round(size * art_ratio))
    button = art.resize((inner, inner), Image.LANCZOS)
    base.alpha_composite(button, ((size - inner) // 2, (size - inner) // 2))
    return base.convert("RGB")


def main():
    print("K-Sajoo 3D 버튼 아이콘 생성")
    art = build_rgba()
    art.save(HERE / "build-button.png")
    sq = square_canvas(art)
    print("  art", art.size, "->", sq.size)

    # 1) 투명 PNG — 쇼케이스 카드 · PWA 아이콘
    sq.resize((512, 512), Image.LANCZOS).save(APPS / "k-sajoo-512.png", optimize=True)
    sq.resize((192, 192), Image.LANCZOS).save(APPS / "k-sajoo.png", optimize=True)
    sq.resize((512, 512), Image.LANCZOS).save(KS / "icon-512.png", optimize=True)
    sq.resize((192, 192), Image.LANCZOS).save(KS / "icon-192.png", optimize=True)
    # 32px 탭 아이콘은 여백 없이 꽉 채워야 알아보인다(투명 여백은 픽셀 낭비)
    fav = art.crop(SIL_BOX).resize((32, 32), Image.LANCZOS)
    fav.save(KS / "icon-32.png", optimize=True)
    print("  apps/k-sajoo.png(192) · apps/k-sajoo-512.png(512) · icon-192/512 (투명) · icon-32(여백 없이)")

    # 2) OS 마스킹용 — 한지 바탕 + 안전 영역
    #    art 비율은 정사각 캔버스(그림자 여백 포함) 기준 → 버튼 실물은 그 0.875배.
    on_paper(sq, 180, 0.82).save(KS / "apple-touch-icon.png", optimize=True)
    # 마스커블 안전 영역 = 지름 80% 원. 버튼 정사각의 대각(0.707s)이 지름 0.8 안에: s = 0.565 → 0.565/0.875
    on_paper(sq, 512, 0.645).save(KS / "icon-maskable-512.png", optimize=True)
    print("  apple-touch-icon.png(180) · icon-maskable-512.png(512)")


if __name__ == "__main__":
    main()
