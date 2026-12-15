(function () {
  var d = document, header = d.querySelector('.site-header');
  var burger = d.querySelector('.burger'), menu = d.querySelector('.menu');

  /* هدر: بالای صفحه شفاف، با اسکرول پایین ثابت و فشرده، بازگشت به بالا = برگشت انیمیشنی */
  var scrolled = false;
  function onScroll() {
    var y = window.scrollY || d.documentElement.scrollTop;
    if (!scrolled && y > 60) { scrolled = true; header.classList.add('scrolled'); }
    else if (scrolled && y < 10) { scrolled = false; header.classList.remove('scrolled'); }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* منوی همبرگری ↔ X */
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    d.body.classList.toggle('nav-open', open);
  }
  if (burger && menu) {
    menu.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--i', i); });
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  }

  /* ورود از کنار با اسکرول پایین، خروج با همان انیمیشن با اسکرول بالا */
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* پیامک با متن آماده */
  d.querySelectorAll('a[data-msg]').forEach(function (a) {
    a.href = a.getAttribute('href').split('?')[0] + '?&body=' + encodeURIComponent(a.dataset.msg);
  });

  var y = d.getElementById('year');
  if (y) y.textContent = new Date().toLocaleDateString('fa-IR', { year: 'numeric' });
})();
