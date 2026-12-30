/* JADY v2 — admin SAMPLE dataset (seeded, deterministic) + query helpers.
   Every number on the admin dashboards comes from here and is labelled "sample" in the UI.
   It is generated, not real: 2 years of orders, sessions, consultations, subscriptions, loyalty,
   care messages and agent conversations, shaped by UAE patterns (weekend Fri–Sat, evening peaks,
   White Friday, Ramadan, summer dip). Replace with the Analytics API (allowlisted queries) later. */
(function(){
var seed=20261219;function R(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function pick(w){var s=0,r=R(),i;for(i=0;i<w.length;i++)s+=w[i];r*=s;for(i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1}
function pois(l){var L=Math.exp(-l),k=0,p=1;do{k++;p*=R()}while(p>L);return k-1}
var END=new Date(Date.UTC(2026,11,19)),DAYS=730,DAY=864e5;
var dateOf=function(i){return new Date(END.getTime()-(DAYS-1-i)*DAY)};
var EM=[['دبي','Dubai'],['أبوظبي','Abu Dhabi'],['الشارقة','Sharjah'],['عجمان','Ajman'],['رأس الخيمة','Ras Al Khaimah'],['الفجيرة','Fujairah'],['أم القيوين','Umm Al Quwain']],EMW=[44,22,19,7,4,2,2];
var SRC=[['بحث عضوي','Organic search'],['تواصل اجتماعي','Social'],['مباشر','Direct'],['البريد','Email'],['إعلانات مدفوعة','Paid ads']],SRCW=[30,26,20,10,14];
var DEV=[['جوال','Mobile'],['حاسوب','Desktop']];
var ST=[['تم التوصيل','Delivered'],['قيد الشحن','Shipped'],['قيد التجهيز','Processing'],['ملغى','Cancelled'],['مُرجع','Returned']];
var CAT=window.JADY_CAT?JADY_CAT.P:[];
var POP=CAT.map(function(p){return {1:9,2:12,3:10,4:5,5:11,6:5,7:9,8:8,9:4,10:7,11:6,12:3,13:4,14:5,15:3,16:2,17:3,18:6}[p.id]||3});
/* seasonality */
function season(i){var d=dateOf(i),m=d.getUTCMonth(),dd=d.getUTCDate(),wd=d.getUTCDay();
 var f=1+i/DAYS*.55;                       // growth
 f*=[1.02,.96,1.0,1.08,1.0,.92,.82,.84,.98,1.04,1.22,1.3][m]; // summer dip, Q4 lift
 f*=[1.0,.94,.92,.96,1.12,1.2,1.06][wd];   // Thu/Fri peak
 if(m===10&&dd>=24&&dd<=30)f*=1.9;         // White Friday week
 if((d.getUTCFullYear()===2025&&m===2&&dd<=30)||(d.getUTCFullYear()===2026&&((m===1&&dd>=18)||(m===2&&dd<=19))))f*=1.18; // Ramadan (approx.)
 return f}
var HOURW=[2,1,1,.5,.5,.6,1,2,3,4,5,6,7,6,5,5,6,7,8,9,11,12,10,6];
var orders=[],daily=[],custSeq=0,custFirst=[];
for(var i=0;i<DAYS;i++){var s=season(i),n=pois(34*s),sess=Math.round(n/(0.026+R()*.008)),started=Math.round(sess*(.085+R()*.02)),completed=Math.round(started*(.71+R()*.06)),viewed=Math.round(completed*(.93+R()*.04)),added=Math.round(viewed*(.44+R()*.06)),consBought=0;
 for(var k=0;k<n;k++){var ret=R()<Math.min(.46,.18+i/DAYS*.3)&&custSeq>50,cust;
  if(ret){cust=custSeq-1-Math.floor(Math.pow(R(),2.2)*Math.min(custSeq,2600))}else{cust=custSeq++;custFirst.push(i)}
  var cons=R()<.36,items=[],ni=1+pick([60,28,12]),tot=0;
  for(var qi=0;qi<ni;qi++){var pi=pick(POP),qty=R()<.86?1:2,p=CAT[pi];if(!p)continue;items.push([p.id,qty,p.pr]);tot+=p.pr*qty}
  var disc=R()<.18?Math.round(tot*(R()<.5?.1:.15)):0,pts=R()<.12?Math.round(R()*40+10):0;
  var age=DAYS-1-i,st=age>6?(R()<.035?3:R()<.03?4:0):age>2?pick([20,60,12,4,0]):pick([0,25,70,5,0]);
  if(cons)consBought++;
  orders.push({d:i,h:pick(HOURW),em:pick(EMW),dev:R()<.68?0:1,src:pick(SRCW),cust:cust,ret:ret,cons:cons,st:st,items:items,gross:tot,disc:disc,pts:pts,net:tot-disc-pts*.1})}
 daily.push({sess:sess,started:started,completed:completed,viewed:viewed,added:added,consBought:consBought,agent:Math.round(sess*(.03+R()*.01)),aiCost:+(started*.012+sess*.0009).toFixed(2)})}
/* stock now */
var stock=CAT.map(function(p,ix){var v=[960,690,110,0,520,180,72,1120,300,600,140,48,350,0,250,96,460,770][ix];return v==null?300:v;});

/* ---------- added 2026-12-30 (client feedback). Own random stream, so every earlier sample figure stays the same ---------- */
var seed2=20261230;function Q(){seed2=(seed2*48271)%2147483647;return seed2/2147483647}
function pick2(w){var s=0,i;for(i=0;i<w.length;i++)s+=w[i];var r=Q()*s;for(i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1}
var VAT=1.05,COSTR=[.58,.55,.6,.48,.52,.57,.56,.61,.5,.6,.47,.45,.54,.58,.49,.46,.57,.55],COST={};
CAT.forEach(function(p,ix){COST[p.id]=p.pr/VAT*(COSTR[ix]||.55)});           // sample unit cost, excl. VAT
orders.forEach(function(o){var c=0;o.items.forEach(function(it){c+=it[1]*(COST[it[0]]||0)});o.margin=o.net/VAT-c});
var carts=[],cams=[],revs=[],wells=[],gst=0;
for(var i2=0;i2<DAYS;i2++){var z=season(i2),m2,nC=Math.round(34*z*(1.35+Q()*.4)),nM=Math.round(daily[i2].completed*(.24+Q()*.08)),nR=Math.round(34*z*(.1+Q()*.06)),nW=Math.round(30*z*(.8+Q()*.4));
 for(m2=0;m2<nC;m2++){var its=[],val=0,cn=1+pick2([58,29,13]);for(var y=0;y<cn;y++){var cp=CAT[pick2(POP)];if(cp){its.push([cp.id,1,cp.pr]);val+=cp.pr}}carts.push({d:i2,em:pick2(EMW),dev:Q()<.74?0:1,who:Q()<.55?'g'+(gst++):'c'+Math.floor(Q()*Math.max(60,custSeq*(i2+60)/(DAYS+60))),items:its,val:val,stage:pick2([46,21,19,14])})}
 for(m2=0;m2<nM;m2++){var ok2=Q()<.91,fb=ok2&&Q()<.38?pick2([68,21,11]):null;cams.push({d:i2,em:pick2(EMW),dev:Q()<.86?0:1,who:Math.floor(Q()*Math.max(90,(i2+80)*9)),ok:ok2,fail:ok2?null:pick2([52,27,21]),fb:fb,why:fb===2?pick2([41,33,26]):null})}
 for(m2=0;m2<nR;m2++){var rp=CAT[pick2(POP)];if(rp)revs.push({d:i2,em:pick2(EMW),dev:Q()<.7?0:1,id:rp.id,cat:rp.cat,star:5-pick2([54,27,10,5,4]),st:i2>DAYS-4?(Q()<.7?0:1):Q()<.95?1:2})}
 for(m2=0;m2<nW;m2++)wells.push({d:i2,em:pick2(EMW),dev:Q()<.88?0:1,who:Math.floor(Q()*Math.max(60,(i2+60)*1.4)),type:pick2([34,29,14,23])})}

/* ---------- helpers ---------- */
var L=function(){return document.documentElement.lang==='ar'?0:1};
function nm(pair){return pair[L()]}
function dlabel(i,mode){var d=dateOf(i),ar=!L();if(mode==='m')return d.toLocaleDateString(ar?'ar-AE-u-nu-latn':'en-GB',{month:'short',timeZone:'UTC'});return d.toLocaleDateString(ar?'ar-AE-u-nu-latn':'en-GB',{day:'numeric',month:'short',timeZone:'UTC'})}
var PRESETS={d7:7,d30:30,d90:90,m12:365,ytd:null};
function range(key){var n=PRESETS[key];if(key==='ytd'){var jan=Date.UTC(2026,0,1);n=Math.round((END-jan)/DAY)+1}n=n||30;return {from:DAYS-n,to:DAYS-1,n:n,prevFrom:DAYS-2*n,prevTo:DAYS-n-1}}
function filt(o,f){return o.d>=f.from&&o.d<=f.to&&(f.em==null||f.em===''||o.em==+f.em)&&(f.dev==null||f.dev===''||o.dev==+f.dev)&&(!f.cat||o.items.some(function(it){var p=JADY_CAT.byId(it[0]);return p&&(p.cat==f.cat||(f.cat==='skin'&&p.cat==='body'))}))&&(f.ok===false||o.st!==3)}
function q(f){var out=[];for(var i=0;i<orders.length;i++){var o=orders[i];if(o.d>f.to)break;if(filt(o,f))out.push(o)}return out}
function sum(a,fn){var s=0;for(var i=0;i<a.length;i++)s+=fn(a[i]);return s}
function kpis(f){var o=q(f),n=o.length,net=sum(o,function(x){return x.net}),days=f.to-f.from+1,sess=0,st=0,co=0,bought=0;
 for(var i=f.from;i<=f.to;i++){sess+=daily[i].sess;st+=daily[i].started;co+=daily[i].completed;bought+=daily[i].consBought}
 var share=(f.em==null||f.em==='')?1:EMW[+f.em]/100;sess*=share;
 var cust={},ret=0;o.forEach(function(x){if(!cust[x.cust]){cust[x.cust]=1;if(x.ret)ret++}});var nc=Object.keys(cust).length;
 return {net:net,margin:sum(o,function(x){return x.margin}),mpct:net?sum(o,function(x){return x.margin})/(net/VAT)*100:0,orders:n,aov:n?net/n:0,cr:sess?n/sess*100:0,sessions:sess,returning:nc?ret/nc*100:0,customers:nc,consConv:co?bought/co*100:0,consCompleted:co,units:sum(o,function(x){return sum(x.items,function(it){return it[1]})}),disc:sum(o,function(x){return x.disc})}}
function series(f,metric,bucket){var out=[],labels=[],tips=[],b=bucket||(f.to-f.from>120?7:1);
 var o=q(f),idx={};o.forEach(function(x){var k=Math.floor((x.d-f.from)/b);idx[k]=(idx[k]||0)+(metric==='orders'?1:metric==='margin'?x.margin:x.net)});
 for(var k=0;k*b<=f.to-f.from;k++){out.push(idx[k]||0);labels.push(dlabel(f.from+k*b));tips.push(b>1?dlabel(f.from+k*b)+' – '+dlabel(Math.min(f.to,f.from+k*b+b-1)):dlabel(f.from+k*b))}
 return {values:out,labels:labels,tips:tips,bucket:b}}
function by(f,key){var o=q(f),m={};o.forEach(function(x){var k=x[key];m[k]=(m[k]||0)+x.net});return m}
function byCount(f,key){var o=q(Object.assign({},f,{ok:false})),m={};o.forEach(function(x){m[x[key]]=(m[x[key]]||0)+1});return m}
function products(f){var o=q(f),m={};o.forEach(function(x){x.items.forEach(function(it){var r=m[it[0]]||(m[it[0]]={id:it[0],units:0,net:0,cost:0,em:{},days:{}});r.units+=it[1];r.net+=it[1]*it[2];r.cost+=it[1]*(COST[it[0]]||0);r.em[x.em]=(r.em[x.em]||0)+it[1];r.days[x.d]=(r.days[x.d]||0)+it[1]})});
 return Object.keys(m).map(function(k){var r=m[k],ix=CAT.findIndex(function(p){return p.id==r.id}),best=Object.keys(r.em).sort(function(a,b){return r.em[b]-r.em[a]})[0],days=f.to-f.from+1,rate=r.units/days,st=stock[ix];
  var sp=[];for(var i=Math.max(f.from,f.to-27);i<=f.to;i++)sp.push(r.days[i]||0);
  return {id:r.id,p:CAT[ix],units:r.units,net:r.net,margin:r.net/VAT-r.cost,mpct:r.net?(r.net/VAT-r.cost)/(r.net/VAT)*100:0,bestEm:+best,stock:st,cover:rate?st/rate:Infinity,spark:sp}}).sort(function(a,b){return b.net-a.net})}
/* events (abandoned carts, camera analyses, reviews, wellness) filtered by the same bar */
function ev(list,f){return list.filter(function(x){return x.d>=f.from&&x.d<=f.to&&(f.em==null||f.em===''||x.em==+f.em)&&(f.dev==null||f.dev===''||x.dev==+f.dev)&&(!f.cat||(x.cat?(x.cat==f.cat||(f.cat==='skin'&&x.cat==='body')):!x.items||x.items.some(function(it){var p=JADY_CAT.byId(it[0]);return p&&(p.cat==f.cat||(f.cat==='skin'&&p.cat==='body'))})))})}
function people(a){var m={};a.forEach(function(x){m[x.who]=1});return Object.keys(m).length}
function evSeries(a,f){var b=f.to-f.from>120?7:1,v=[],l=[],t=[];for(var k=0;k*b<=f.to-f.from;k++){v.push(0);l.push(dlabel(f.from+k*b));t.push(b>1?dlabel(f.from+k*b)+' – '+dlabel(Math.min(f.to,f.from+k*b+b-1)):dlabel(f.from+k*b))}a.forEach(function(x){v[Math.floor((x.d-f.from)/b)]++});return {values:v,labels:l,tips:t}}
function heat(f){var o=q(f),g=[];for(var w=0;w<7;w++){g.push(new Array(24).fill(0))}o.forEach(function(x){g[dateOf(x.d).getUTCDay()][x.h]++});return g}
function funnel(f){var a=[0,0,0,0,0];for(var i=f.from;i<=f.to;i++){var d=daily[i];a[0]+=d.started;a[1]+=d.completed;a[2]+=d.viewed;a[3]+=d.added;a[4]+=d.consBought}return a}
function cohorts(){/* monthly first-purchase cohorts, % returning in month +k */
 var mons=12,res=[],firstM={},act={};orders.forEach(function(o){var d=dateOf(o.d),mi=(d.getUTCFullYear()-2025)*12+d.getUTCMonth();if(firstM[o.cust]==null)firstM[o.cust]=mi;var key=o.cust+'_'+mi;act[key]=1});
 var size={},ret={};Object.keys(firstM).forEach(function(c){var m0=firstM[c];size[m0]=(size[m0]||0)+1});
 Object.keys(act).forEach(function(k){var p=k.split('_'),c=p[0],mi=+p[1],m0=firstM[c],dk=mi-m0;if(dk>0){var kk=m0+'_'+dk;ret[kk]=(ret[kk]||0)+1}});
 var last=23;for(var m0=last-mons+1;m0<=last;m0++){var row=[];for(var k=1;k<=6;k++){row.push(m0+k>last?null:+(((ret[m0+'_'+k]||0)/(size[m0]||1))*100).toFixed(1))}res.push({m:m0,size:size[m0]||0,row:row})}return res}
function monthly(fn){var out=[],labels=[];for(var m=0;m<12;m++){var y=2026,mo=m,a=Date.UTC(y,mo,1),b=Date.UTC(y,mo+1,1);var i0=Math.round((a-(END-(DAYS-1)*DAY))/DAY),i1=Math.min(DAYS-1,Math.round((b-(END-(DAYS-1)*DAY))/DAY)-1);out.push(fn(i0,i1,m));labels.push(new Date(a).toLocaleDateString(L()?'en-GB':'ar-AE-u-nu-latn',{month:'short',timeZone:'UTC'}))}return {values:out,labels:labels}}
function csv(rows){return rows.map(function(r){return r.map(function(c){c=String(c==null?'':c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')}).join('\n')}
function download(name,rows){var b=new Blob(['\ufeff'+csv(rows)],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
var aed=function(v){return L()?'AED '+Math.round(v).toLocaleString('en-US'):Math.round(v).toLocaleString('en-US')+' د.إ'};
window.JD={carts:carts,cams:cams,revs:revs,wells:wells,ev:ev,people:people,evSeries:evSeries,orders:orders,daily:daily,stock:stock,EM:EM,EMW:EMW,SRC:SRC,DEV:DEV,ST:ST,DAYS:DAYS,dateOf:dateOf,dlabel:dlabel,nm:nm,range:range,q:q,kpis:kpis,series:series,by:by,byCount:byCount,products:products,heat:heat,funnel:funnel,cohorts:cohorts,monthly:monthly,download:download,aed:aed,R:R};
})();
