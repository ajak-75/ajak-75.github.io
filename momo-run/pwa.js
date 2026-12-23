/* PWA — 홈 화면 설치와 오프라인 셸.
   이 파일은 등록만 담당합니다. 캐시 규칙은 sw.js 에 있습니다.
   서비스 워커는 https(또는 localhost)에서만 동작하고, 등록에 실패해도 앱은 그대로 씁니다. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var https = location.protocol === 'https:';
  var local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!https && !local) return;
  /* 새 서비스 워커가 켜지면(예전 캐시 정리 후) 한 번만 새로 읽어, 예전 캐시에 남은 그림이 섞이지 않게 한다 */
  var hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) return;
    hadController = false;
    location.reload();
  });
  window.addEventListener('load', function () {
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then(function (reg) { try { reg.update(); } catch (e) {} })
      .catch(function () { /* 오프라인 캐시는 없어도 앱은 그대로 동작합니다 */ });
  });
})();
