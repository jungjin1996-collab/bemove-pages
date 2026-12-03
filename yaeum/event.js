// 이벤트형 랜딩 전용 (templates/event.js). 저장·신청 창·선착순 숫자는 app.js가 함
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window;

  // 첫 화면: 열릴 때 한 번 떠오름
  var hero = document.querySelector('.ev-hero[data-enter]');
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('in'); }); });

  // 큰 숫자: 화면에 들어올 때 한 번 0 → 목표까지 올라감
  document.querySelectorAll('.ev-num[data-count]').forEach(function (el) {
    var to = Number(el.getAttribute('data-count'));
    if (still || !io || !to) return;
    el.textContent = '0';
    new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      var t0 = null;
      (function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 900);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(performance.now());
    }, { threshold: 0.6 }).observe(el);
  });

  // "혼자 / 둘이"를 누르면 신청 창에서 미리 골라져 있음
  document.querySelectorAll('[data-sheet][data-perk]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = document.querySelector('#apply-sheet input[name=perk][value="' + b.getAttribute('data-perk') + '"]');
      if (r) r.checked = true;
    });
  });

  // 아래 고정 바: 첫 화면 버튼이 보일 때는 숨김
  var bar = document.querySelector('.ev-bar');
  var first = document.querySelector('.ev-hero .ev-cta');
  if (bar && first && io) {
    bar.classList.add('off');
    new IntersectionObserver(function (es) { bar.classList.toggle('off', es[0].isIntersecting || es[0].boundingClientRect.top > 0); }).observe(first);
  }
})();
