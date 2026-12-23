/* 미우새 공모전 · 최종 수상자 발표 팝업
   홈(index.html)의 </body> 바로 위에 아래 한 줄만 추가하면 동작합니다.
     <script src="/miusae-award/popup.js" defer></script>
   · 기존 페이지의 스타일·스크립트를 건드리지 않도록 모든 클래스는 mwa- 로 시작합니다.
   · 테스트: 주소 뒤에 ?award-popup=1 을 붙이면 '오늘 하루 보지 않기'와 무관하게 다시 보입니다. */
(function () {
  'use strict';

  var CONFIG = {
    live: true,                               // false: ?award-popup=1 로만 보임 / true: 방문자에게 공개
    showUntil: '2026-12-30T23:59:59+09:00',   // 이 시각 이후로는 팝업이 뜨지 않음
    paths: ['/', '/index.html'],              // 팝업을 띄울 페이지
    applyUrl: '/miusae-award/',
    bird: '/miusae-award/assets/bird-sit.webp',
    hideKey: 'mwa-popup-hide-until'
  };

  var force = /[?&]award-popup=1\b/.test(location.search);
  if (!force) {
    if (!CONFIG.live) return;
    if (CONFIG.paths.indexOf(location.pathname) === -1) return;
    if (Date.now() > new Date(CONFIG.showUntil).getTime()) return;
    try {
      var until = Number(localStorage.getItem(CONFIG.hideKey) || 0);
      if (until && Date.now() < until) return;
    } catch (e) { /* 저장소를 못 쓰는 환경에서는 그냥 띄움 */ }
  }
  if (document.getElementById('mwa-popup')) return;

  var CSS = [
    '.mwa-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,10,12,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;transition:opacity .22s ease;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR",-apple-system,BlinkMacSystemFont,system-ui,sans-serif;-webkit-font-smoothing:antialiased}',
    '.mwa-ov.mwa-in{opacity:1}',
    '.mwa-ov *{box-sizing:border-box;margin:0;padding:0;word-break:keep-all}.mwa-card:focus{outline:none}',
    '.mwa-card{position:relative;width:100%;max-width:420px;max-height:calc(100vh - 40px);overflow:auto;background:#fff;border-radius:26px;box-shadow:0 30px 80px rgba(0,0,0,.35);transform:translateY(14px) scale(.98);transition:transform .28s cubic-bezier(.2,.8,.2,1);overscroll-behavior:contain}',
    '.mwa-in .mwa-card{transform:none}',
    '.mwa-top{position:relative;background:#0E0F11;color:#fff;padding:30px 26px 26px;overflow:hidden}',
    '.mwa-top:after{content:"";position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(239,255,58,.28),rgba(239,255,58,0) 70%)}',
    '.mwa-tag{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.14em;color:#EFFF3A;text-transform:uppercase}',
    '.mwa-tag:before{content:"";width:7px;height:7px;border-radius:50%;background:#EFFF3A;box-shadow:0 0 10px #EFFF3A}',
    '.mwa-title{margin-top:12px!important;font-size:27px;line-height:1.22;font-weight:900;letter-spacing:-.045em;color:#fff;position:relative;z-index:1}',
    '.mwa-title em{font-style:normal;color:#EFFF3A}',
    '.mwa-sub{margin-top:10px!important;font-size:13.5px;line-height:1.55;color:rgba(255,255,255,.66);max-width:62%;position:relative;z-index:1}',
    '.mwa-bird{position:absolute;right:10px;bottom:-6px;width:118px;height:auto;z-index:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45));pointer-events:none}',
    '.mwa-body{padding:22px 22px 8px}',
    '.mwa-grand{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#EFFF3A;color:#0E0F11;border-radius:18px;padding:18px 18px}',
    '.mwa-grand-l{display:flex;flex-direction:column;gap:4px}',
    '.mwa-badge{align-self:flex-start;font-size:11px;font-weight:900;letter-spacing:.06em;background:#0E0F11;color:#EFFF3A;border-radius:999px;padding:4px 10px}',
    '.mwa-name{font-size:22px;font-weight:900;letter-spacing:-.04em}',
    '.mwa-prize{font-size:13px;font-weight:800;text-align:right;line-height:1.35}',
    '.mwa-prize b{display:block;font-size:22px;letter-spacing:-.03em}',
    '.mwa-list{list-style:none;margin-top:10px!important;border:1.5px solid #0E0F11;border-radius:18px;overflow:hidden}',
    '.mwa-list li{display:grid;grid-template-columns:62px 1fr auto;align-items:center;gap:10px;padding:15px 16px;font-size:14px;color:#0E0F11}',
    '.mwa-list li+li{border-top:1px dashed #cfcfcf}',
    '.mwa-list .mwa-k{font-weight:900;letter-spacing:-.02em}',
    '.mwa-list .mwa-n{color:#6b6b6b;font-weight:600}',
    '.mwa-list .mwa-v{font-weight:800;text-align:right}',
    '.mwa-note{display:flex;gap:8px;align-items:flex-start;margin-top:12px!important;font-size:12.5px;line-height:1.55;color:#555;background:#F5F5F3;border-radius:12px;padding:11px 13px}',
    '.mwa-note:before{content:"i";flex:none;width:16px;height:16px;border-radius:50%;background:#0E0F11;color:#EFFF3A;font-size:10.5px;font-weight:900;display:flex;align-items:center;justify-content:center;margin-top:1px;font-family:Georgia,serif}',
    '.mwa-cta{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;width:100%;height:56px;border-radius:16px;background:#0E0F11;color:#EFFF3A!important;font-size:16px;font-weight:900;letter-spacing:-.02em;text-decoration:none!important;transition:transform .15s ease,box-shadow .15s ease}',
    '.mwa-cta:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(14,15,17,.28)}',
    '.mwa-cta:focus-visible,.mwa-foot button:focus-visible,.mwa-x:focus-visible{outline:3px solid #EFFF3A;outline-offset:2px}',
    '.mwa-cta span{transition:transform .15s ease}.mwa-cta:hover span{transform:translateX(3px)}',
    '.mwa-foot{display:flex;justify-content:space-between;align-items:center;padding:14px 22px 18px}',
    '.mwa-foot button{background:none;border:0;cursor:pointer;font:inherit;font-size:13px;color:#777;padding:6px 2px}',
    '.mwa-foot button:hover{color:#0E0F11}',
    '.mwa-foot .mwa-close{font-weight:800;color:#0E0F11}',
    '.mwa-x{position:absolute;top:14px;right:14px;z-index:3;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.mwa-x:hover{background:rgba(255,255,255,.22)}',
    '@media (max-width:560px){',
    '.mwa-ov{align-items:flex-end;padding:0}',
    '.mwa-card{max-width:none;border-radius:24px 24px 0 0;max-height:92vh;transform:translateY(40px)}',
    '.mwa-top{padding:26px 22px 22px}',
    '.mwa-title{font-size:24px}',
    '.mwa-sub{max-width:64%;font-size:13px}',
    '.mwa-bird{width:104px;right:6px}',
    '.mwa-body{padding:18px 18px 4px}',
    '.mwa-name,.mwa-prize b{font-size:20px}',
    '.mwa-list li{grid-template-columns:54px 1fr auto;padding:14px 14px;font-size:13.5px}',
    '.mwa-foot{padding:12px 18px calc(16px + env(safe-area-inset-bottom))}',
    '}',
    '@media (prefers-reduced-motion:reduce){.mwa-ov,.mwa-card,.mwa-cta{transition:none}}'
  ].join('');

  var HTML =
    '<div class="mwa-card" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="mwa-title">' +
      '<button type="button" class="mwa-x" data-mwa="close" aria-label="팝업 닫기">&times;</button>' +
      '<div class="mwa-top">' +
        '<span class="mwa-tag">Miusae Contest · Certificate</span>' +
        '<h2 class="mwa-title" id="mwa-title">미우새 공모전<br><em>공식 상장</em> 발급 안내</h2>' +
        '<p class="mwa-sub">수상자 21분 모두에게 공식 상장을 보내드려요.</p>' +
        '<img class="mwa-bird" src="' + CONFIG.bird + '" alt="" aria-hidden="true">' +
      '</div>' +
      '<div class="mwa-body">' +
        '<div class="mwa-grand">' +
          '<div class="mwa-grand-l"><span class="mwa-badge">대상</span><span class="mwa-name">김O빈 님</span></div>' +
          '<div class="mwa-prize">상금<b>50만원</b></div>' +
        '</div>' +
        '<ul class="mwa-list">' +
          '<li><span class="mwa-k">우수상</span><span class="mwa-n">5명</span><span class="mwa-v">각 상금 30만원</span></li>' +
          '<li><span class="mwa-k">장려상</span><span class="mwa-n">15명</span><span class="mwa-v">강점 코칭권</span></li>' +
        '</ul>' +
        '<p class="mwa-note"><span><b>대상·우수상·장려상</b> 수상자 모두 신청할 수 있어요.</span></p>' +
        '<a class="mwa-cta" href="' + CONFIG.applyUrl + '">공식 상장 발급 신청하기 <span aria-hidden="true">&rarr;</span></a>' +
      '</div>' +
      '<div class="mwa-foot">' +
        '<button type="button" data-mwa="today">오늘 하루 보지 않기</button>' +
        '<button type="button" class="mwa-close" data-mwa="close">닫기</button>' +
      '</div>' +
    '</div>';

  function nextKstMidnight() {
    var KST = 9 * 3600 * 1000, day = 86400000;
    return Math.floor((Date.now() + KST) / day) * day + day - KST;
  }

  function mount() {
    var style = document.createElement('style');
    style.id = 'mwa-popup-style';
    style.textContent = CSS;
    document.head.appendChild(style);

    var ov = document.createElement('div');
    ov.id = 'mwa-popup';
    ov.className = 'mwa-ov';
    ov.innerHTML = HTML;
    document.body.appendChild(ov);

    var prevFocus = document.activeElement;
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    function close(hideToday) {
      if (hideToday) { try { localStorage.setItem(CONFIG.hideKey, String(nextKstMidnight())); } catch (e) {} }
      ov.classList.remove('mwa-in');
      document.removeEventListener('keydown', onKey, true);
      setTimeout(function () {
        ov.remove(); style.remove();
        document.documentElement.style.overflow = prevOverflow;
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
      }, 230);
    }

    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(false); return; }
      if (e.key !== 'Tab') return;
      var f = ov.querySelectorAll('a[href],button');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    ov.addEventListener('click', function (e) {
      if (e.target === ov) return close(false);
      var a = e.target.closest('[data-mwa]');
      if (!a) return;
      close(a.getAttribute('data-mwa') === 'today');
    });
    document.addEventListener('keydown', onKey, true);

    requestAnimationFrame(function () {
      ov.classList.add('mwa-in');
      var card = ov.querySelector('.mwa-card');
      if (card) card.focus({ preventScroll: true });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 400); });
  else setTimeout(mount, 400);
})();
