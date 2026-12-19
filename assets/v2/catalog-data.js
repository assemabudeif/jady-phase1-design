/* JADY v2 — sample catalogue from the proposed design (img/pN.webp renders, models in prod3d.js).
   Brands, names and prices are the proposal's samples until the real catalogue arrives. */
(function(){
var P=[
{id:1,b:"La Roche-Posay",n:"Cicaplast Baume B5+",sz:"40 ml",pr:79,cat:"skin",t:["dry","sens"]},
{id:2,b:"La Roche-Posay",n:"Toleriane Hydrating Gentle Cleanser",sz:"200 ml",pr:89,cat:"skin",t:["dry","sens"]},
{id:3,b:"La Roche-Posay",n:"Anthelios UVMune 400 Fluid SPF50+",sz:"50 ml",pr:135,cat:"skin",t:["sens","spots","dry","oily"]},
{id:4,b:"La Roche-Posay",n:"Mela B3 Serum",sz:"30 ml",pr:230,cat:"skin",t:["spots"],av:"lim"},
{id:5,b:"Vichy",n:"Minéral 89 Booster",sz:"50 ml",pr:145,cat:"skin",t:["dry","sens","oily"]},
{id:6,b:"Avène",n:"Cicalfate+ Repairing Cream",sz:"40 ml",pr:72,cat:"skin",t:["sens","dry"]},
{id:7,b:"CeraVe",n:"Moisturising Cream",sz:"340 g",pr:95,cat:"skin",t:["dry"]},
{id:8,b:"Bioderma",n:"Sensibio H2O Micellar Water",sz:"250 ml",pr:69,cat:"skin",t:["sens"]},
{id:9,b:"SVR",n:"Sebiaclear Serum",sz:"30 ml",pr:110,cat:"skin",t:["oily","spots"]},
{id:10,b:"CeraVe",n:"Foaming Facial Cleanser",sz:"236 ml",pr:75,cat:"skin",t:["oily"]},
{id:11,b:"Vichy",n:"Liftactiv Hyalu B5 Serum",sz:"30 ml",pr:189,cat:"skin",t:["dry"]},
{id:12,b:"La Roche-Posay",n:"Retinol B3 Serum",sz:"30 ml",pr:210,cat:"skin",t:["spots","dry"],av:"lim"},
{id:13,b:"Nuxe",n:"Huile Prodigieuse",sz:"100 ml",pr:155,cat:"body",t:["dry","hair"]},
{id:14,b:"Vichy",n:"Dercos Anti-Dandruff Shampoo",sz:"200 ml",pr:98,cat:"hair",t:["dand"]},
{id:15,b:"Kérastase",n:"Nutritive Bain Satin",sz:"250 ml",pr:165,cat:"hair",t:["hair"]},
{id:16,b:"Kérastase",n:"Elixir Ultime L'Huile Originale",sz:"100 ml",pr:245,cat:"hair",t:["hair"]},
{id:17,b:"Bioderma",n:"Atoderm Intensive Baume",sz:"500 ml",pr:109,cat:"body",t:["dry","sens"]},
{id:18,b:"Avène",n:"Thermal Spring Water",sz:"150 ml",pr:59,cat:"skin",t:["sens"]}];
var ar=function(){return document.documentElement.lang==='ar'};
var aed=function(n){return ar()?n+' د.إ':'AED '+n};
var img=function(p,v,cls){return '<img class="bt '+(cls||'')+'" src="assets/v2/img/p'+p.id+(v||'')+'.webp" alt="'+(v?'':p.b+' '+p.n)+'" loading="lazy" draggable="false">'};
var ring=function(n){return '<div class="ring s" data-n="'+n+'"><svg viewBox="0 0 72 72" aria-hidden="true"><circle class="tr" cx="36" cy="36" r="32"/><circle class="pr" cx="36" cy="36" r="32"/></svg><b>'+n+'<small>%</small></b></div>'};
function card(p,href,o){o=o||{};var av=p.av||'ok';
 return '<a class="pc rise rv" href="'+href+'?id='+p.id+'" data-t="'+p.t.join(' ')+'" data-price="'+p.pr+'" data-av="'+av+'" data-cat="'+(p.cat==='body'?'skin':p.cat)+'" data-id="'+p.id+'">'+
 '<div class="im"><div class="fr"></div>'+(o.match?ring(o.match):'<span class="av '+av+'">'+(av==='ok'?(ar()?'متاح':'In stock'):(ar()?'كمية محدودة':'Limited'))+'</span>')+
 '<div class="btw">'+img(p,'','t1')+img(p,'b','t2')+'</div></div>'+
 '<span class="b">'+p.b+'</span><h3><bdi>'+p.n+'</bdi></h3><span class="pr">'+p.sz+' · '+aed(p.pr)+'</span></a>'}
function byId(id){for(var i=0;i<P.length;i++)if(P[i].id==id)return P[i];return null}
/* card tilt: the product rises out of its frame and follows the pointer */
document.addEventListener('mousemove',function(e){if(window.JADY&&JADY.reduce())return;var c=e.target.closest&&e.target.closest('.pc.rise');
 document.querySelectorAll('.pc.rise .im').forEach(function(im){if(!c||!c.contains(im)){im.style.setProperty('--rx','0deg');im.style.setProperty('--ry','0deg')}});
 if(c){var im=c.querySelector('.im'),b=im.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;im.style.setProperty('--ry',x*16+'deg');im.style.setProperty('--rx',-y*12+'deg')}},{passive:true});
window.JADY_CAT={P:P,card:card,byId:byId,img:img,aed:aed};
})();
