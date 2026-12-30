/* JADY v2 — shared interactions (no dependencies). */
(function(){
  'use strict';
  var root=document.documentElement;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* light follows Dubai time: 05–15 Morning, 15–19 Afternoon, else Evening.
     Internal keys stay "maghrib" and "night" (CSS, images, saved choices); only the labels changed. */
  function dubaiHour(){try{return +new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',hour:'numeric',hourCycle:'h23'}).format(new Date())}catch(e){return new Date().getUTCHours()+4}}
  function autoLight(){var h=dubaiHour();return h>=5&&h<15?'morning':h<19?'maghrib':'night'}
  function setLight(m,manual){
    root.setAttribute('data-light',m);
    if(manual)store.set('jady.light',m);
    document.querySelectorAll('[data-light-set]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-light-set')===m))});
    window.dispatchEvent(new CustomEvent('jady:light',{detail:m}));
  }
  window.JADY={setLight:setLight,light:function(){return root.getAttribute('data-light')},reduce:function(){return !!(reduce&&reduce.matches)}};
  setLight(store.get('jady.light')||autoLight());

  function toast(msg){var t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},2400)}
  window.JADY.toast=toast;

  function ring(r){var n=+r.getAttribute('data-n')||0,pr=r.querySelector('.pr'),b=r.querySelector('b');
    if(!pr)return;pr.style.strokeDashoffset=String(201*(1-n/100));
    if(window.JADY.reduce()||!b)return;var t0=performance.now();
    (function tick(t){var k=Math.min(1,(t-t0)/1400),v=Math.round(n*(1-Math.pow(1-k,3)));b.firstChild.nodeValue=String(v);if(k<1)requestAnimationFrame(tick)})(t0)}
  window.JADY.ring=ring;

  function ready(){
    document.querySelectorAll('[data-light-set]').forEach(function(b){b.addEventListener('click',function(){setLight(b.getAttribute('data-light-set'),true)})});
    setLight(root.getAttribute('data-light'));

    var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;el.classList.add('in');if(el.classList.contains('ring'))ring(el);if(el.hasAttribute('data-w'))el.style.width=el.getAttribute('data-w');io.unobserve(el)})},{threshold:.15}):null;
    document.querySelectorAll('.rv,.ring[data-n],[data-w]').forEach(function(el){if(io&&!window.JADY.reduce())io.observe(el);else{el.classList.add('in');if(el.classList.contains('ring'))ring(el);if(el.hasAttribute('data-w'))el.style.width=el.getAttribute('data-w')}});

    /* single-choice groups: any [aria-pressed] button inside [data-group] */
    document.addEventListener('click',function(e){
      var b=e.target.closest('[data-group] [aria-pressed]');
      if(b&&!b.disabled){var g=b.closest('[data-group]');if(g.getAttribute('data-group')!=='multi'){g.querySelectorAll('[aria-pressed]').forEach(function(x){if(x.closest('[data-group]')===g)x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true')}
        g.dispatchEvent(new CustomEvent('jady:pick',{bubbles:true,detail:b}))}
      var tg=e.target.closest('[data-toggle]');if(tg)tg.setAttribute('aria-pressed',String(tg.getAttribute('aria-pressed')!=='true'));
      var ts=e.target.closest('[data-toast]');if(ts)toast(ts.getAttribute('data-toast'));
      var mb=e.target.closest('[data-menu]');if(mb){var d=document.getElementById(mb.getAttribute('data-menu'));if(d){var on=!d.classList.contains('on');d.classList.toggle('on',on);mb.setAttribute('aria-expanded',String(on));if(on){var f=d.querySelector('a,button');f&&f.focus()}}}
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('.drawer.on').forEach(function(d){d.classList.remove('on')})});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
