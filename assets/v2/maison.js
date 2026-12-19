/* JADY v2 — Maison chrome shared by every customer page:
   climate bar, header (over the hero on home, solid elsewhere), nav underline + mega menu,
   newsletter, custom cursor, scroll progress, magnetic buttons, page transitions. */
(function(){
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
ready(function(){
var ar=document.documentElement.lang==='ar',$=function(s){return document.querySelector(s)},R=function(){return window.JADY&&JADY.reduce()};
var W={morning:[31,62,9,ar?'قوامات أخف، وجدّدي واقي الشمس عند الواحدة':'lighter textures, reapply SPF at 1 PM'],maghrib:[29,68,3,ar?'ساعة المغرب — رطّبي بشرتكِ بعد ساعات التكييف':'golden hour — time to re-hydrate after the AC'],night:[26,74,0,ar?'روتين الليل — ترميم حاجز البشرة أثناء نومكِ':'night ritual — barrier repair while you sleep']};
var ct=$('#climT');function clim(m){if(!ct)return;var w=W[m]||W.morning;ct.textContent=ar?('دبي · '+w[0]+'° · الرطوبة '+w[1]+'٪ · الأشعة '+w[2]+' — اليوم: '+w[3]+' · بيانات تجريبية'):('Dubai · '+w[0]+'°C · Humidity '+w[1]+'% · UV '+w[2]+' — Today: '+w[3]+' · sample')}
if(window.JADY)clim(JADY.light());addEventListener('jady:light',function(e){clim(e.detail)});
var hdr=$('#hdr'),home=!!$('#hero');
if(hdr){function hs(){var o=home&&scrollY<60;hdr.classList.toggle('over',o);hdr.classList.toggle('solid',!o)}addEventListener('scroll',hs,{passive:true});hs()}
var mn=$('#mn'),ul=$('#ul'),mg=$('#mega'),cur1=false;
if(mn){mn.querySelectorAll(':scope > a').forEach(function(a){
  if(!cur1&&a.getAttribute('href')&&location.pathname.split('/').pop()===a.getAttribute('href').split('?')[0]&&a.dataset.m!=='skin'){a.setAttribute('aria-current','page');cur1=true}
  a.addEventListener('mouseenter',function(){ul.style.left=a.offsetLeft+'px';ul.style.width=a.offsetWidth+'px';ul.style.opacity=1;mg.classList.toggle('on',a.dataset.m==='skin')});
  a.addEventListener('focus',function(){mg.classList.toggle('on',a.dataset.m==='skin')})});
 mn.addEventListener('mouseleave',function(){mg.classList.remove('on');ul.style.opacity=0});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')mg.classList.remove('on')})}
var nf=$('#nf');if(nf)nf.addEventListener('submit',function(e){e.preventDefault();JADY.toast(ar?'شكرًا لكِ':'Thank you')});
/* scroll progress */
var bar=document.createElement('i');bar.className='mz-prog';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
function pr(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')'}addEventListener('scroll',pr,{passive:true});pr();
/* cursor */
var cur=$('#cur');
if(cur){addEventListener('mousemove',function(e){if(R())return;cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px'},{passive:true});
 document.addEventListener('mouseover',function(e){var v=e.target.closest('.cn,.jw a,.sto,.apo,.pc,.gal');cur.classList.toggle('big',!!v);cur.textContent=v?(ar?'عرض':'VIEW'):''})}
/* magnetic primary buttons */
if(matchMedia('(hover:hover)').matches)document.querySelectorAll('.mz .btn.p').forEach(function(b){
 b.addEventListener('mousemove',function(e){if(R())return;var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left)/r.width-.5)*8+'px,'+((e.clientY-r.top)/r.height-.5)*6+'px)'});
 b.addEventListener('mouseleave',function(){b.style.transform=''})});
/* rules draw in */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.3});document.querySelectorAll('.rule,.mzph').forEach(function(r){io.observe(r)})}
else document.querySelectorAll('.rule,.mzph').forEach(function(r){r.classList.add('in')});
});
})();
