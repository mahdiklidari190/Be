/* اسکریپت مشترک همه صفحه‌ها */
(function(){
  var header=document.querySelector('.site-header');
  var burger=document.querySelector('.burger');
  var menu=document.querySelector('.menu');

  function onScroll(){ if(header){ header.classList.toggle('scrolled',window.scrollY>40); } }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  if(burger&&menu){
    burger.addEventListener('click',function(){
      var open=menu.classList.toggle('open');
      burger.setAttribute('aria-expanded',open);
      burger.textContent=open?'✕':'☰';
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){menu.classList.remove('open');burger.textContent='☰';burger.setAttribute('aria-expanded','false');});
    });
  }

  /* ورود از کنار با اسکرول پایین، خروج با همان انیمیشن هنگام اسکرول بالا */
  var items=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){ e.target.classList.toggle('in',e.isIntersecting); });
    },{threshold:.18,rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(el){io.observe(el);});
  } else { items.forEach(function(el){el.classList.add('in');}); }

  /* حرکت ملایم عمق روی عکس‌های هیرو */
  var par=document.querySelectorAll('[data-parallax]');
  if(par.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var tick=false;
    window.addEventListener('scroll',function(){
      if(tick)return; tick=true;
      requestAnimationFrame(function(){
        par.forEach(function(p){
          var r=p.getBoundingClientRect();
          var y=(r.top+r.height/2-window.innerHeight/2)*-0.04;
          p.style.setProperty('--py',y.toFixed(1)+'px');
          p.firstElementChild.style.transform='translateY('+y.toFixed(1)+'px) scale(1.06)';
        });
        tick=false;
      });
    },{passive:true});
  }

  var y=document.getElementById('year'); if(y){ y.textContent=new Date().toLocaleDateString('fa-IR',{year:'numeric'}); }
})();
