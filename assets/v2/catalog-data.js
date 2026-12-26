/* JADY v2 — sample catalogue from the proposed design (img/pN.webp renders, models in prod3d.js).
   Neutral samples: brands are letters and names are product types, [ar, en], until the real catalogue
   and written brand approvals arrive. */
(function(){
var P=[
{id:1,b:["علامة أ","Brand A"],n:["بلسم ملطّف","Soothing balm"],sz:"40 ml",pr:79,cat:"skin",t:["dry","sens"]},
{id:2,b:["علامة أ","Brand A"],n:["منظّف مرطّب لطيف","Gentle hydrating cleanser"],sz:"200 ml",pr:89,cat:"skin",t:["dry","sens"]},
{id:3,b:["علامة أ","Brand A"],n:["واقي شمس سائل SPF50+‎","Fluid sunscreen SPF50+"],sz:"50 ml",pr:135,cat:"skin",t:["sens","spots","dry","oily"]},
{id:4,b:["علامة أ","Brand A"],n:["سيروم البقع الداكنة","Dark spot serum"],sz:"30 ml",pr:230,cat:"skin",t:["spots"],av:"lim"},
{id:5,b:["علامة ب","Brand B"],n:["معزّز الترطيب","Hydrating booster"],sz:"50 ml",pr:145,cat:"skin",t:["dry","sens","oily"]},
{id:6,b:["علامة ج","Brand C"],n:["كريم واقٍ","Protective cream"],sz:"40 ml",pr:72,cat:"skin",t:["sens","dry"]},
{id:7,b:["علامة د","Brand D"],n:["كريم مرطّب","Moisturising cream"],sz:"340 g",pr:95,cat:"skin",t:["dry"]},
{id:8,b:["علامة هـ","Brand E"],n:["ماء ميسيلار","Micellar water"],sz:"250 ml",pr:69,cat:"skin",t:["sens"]},
{id:9,b:["علامة و","Brand F"],n:["سيروم منقٍّ","Clarifying serum"],sz:"30 ml",pr:110,cat:"skin",t:["oily","spots"]},
{id:10,b:["علامة د","Brand D"],n:["منظّف رغوي","Foaming cleanser"],sz:"236 ml",pr:75,cat:"skin",t:["oily"]},
{id:11,b:["علامة ب","Brand B"],n:["سيروم الهيالورونيك","Hyaluronic serum"],sz:"30 ml",pr:189,cat:"skin",t:["dry"]},
{id:12,b:["علامة أ","Brand A"],n:["سيروم الريتينول","Retinol serum"],sz:"30 ml",pr:210,cat:"skin",t:["spots","dry"],av:"lim"},
{id:13,b:["علامة ز","Brand G"],n:["زيت جاف متعدد الاستخدام","Multi-purpose dry oil"],sz:"100 ml",pr:155,cat:"body",t:["dry","hair"]},
{id:14,b:["علامة ب","Brand B"],n:["شامبو لقشور فروة الرأس","Flaky scalp shampoo"],sz:"200 ml",pr:98,cat:"hair",t:["dand"]},
{id:15,b:["علامة ح","Brand H"],n:["شامبو مرطّب","Hydrating shampoo"],sz:"250 ml",pr:165,cat:"hair",t:["hair"]},
{id:16,b:["علامة ح","Brand H"],n:["زيت تجميل الشعر","Beautifying hair oil"],sz:"100 ml",pr:245,cat:"hair",t:["hair"]},
{id:17,b:["علامة هـ","Brand E"],n:["بلسم للجسم","Body balm"],sz:"500 ml",pr:109,cat:"body",t:["dry","sens"]},
{id:18,b:["علامة ج","Brand C"],n:["بخاخ ماء ملطّف","Soothing water mist"],sz:"150 ml",pr:59,cat:"skin",t:["sens"]}];
var ar=function(){return document.documentElement.lang==='ar'};
P.forEach(function(p){var i=ar()?0:1;p.b=p.b[i];p.n=p.n[i]});   // page language never changes after load
var aed=function(n){return ar()?n+' د.إ':'AED '+n};
var img=function(p,v,cls){return '<img class="bt '+(cls||'')+'" src="assets/v2/img/p'+p.id+(v||'')+'.webp" alt="'+(v?'':p.b+' '+p.n)+'" loading="lazy" draggable="false">'};
var ring=function(n){return '<div class="ring s" data-n="'+n+'"><svg viewBox="0 0 72 72" aria-hidden="true"><circle class="tr" cx="36" cy="36" r="32"/><circle class="pr" cx="36" cy="36" r="32"/></svg><b>'+n+'<small>%</small></b></div>'};
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
var CATN={skin:['العناية بالبشرة','Skincare'],hair:['العناية بالشعر','Haircare'],body:['الجسم','Body']};
/* product card (layout after the client's reference): render rises above a soft card,
   match chip + wishlist on top, status pill, meta line, italic name, price */
function card(p,href,o){o=o||{};var av=p.av||'ok',L=ar()?0:1,u=href+'?id='+p.id;
 var st=av==='ok'?(ar()?'متاح':'In stock'):av==='lim'?(ar()?'كمية محدودة':'Limited'):(ar()?'غير متاح':'Unavailable');
 return '<div class="pk rv" data-t="'+p.t.join(' ')+'" data-price="'+p.pr+'" data-av="'+av+'" data-cat="'+(p.cat==='body'?'skin':p.cat)+'" data-id="'+p.id+'">'+
 '<div class="pk-c">'+(o.match?'<span class="pk-m"><svg class="arc" viewBox="0 0 92 42" aria-hidden="true"><use href="#jarcs"/></svg>'+o.match+'%</span>':'')+
 '<button class="pk-h" type="button" data-toggle aria-pressed="false" aria-label="'+(ar()?'المفضلة':'Wishlist')+'">'+HEART+'</button>'+
 '<a class="pk-i" href="'+u+'" tabindex="-1" aria-hidden="true">'+img(p,'','t1')+img(p,'b','t2')+'</a>'+
 '<span class="pk-s '+av+'">'+st+'</span>'+
 '<p class="pk-meta"><span>'+p.b+'</span><i>/</i><span dir="ltr">'+p.sz+'</span><i>/</i><span>'+CATN[p.cat][L]+'</span></p>'+
 '<h3><a href="'+u+'" dir="auto">'+p.n+'</a></h3>'+
 '<p class="pk-p">'+aed(p.pr)+(p.was?' <s>'+aed(p.was)+'</s> <b>'+Math.round((1-p.pr/p.was)*100)+'%</b>':'')+'</p>'+
 '<button class="pk-a" type="button" data-toast="'+(ar()?'أُضيف إلى الحقيبة':'Added to your bag')+'">'+(ar()?'إضافة إلى الحقيبة':'Add to bag')+'</button>'+
 '</div></div>'}
function byId(id){for(var i=0;i<P.length;i++)if(P[i].id==id)return P[i];return null}
/* card tilt: the product rises out of its frame and follows the pointer */
document.addEventListener('mousemove',function(e){if(window.JADY&&JADY.reduce())return;var c=e.target.closest&&e.target.closest('.pk');
 document.querySelectorAll('.pk .pk-c').forEach(function(im){if(!c||!c.contains(im)){im.style.setProperty('--rx','0deg');im.style.setProperty('--ry','0deg')}});
 if(c){var im=c.querySelector('.pk-c'),b=im.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;im.style.setProperty('--ry',x*8+'deg');im.style.setProperty('--rx',-y*6+'deg')}},{passive:true});
window.JADY_CAT={P:P,card:card,byId:byId,img:img,aed:aed};
})();
