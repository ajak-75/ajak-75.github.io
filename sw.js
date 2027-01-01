/* Ajak Studio — sw.js
   셸(HTML·CSS·JS·아이콘)을 캐시해 두고, 문서는 네트워크 우선(실패 시 캐시)으로 연다.
   v79: /komi-match/ 하위 .html/.css/.js 도 네트워크 우선(실패 시 캐시) — 새 버전(예: ?v=12)이
        첫 새로고침에 바로 반영되도록. 나머지 정적 자산은 기존 stale-while-revalidate 그대로.
   v80: komi-match v13 (?v=13) — 비취·진주 가체 왕비 코미 클로즈업 타일 + .is-rainbow 금빛 숨쉬기 테두리.
   v81: komi-match v14 (?v=14) — 오색 색동한복 + 오색 화관 코미(흑자 옻칠 바탕) 타일.
   v82: komi-match v15 (?v=15) — 타이틀 하단·결과 모달 홍보 링크 바 (Ajak Studio ↗ · MOMO Shop ↗).
   v83: komi.ajakstudio.com → Ajak (2A 검정 A 아이콘) · 잠긴 다이어리 → 단디 (베이지 D 아이콘).
   v84: komi-match v16 (?v=16) — 홍보 링크 MOMO Shop → Ajak (Ajak Studio ↗ · Ajak ↗).
   v85: 루트 / 는 ajakstudio.com 공식 허브로 리다이렉트 — 하위 경로(/komi-pop/·/komi-match/ 등)는 그대로.
   v86: komi-pop v41 (?v=41 · styles v21) — 타이틀 하단 홍보 링크 바 (Ajak Studio ↗ · Ajak ↗), 캔버스 푸터 문구 제거.
   v87: komi-match v17 (?v=17) · komi-pop v42 (?v=42 · styles v22) — 승인된 0.5초 첫 화면 개편(한 줄 행동+그림+시작 버튼 하나).
   번역 API 같은 외부 요청은 건드리지 않는다. */
const VER = 'ajak-studio-v87';
const SHELL = [
  './',
  './index.html',
  './styles.css', './fonts/cormorant-garamond-700.woff2',
  './app.js',
  './apps.js',
  './i18n.js',
  './manifest.webmanifest',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './apps/dandi.png?v=dandi2',
  './apps/dandi-512.png?v=dandi2',
  './apps/ajak-main.png?v=ajak2',
  './apps/ajak-main-512.png?v=ajak2',
  './apps/komi-pop.png?v=6',
  './apps/komi-pop-512.png?v=6',
  './apps/k-sajoo.png?v=4',
  './apps/k-sajoo-512.png?v=4',
  './apps/abi.png?v=4',
  './apps/abi-512.png?v=4',
  './apps/bubble-merge.png?v=3',
  './apps/bubble-merge-512.png?v=3',
  './apps/momo-run.png?v=2',
  './apps/momo-run-512.png?v=2',
  './apps/snap-rate.png?v=2',
  './apps/snap-rate-512.png?v=2',
  './apps/kiddo-gallery.png?v=3',
  './apps/kiddo-gallery-512.png?v=3',
  './apps/komi-match.png?v=1',
  './apps/komi-match-512.png?v=1'
];

/* v79: KOMI & MOMO MATCH 하위의 문서·스타일·스크립트 = 네트워크 우선 대상 */
const KOMI_NETWORK_FIRST = /^\/komi-match\/.+\.(?:html|css|js)$/i;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VER)
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VER).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   /* 번역 API 등 외부 요청은 그대로 통과 */

  const isKomi = url.pathname.indexOf('/komi-match/') === 0;

  if (req.mode === 'navigate') {
    e.respondWith(
      /* v79: komi-match 문서는 HTTP 캐시(max-age)까지 건너뛰고 재검증(no-cache)해서 새 버전 HTML 을 바로 받는다 */
      fetch(req, isKomi ? { cache: 'no-cache' } : undefined)
        .then((res) => {
          const copy = res.clone();
          caches.open(VER).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) =>
            hit ||
            (isKomi ? caches.match('./komi-match/') : null) ||
            caches.match('./index.html')
          )
        )
    );
    return;
  }

  /* v79: /komi-match/ 하위 .html/.css/.js — 네트워크 우선(HTTP 캐시 재검증 no-cache), 실패(오프라인) 시에만 캐시 폴백.
     성공 응답은 VER 캐시에 저장해 오프라인에서도 계속 열린다. */
  if (KOMI_NETWORK_FIRST.test(url.pathname)) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VER).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true }))
        )
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) {
        fetch(req).then((res) => {
          if (res && res.ok) caches.open(VER).then((c) => c.put(req, res)).catch(() => {});
        }).catch(() => {});
        return hit;
      }
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VER).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
