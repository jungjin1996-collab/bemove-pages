// 이벤트형 랜딩 v2 전용 (templates/event.js). 저장·신청 창·선착순 숫자는 app.js가 함
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // 첫 화면: 열릴 때 한 번 떠오름
  var hero = document.querySelector('.ev-hero[data-enter]');
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('in'); }); });

  // 제목·타일: 화면에 들어올 때 한 번 떠오름
  var rv = $$('.ev-rv');
  if (!io || still) rv.forEach(function (e) { e.classList.add('in'); });
  else {
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (e) { ob.observe(e); });
  }

  // 큰 숫자: 화면에 들어올 때 한 번 0 → 목표
  $$('.ev-num[data-count]').forEach(function (el) {
    var to = Number(el.getAttribute('data-count'));
    if (still || !io || !to) return;
    el.textContent = '0';
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = null;
      (function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 900);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(performance.now());
    }, { threshold: 0.6 }).observe(el);
  });

  // 섹션 탭: 지나가는 섹션에 밑줄, 탭 줄도 그 탭이 보이게 옆으로 따라감
  var tabs = $$('.ev-tabs a');
  var bar = document.querySelector('.ev-tabs');
  var secs = tabs.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var cur = -1;
  function spy() {
    var line = 56 + 48 + 40, i = 0;
    secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top <= line) i = k; });
    if (i === cur) return;
    cur = i;
    tabs.forEach(function (a, k) { a.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    var a = tabs[i];
    if (bar && a) bar.scrollTo({ left: a.offsetLeft - 20, behavior: still ? 'auto' : 'smooth' });
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; spy(); }); } }, { passive: true });
  spy();

  // 미리보기: 화살표·썸네일로 넘기기, 넘기면 썸네일 표시
  var track = document.querySelector('.ev-track');
  if (track) {
    var slides = $$('.ev-slide', track), th = $$('.ev-thumbs button');
    var at = function () { return Math.round(track.scrollLeft / track.clientWidth); };
    var go = function (i) { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: still ? 'auto' : 'smooth' }); };
    document.querySelector('.ev-arrow--prev').addEventListener('click', function () { go(at() - 1); });
    document.querySelector('.ev-arrow--next').addEventListener('click', function () { go(at() + 1); });
    th.forEach(function (b) { b.addEventListener('click', function () { go(Number(b.getAttribute('data-go'))); }); });
    var mark = function () {
      var i = at();
      th.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      if (th[i]) th[i].parentNode.scrollTo({ left: th[i].offsetLeft - 20, behavior: 'auto' });
    };
    track.addEventListener('scroll', function () { clearTimeout(track._t); track._t = setTimeout(mark, 80); }, { passive: true });
  }

  // 회원권 카드 버튼을 누르면 신청 창에 그 회원권이 미리 골라져 있음 (저장 값: interest 칸)
  $$('[data-sheet][data-plan]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = document.querySelector('#apply-sheet input[name=interest][value="' + b.getAttribute('data-plan') + '"]');
      if (r) r.checked = true;
    });
  });

  // "혼자예요 / 둘이예요"를 누르면 신청 창에서 미리 골라져 있음
  $$('[data-sheet][data-perk]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = document.querySelector('#apply-sheet input[name=perk][value="' + b.getAttribute('data-perk') + '"]');
      if (r) r.checked = true;
    });
  });
})();
