/* JADY v2 — admin analytics. One filter bar (period · compare · emirate · device · category ·
   saved view · CSV export) drives every panel on the page. Panels per page are defined in PAGES.
   Data: window.JD (sample, seeded). Charts: window.JC. */
(function(){
var host=document.querySelector('[data-dash]');if(!host||!window.JD||!window.JC)return;
var ar=document.documentElement.lang==='ar',T=function(a,e){return ar?a:e},page=host.getAttribute('data-dash'),C=JC.C;
var KEY='jady.adm.'+page,st={p:'d30',cmp:true,em:'',dev:'',cat:'',m:'net'};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
var aed=JD.aed,pct=function(v){return (v||0).toFixed(1)+'%'},n0=JC.fmtN;
function E(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function delta(cur,prev,inv){if(!prev)return '<span class="fl">—</span>';var d=(cur-prev)/Math.abs(prev)*100,up=d>=0,good=inv?!up:up;
 return '<span class="'+(Math.abs(d)<.5?'fl':good?'up':'dn')+'">'+(up?'▲':'▼')+' '+Math.abs(d).toFixed(1)+'%</span><span class="fl">'+T('مقابل الفترة السابقة','vs previous period')+'</span>'}
function F(){var r=JD.range(st.p);return {from:r.from,to:r.to,prevFrom:r.prevFrom,prevTo:r.prevTo,n:r.n,em:st.em,dev:st.dev,cat:st.cat}}
function P(f){return Object.assign({},f,{from:f.prevFrom,to:f.prevTo})}
function rangeText(f){return JD.dlabel(f.from)+' – '+JD.dlabel(f.to)+' 2026'+(st.cmp?' · '+T('مقارنة بـ ','compared with ')+JD.dlabel(f.prevFrom)+' – '+JD.dlabel(f.prevTo):'')}

/* ---------- filter bar ---------- */
var PR=[['d7',T('7 أيام','7 days')],['d30',T('30 يومًا','30 days')],['d90',T('90 يومًا','90 days')],['m12',T('12 شهرًا','12 months')],['ytd',T('منذ بداية العام','Year to date')]];
var bar=E('<div class="fbar" role="region" aria-label="'+T('فلاتر التحليلات','Analytics filters')+'"><div class="grow"><div class="seg" role="group" aria-label="'+T('الفترة','Period')+'">'+PR.map(function(p){return '<button type="button" data-p="'+p[0]+'" aria-pressed="'+(st.p===p[0])+'">'+p[1]+'</button>'}).join('')+'</div>'+
 '<label class="cmp"><input type="checkbox" id="cmp" '+(st.cmp?'checked':'')+'> '+T('مقارنة بالفترة السابقة','Compare to previous period')+'</label></div>'+
 '<div class="grow"><label class="sr" for="fem">'+T('الإمارة','Emirate')+'</label><select id="fem"><option value="">'+T('كل الإمارات','All emirates')+'</option>'+JD.EM.map(function(e,i){return '<option value="'+i+'"'+(st.em===String(i)?' selected':'')+'>'+JD.nm(e)+'</option>'}).join('')+'</select>'+
 '<label class="sr" for="fdev">'+T('الجهاز','Device')+'</label><select id="fdev"><option value="">'+T('كل الأجهزة','All devices')+'</option>'+JD.DEV.map(function(e,i){return '<option value="'+i+'"'+(st.dev===String(i)?' selected':'')+'>'+JD.nm(e)+'</option>'}).join('')+'</select>'+
 '<label class="sr" for="fcat">'+T('القسم','Category')+'</label><select id="fcat"><option value="">'+T('كل الأقسام','All categories')+'</option><option value="skin"'+(st.cat==='skin'?' selected':'')+'>'+T('العناية بالبشرة','Skincare')+'</option><option value="hair"'+(st.cat==='hair'?' selected':'')+'>'+T('العناية بالشعر','Haircare')+'</option></select>'+
 '<button type="button" class="btn sm" id="fsave">'+T('حفظ العرض','Save view')+'</button><button type="button" class="btn p sm" id="fexp">'+T('تصدير CSV','Export CSV')+'</button></div></div>');
host.appendChild(bar);
if(page==='camera'||page==='wellness'){st.cat='';bar.querySelector('#fcat').remove();}
var info=E('<p class="range" aria-live="polite"></p>');host.appendChild(info);
var body=E('<div class="dash"></div>');host.appendChild(body);
host.appendChild(E('<p class="sample">'+T('كل الأرقام هنا بيانات تجريبية مولّدة للعرض، وستُستبدل بواجهة التحليلات (استعلامات معتمدة فقط، دون بيانات شخصية).','Every figure here is generated sample data for the demo; it will be replaced by the Analytics API (allowlisted queries only, no personal data).')+'</p>'));
bar.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(b){st.p=b.dataset.p;bar.querySelectorAll('[data-p]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()}});
bar.querySelector('#cmp').addEventListener('change',function(e){st.cmp=e.target.checked;draw()});
['fem','fdev','fcat'].forEach(function(id){var fl=bar.querySelector('#'+id);if(fl)fl.addEventListener('change',function(e){st[{fem:'em',fdev:'dev',fcat:'cat'}[id]]=e.target.value;draw()})});
bar.querySelector('#fsave').addEventListener('click',function(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}window.JADY&&JADY.toast(T('حُفظ هذا العرض لهذه الصفحة على هذا الجهاز','View saved for this page on this device'))});
var EXPORT=null;bar.querySelector('#fexp').addEventListener('click',function(){if(EXPORT){var f=F();JD.download('jady-'+page+'-'+st.p+'.csv',EXPORT());window.JADY&&JADY.toast(T('بدأ تنزيل الملف','Download started'))}});

/* ---------- building blocks ---------- */
function pan(cls,title,hint){var s=E('<section class="card pan '+cls+'"><header><h2>'+title+'</h2>'+(hint?'<span class="hint">'+hint+'</span>':'')+'</header><div class="pb"></div></section>');return s}
function grid(){var g=E('<div class="dgrid"></div>');body.appendChild(g);return g}
function tiles(list,onPick){var w=E('<div class="kgrid'+(list.length===7?' k7':'')+'"></div>');list.forEach(function(k){var t=E('<div class="card kt" role="button" tabindex="0" aria-pressed="'+(st.m===k.key)+'"><span class="kl">'+k.label+(k.tag?'<span>'+k.tag+'</span>':'')+'</span><span class="kv">'+k.fmt(k.cur)+'</span><span class="kd">'+(st.cmp&&k.prev!=null?delta(k.cur,k.prev,k.inv):'&nbsp;')+'</span><div class="sp"></div></div>');
  if(k.spark)JC.spark(t.querySelector('.sp'),k.spark,k.color||C.s1);else t.querySelector('.sp').remove();
  if(onPick&&k.key){var go=function(){st.m=k.key;onPick(k)};t.addEventListener('click',go);t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})}else{t.removeAttribute('role');t.removeAttribute('tabindex');t.removeAttribute('aria-pressed')}
  w.appendChild(t)});body.appendChild(w);return w}
function insight(box,txt){box.appendChild(E('<p class="insight">'+txt+'</p>'))}
function bucketKPI(f,fn){var b=f.to-f.from>120?7:1,out=[];for(var s=f.from;s<=f.to;s+=b){out.push(fn(Object.assign({},f,{from:s,to:Math.min(f.to,s+b-1)})))}return out}
function emShare(f){var m=JD.by(f,'em'),tot=0;Object.keys(m).forEach(function(k){tot+=m[k]});return {m:m,tot:tot}}
var WD=ar?['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var HRS=[];for(var h=0;h<24;h++)HRS.push(String(h).padStart(2,'0'));
function thumb(p){return '<span class="thumb"><img src="assets/v2/img/p'+p.id+'.webp" alt="" loading="lazy"></span>'}

/* ---------- shared panels ---------- */
function trendPanel(g,f,metrics,cls){var s=pan(cls||'c12','','');g.appendChild(s);var head=s.querySelector('header'),hb=s.querySelector('.pb');
 function d(){var m=metrics.find(function(x){return x.key===st.m})||metrics[0];head.innerHTML='<h2>'+m.label+' '+T('عبر الزمن','over time')+'</h2><span class="hint">'+(f.to-f.from>120?T('تجميع أسبوعي','Weekly totals'):T('قيم يومية','Daily values'))+'</span>';
  var cur=m.series(f),ser=[{name:T('الفترة الحالية','This period'),values:cur.values,color:C.s1,area:true}];
  if(st.cmp){var pv=m.series(P(f));ser.push({name:T('الفترة السابقة','Previous period'),values:pv.values.slice(0,cur.values.length),color:C.ghost,ghost:true})}
  JC.line(hb,{series:ser,labels:cur.labels,tipLabels:cur.tips,fmt:m.fmt,fmtAxis:m.axis,label:m.label})}
 d();return d}
function emirates(g,f,cls){var s=pan(cls||'c6',T('المبيعات حسب الإمارة','Sales by emirate'),T('صافي المبيعات وحصة كل إمارة','Net sales and share'));g.appendChild(s);var b=s.querySelector('.pb'),es=emShare(Object.assign({},f,{em:''})),pv=emShare(Object.assign({},P(f),{em:''}));
 var items=JD.EM.map(function(e,i){var v=es.m[i]||0,p=pv.m[i]||0;return {label:JD.nm(e),value:v,sub:pct(v/(es.tot||1)*100)+(st.cmp&&p?' · '+((v-p)/p*100>=0?'▲ ':'▼ ')+Math.abs((v-p)/p*100).toFixed(1)+'%':''),i:i}}).sort(function(a,b){return b.value-a.value});
 JC.bars(b,{items:items,fmt:aed,onPick:function(it){st.em=String(it.i);bar.querySelector('#fem').value=st.em;draw()}});
 var top=items[0];insight(b,T('الإمارة الأعلى مبيعًا: '+top.label+' بحصة '+top.sub.split(' ·')[0]+'. الضغط على أي إمارة لتصفية الصفحة كلها.','Top emirate: '+top.label+' with '+top.sub.split(' ·')[0]+' of net sales. Click any emirate to filter the whole page.'))}
function heatPanel(g,f,cls){var s=pan(cls||'c6',T('أوقات الطلب','When orders happen'),T('عدد الطلبات حسب اليوم والساعة (توقيت دبي)','Orders by weekday and hour (Dubai time)'));g.appendChild(s);var b=s.querySelector('.pb'),h=JD.heat(f);
 var order=[1,2,3,4,5,6,0];JC.heat(b,{rows:order.map(function(i){return WD[i]}),cols:HRS,values:order.map(function(i){return h[i]}),colEvery:3,rowW:'72px'});
 var best=[0,0,0];h.forEach(function(r,wi){r.forEach(function(v,hi){if(v>best[0])best=[v,wi,hi]})});
 insight(b,T('الذروة: '+WD[best[1]]+' الساعة '+HRS[best[2]]+':00. أنسب وقت لرسائل العناية والحملات قبلها بساعة.','Peak: '+WD[best[1]]+' at '+HRS[best[2]]+':00. Schedule care messages and campaigns an hour before.'))}
function funnelPanel(g,f,cls){var s=pan(cls||'c6',T('مسار الاستشارة الذكية','AI consultation funnel'),T('من بدء الاستشارة حتى الشراء','From start to purchase'));g.appendChild(s);var b=s.querySelector('.pb'),a=JD.funnel(f);
 JC.funnel(b,{steps:[{label:T('بدأت الاستشارة','Started'),value:a[0]},{label:T('أكملت الأسئلة','Completed'),value:a[1]},{label:T('شاهدت الروتين','Viewed routine'),value:a[2]},{label:T('أضافت للحقيبة','Added to bag'),value:a[3]},{label:T('اشترت','Purchased'),value:a[4]}]});
 var drop=[[0,1],[1,2],[2,3],[3,4]].map(function(p){return [p,1-a[p[1]]/a[p[0]]]}).sort(function(x,y){return y[1]-x[1]})[0];
 var names=[T('البدء','start'),T('الإكمال','completion'),T('عرض الروتين','routine view'),T('الإضافة للحقيبة','add to bag'),T('الشراء','purchase')];
 insight(b,T('أكبر فقد بين '+names[drop[0][0]]+' و'+names[drop[0][1]]+' ('+pct(drop[1]*100)+').','Biggest drop between '+names[drop[0][0]]+' and '+names[drop[0][1]]+' ('+pct(drop[1]*100)+').'))}
function marginNote(){body.appendChild(E('<p class="mut" style="font-size:12px">'+T('هامش الربح = صافي المبيعات دون الضريبة − تكلفة المنتجات. التكلفة هنا افتراضية حتى استلام تكلفة كل منتج. يظهر لمن لديه صلاحية عرض الهامش فقط، ولا يدخل في نسبة المطابقة.','Gross margin = net sales excluding VAT − product cost. Costs are placeholders until real unit costs arrive. Visible only with the view-margin permission; never part of the match score.')+'</p>'))}
function productsTable(g,f,cls,limit){var s=pan(cls||'c12',T('أداء المنتجات','Product performance'),T('مرتبة حسب صافي المبيعات · الأرقام قبل خصم الطلب · التغطية = المخزون ÷ متوسط البيع اليومي','Ranked by net sales · before order discounts · cover = stock ÷ average daily units'));g.appendChild(s);var b=s.querySelector('.pb'),rows=JD.products(f).slice(0,limit||10);
 b.innerHTML='<div class="scroll" tabindex="0"><table class="tbl dtbl"><thead><tr><th>'+T('المنتج','Product')+'</th><th>'+T('الوحدات','Units')+'</th><th>'+T('صافي المبيعات','Net sales')+'</th><th>'+T('هامش الربح','Gross margin')+'</th><th>'+T('الإمارة الأعلى','Top emirate')+'</th><th>'+T('المخزون','Stock')+'</th><th>'+T('التغطية','Cover')+'</th><th class="spk">'+T('آخر 28 يومًا','Last 28 days')+'</th></tr></thead><tbody>'+
 rows.map(function(r){var c=r.cover,cs=r.stock===0?['#A32E24',T('نفد','Out')]:c<14?['#8A5A00',Math.round(c)+T(' يومًا',' days')]:['#1F6B45',c>365?'365+'+T(' يومًا',' days'):Math.round(c)+T(' يومًا',' days')];
  return '<tr><th scope="row" style="font-weight:400"><span class="pcell">'+thumb(r.p)+'<span><bdi>'+esc(r.p.n)+'</bdi><br><small class="mut">'+esc(r.p.b)+'</small></span></span></th><td>'+n0(r.units)+'</td><td>'+aed(r.net)+'</td><td>'+aed(r.margin)+'<br><small class="mut">'+pct(r.mpct)+'</small></td><td>'+JD.nm(JD.EM[r.bestEm])+'</td><td>'+n0(r.stock)+'</td><td><span class="cov"><i style="background:'+cs[0]+'"></i>'+cs[1]+'</span></td><td class="spk"><div data-sp="'+r.spark.join(',')+'"></div></td></tr>'}).join('')+'</tbody></table></div>';
 b.querySelectorAll('[data-sp]').forEach(function(x){JC.spark(x,x.dataset.sp.split(',').map(Number),C.s1)});
 return rows}

/* ---------- pages ---------- */
var PAGES={};
PAGES.overview=function(f){var k=JD.kpis(f),p=JD.kpis(P(f));
 var M=[{key:'net',label:T('صافي المبيعات','Net sales'),fmt:aed,axis:JC.short,series:function(x){return JD.series(x,'net')}},{key:'margin',label:T('هامش الربح','Gross margin'),fmt:aed,axis:JC.short,series:function(x){return JD.series(x,'margin')}},{key:'orders',label:T('الطلبات','Orders'),fmt:n0,series:function(x){return JD.series(x,'orders')}}];
 var sN=JD.series(f,'net').values,sO=JD.series(f,'orders').values,redraw;
 tiles([{key:'net',label:M[0].label,cur:k.net,prev:p.net,fmt:aed,spark:sN},{key:'margin',label:M[1].label,tag:pct(k.mpct),cur:k.margin,prev:p.margin,fmt:aed,spark:JD.series(f,'margin').values,color:C.s5},{key:'orders',label:M[2].label,cur:k.orders,prev:p.orders,fmt:n0,spark:sO,color:C.s2},
  {label:T('متوسط قيمة الطلب','Average order value'),cur:k.aov,prev:p.aov,fmt:aed},{label:T('معدل التحويل','Conversion rate'),cur:k.cr,prev:p.cr,fmt:pct,tag:T('طلبات ÷ زيارات','orders ÷ sessions')},
  {label:T('العملاء العائدون','Returning customers'),cur:k.returning,prev:p.returning,fmt:pct},{label:T('من الاستشارة للشراء','Consultation → purchase'),cur:k.consConv,prev:p.consConv,fmt:pct}],function(){body.querySelectorAll('.kt').forEach(function(t,i){t.setAttribute('aria-pressed',i===Math.max(0,['net','margin','orders'].indexOf(st.m)))});redraw()});
 marginNote();var g=grid();redraw=trendPanel(g,f,M,'c12');
 var g2=grid();emirates(g2,f,'c6');heatPanel(g2,f,'c6');
 var g3=grid();var rows=productsTable(g3,f,'c12',8);
 var g4=grid();funnelPanel(g4,f,'c6');
 var s=pan('c6',T('مصادر الزيارات والأجهزة','Traffic sources & devices'),T('حصة صافي المبيعات','Share of net sales'));g4.appendChild(s);var b=s.querySelector('.pb');
 var src=JD.by(f,'src'),dev=JD.by(f,'dev');var a=E('<div></div>'),c=E('<div style="margin-top:18px"></div>');b.appendChild(a);b.appendChild(c);
 JC.stack(a,{items:JD.SRC.map(function(x,i){return {label:JD.nm(x),value:src[i]||0}}),fmt:aed});JC.stack(c,{items:JD.DEV.map(function(x,i){return {label:JD.nm(x),value:dev[i]||0,color:[C.s1,C.s2][i]}}),fmt:aed});
 alerts(grid(),f);
 EXPORT=function(){return [[T('المنتج','Product'),T('العلامة','Brand'),T('الوحدات','Units'),T('صافي المبيعات','Net sales (AED)'),T('هامش الربح','Gross margin (AED)'),T('نسبة الهامش','Margin %'),T('الإمارة الأعلى','Top emirate'),T('المخزون','Stock'),T('أيام التغطية','Days of cover')]].concat(JD.products(f).map(function(r){return [r.p.n,r.p.b,r.units,Math.round(r.net),Math.round(r.margin),r.mpct.toFixed(1),JD.nm(JD.EM[r.bestEm]),r.stock,isFinite(r.cover)?Math.round(r.cover):'']}))}};
function alerts(g,f){var s=pan('c12',T('تنبيهات المخزون','Stock alerts'),T('تُرسل خارج اللوحة عبر البريد والإشعارات حسب القواعد المعتمدة','Sent outside the dashboard by email and push, per approved rules'));g.appendChild(s);var b=s.querySelector('.pb');
 var rows=JD.products(Object.assign({},f,{em:'',dev:'',cat:''})).filter(function(r){return r.stock===0||r.cover<14}).sort(function(a,b){return a.cover-b.cover});
 b.innerHTML=rows.length?rows.map(function(r){return '<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;border-top:1px solid var(--ln);padding-top:10px"><span class="pcell">'+thumb(r.p)+'</span><div><p style="font-size:14px"><bdi>'+esc(r.p.n)+'</bdi> · <span class="av '+(r.stock?'lim':'bad')+'">'+(r.stock?T('منخفض','Low'):T('نفد','Out of stock'))+'</span></p><p class="mut" style="font-size:12px">'+(r.stock?T('المخزون '+r.stock+' · يكفي نحو '+Math.round(r.cover)+' يومًا بمعدل البيع الحالي','Stock '+r.stock+' · about '+Math.round(r.cover)+' days at the current rate'):T('بيع '+r.units+' وحدة في الفترة · ويظهر للعملاء البديل الأقرب في الروتين','Sold '+r.units+' units this period · shoppers see the nearest alternative in their routine'))+'</p></div><button class="btn sm" data-ack>'+T('تأكيد الاطلاع','Acknowledge')+'</button></div>'}).join(''):'<p class="empty-v">'+T('لا تنبيهات','No alerts')+'</p>';
 b.querySelectorAll('[data-ack]').forEach(function(x){x.addEventListener('click',function(){x.textContent=T('تم الاطلاع','Acknowledged');x.disabled=true})})}

PAGES.products=function(f){var rows=JD.products(f),k=JD.kpis(f),p=JD.kpis(P(f));
 var out=JD.stock.filter(function(s){return s===0}).length,low=rows.filter(function(r){return r.stock>0&&r.cover<14}).length;
 tiles([{label:T('الوحدات المباعة','Units sold'),cur:k.units,prev:p.units,fmt:n0},{label:T('صافي المبيعات','Net sales'),cur:k.net,prev:p.net,fmt:aed},{label:T('هامش الربح','Gross margin'),tag:pct(k.mpct),cur:k.margin,prev:p.margin,fmt:aed},{label:T('منتجات نفدت','Out of stock'),cur:out,fmt:n0},{label:T('تغطية أقل من 14 يومًا','Under 14 days of cover'),cur:low,fmt:n0}]);marginNote();
 var g=grid();var s=pan('c6',T('الأعلى مبيعًا','Best sellers'),T('صافي المبيعات','Net sales'));g.appendChild(s);
 JC.bars(s.querySelector('.pb'),{items:rows.slice(0,8).map(function(r){return {label:r.p.n,value:r.net,img:'assets/v2/img/p'+r.p.id+'.webp',sub:n0(r.units)+T(' وحدة',' units')}}),fmt:aed});
 var s2=pan('c6',T('أيام التغطية','Days of cover'),T('الأقل أولًا · برتقالي أقل من 14 يومًا','Lowest first · copper under 14 days'));g.appendChild(s2);
 var cv=rows.filter(function(r){return isFinite(r.cover)}).sort(function(a,b){return a.cover-b.cover}).slice(0,8);
 JC.bars(s2.querySelector('.pb'),{items:cv.map(function(r){return {label:r.p.n,value:Math.round(r.cover),img:'assets/v2/img/p'+r.p.id+'.webp',color:r.cover<14?C.s3:C.s1,sub:T('المخزون ','Stock ')+r.stock}}),fmt:function(v){return v+T(' يومًا',' days')}});
 var g2=grid();var s3=pan('c6',T('المبيعات حسب القسم','Sales by category'),'');g2.appendChild(s3);var cat={};rows.forEach(function(r){var c=r.p.cat;cat[c]=(cat[c]||0)+r.net});
 JC.stack(s3.querySelector('.pb'),{items:[['skin',T('العناية بالبشرة','Skincare')],['hair',T('العناية بالشعر','Haircare')],['body',T('الجسم','Body')]].map(function(c){return {label:c[1],value:cat[c[0]]||0}}),fmt:aed});
 var s4=pan('c6',T('المبيعات حسب العلامة','Sales by brand'),T('للمتابعة فقط · الترتيب في الاستشارة محايد دون هامش','For monitoring only · consultation ranking stays neutral, no margin'));g2.appendChild(s4);var br={};rows.forEach(function(r){br[r.p.b]=(br[r.p.b]||0)+r.net});
 JC.bars(s4.querySelector('.pb'),{items:Object.keys(br).map(function(k){return {label:k,value:br[k]}}).sort(function(a,b){return b.value-a.value}),fmt:aed,color:C.s2});
 productsTable(grid(),f,'c12',18);
 EXPORT=function(){return [[T('المنتج','Product'),T('الوحدات','Units'),T('صافي المبيعات','Net sales'),T('هامش الربح','Gross margin'),T('نسبة الهامش','Margin %'),T('المخزون','Stock'),T('أيام التغطية','Days of cover')]].concat(rows.map(function(r){return [r.p.n,r.units,Math.round(r.net),Math.round(r.margin),r.mpct.toFixed(1),r.stock,isFinite(r.cover)?Math.round(r.cover):'']}))}};

PAGES.orders=function(f){var k=JD.kpis(f),p=JD.kpis(P(f)),all=JD.byCount(f,'st'),pall=JD.byCount(P(f),'st'),tot=0,ptot=0;Object.keys(all).forEach(function(x){tot+=all[x]});Object.keys(pall).forEach(function(x){ptot+=pall[x]});
 var cr=(all[3]||0)/(tot||1)*100,pcr=(pall[3]||0)/(ptot||1)*100,rr=(all[4]||0)/(tot||1)*100,prr=(pall[4]||0)/(ptot||1)*100,ipo=k.units/(k.orders||1),pipo=p.units/(p.orders||1);
 var M=[{key:'orders',label:T('الطلبات','Orders'),fmt:n0,series:function(x){return JD.series(x,'orders')}}];st.m='orders';
 tiles([{label:T('الطلبات','Orders'),cur:k.orders,prev:p.orders,fmt:n0,spark:JD.series(f,'orders').values,color:C.s2},{label:T('متوسط قيمة الطلب','Average order value'),cur:k.aov,prev:p.aov,fmt:aed},{label:T('قطع لكل طلب','Items per order'),cur:ipo,prev:pipo,fmt:function(v){return v.toFixed(2)}},{label:T('نسبة الإلغاء','Cancellation rate'),cur:cr,prev:pcr,fmt:pct,inv:true},{label:T('نسبة الإرجاع','Return rate'),cur:rr,prev:prr,fmt:pct,inv:true}]);
 var g=grid();trendPanel(g,f,M,'c8');
 var s=pan('c4',T('حالة الطلبات','Order status'),T('كل الطلبات في الفترة','All orders in the period'));g.appendChild(s);
 JC.stack(s.querySelector('.pb'),{items:JD.ST.map(function(x,i){return {label:JD.nm(x),value:all[i]||0,color:[C.s1,C.s2,C.s5,'#A32E24',C.s4][i]}})});
 var g2=grid();heatPanel(g2,f,'c7');
 var s2=pan('c5',T('الطلبات حسب الجهاز','Orders by device'),'');g2.appendChild(s2);var ser=JD.series(f,'orders'),b=ser.bucket,mob=[],desk=[];
 for(var i=0;i<ser.values.length;i++){var ff=Object.assign({},f,{from:f.from+i*b,to:Math.min(f.to,f.from+i*b+b-1)});var m=JD.byCount(ff,'dev');mob.push(m[0]||0);desk.push(m[1]||0)}
 JC.columns(s2.querySelector('.pb'),{labels:ser.labels,tipLabels:ser.tips,series:[{name:JD.nm(JD.DEV[0]),values:mob,color:C.s1},{name:JD.nm(JD.DEV[1]),values:desk,color:C.s2}]});
 emirates(grid(),f,'c12');
 EXPORT=function(){var o=JD.q(Object.assign({},f,{ok:false}));return [[T('اليوم','Date'),T('الساعة','Hour'),T('الإمارة','Emirate'),T('الجهاز','Device'),T('الحالة','Status'),T('القطع','Items'),T('الصافي','Net (AED)')]].concat(o.map(function(x){return [JD.dateOf(x.d).toISOString().slice(0,10),x.h,JD.nm(JD.EM[x.em]),JD.nm(JD.DEV[x.dev]),JD.nm(JD.ST[x.st]),x.items.length,Math.round(x.net)]}))}};

PAGES.customers=function(f){var k=JD.kpis(f),p=JD.kpis(P(f)),o=JD.q(f),newC={},retC={};o.forEach(function(x){(x.ret?retC:newC)[x.cust]=1});var nn=Object.keys(newC).length;
 tiles([{label:T('العملاء المشترون','Customers who bought'),cur:k.customers,prev:p.customers,fmt:n0},{label:T('عملاء جدد','New customers'),cur:nn,fmt:n0},{label:T('نسبة العملاء العائدين','Returning customers'),cur:k.returning,prev:p.returning,fmt:pct},{label:T('الإنفاق لكل عميل','Spend per customer'),cur:k.net/(k.customers||1),prev:p.net/(p.customers||1),fmt:aed},{label:T('طلبات لكل عميل','Orders per customer'),cur:k.orders/(k.customers||1),prev:p.orders/(p.customers||1),fmt:function(v){return v.toFixed(2)}}]);
 var g=grid();var s=pan('c6',T('الطلبات: أول طلب وطلب متكرر','Orders: first-time vs repeat'),T('كل طلب يُحسب مرة واحدة · المجموع = إجمالي الطلبات','Each order counts once · the two add up to all orders'));g.appendChild(s);var ser=JD.series(f,'orders'),b=ser.bucket,nw=[],rt=[];
 for(var i=0;i<ser.values.length;i++){var lo=f.from+i*b,hi=Math.min(f.to,lo+b-1),a=0,r=0;o.forEach(function(x){if(x.d>=lo&&x.d<=hi){x.ret?r++:a++}});nw.push(a);rt.push(r)}
 JC.columns(s.querySelector('.pb'),{labels:ser.labels,tipLabels:ser.tips,series:[{name:T('أول طلب للعميل','First order'),values:nw,color:C.s2},{name:T('من عميل سابق','Repeat order'),values:rt,color:C.s1}]});
 insight(s.querySelector('.pb'),T('الرقمان منفصلان: «أول طلب» لعميل يشتري لأول مرة، و«من عميل سابق» لعميل اشترى من قبل.','The two figures are separate: “first order” is from someone buying for the first time, “repeat order” is from someone who bought before.'));
 var s2=pan('c6',T('الاحتفاظ بالعملاء (شرائح شهرية)','Retention by monthly cohort'),T('٪ من كل شريحة اشترت مرة أخرى بعد شهر 1…6','% of each first-purchase month that bought again in month 1…6'));g.appendChild(s2);
 var co=JD.cohorts(),mn=function(m){var d=new Date(Date.UTC(2025,m,1));return d.toLocaleDateString(ar?'ar-AE-u-nu-latn':'en-GB',{month:'short',year:'2-digit',timeZone:'UTC'})};
 JC.heat(s2.querySelector('.pb'),{rows:co.map(function(c){return mn(c.m)+' · '+n0(c.size)}),cols:[1,2,3,4,5,6].map(function(x){return T('ش','M')+x}),values:co.map(function(c){return c.row}),fmt:function(v){return v.toFixed(0)+'%'},showValues:true,rowW:'118px'});
 var g2=grid();var s3=pan('c6',T('مصادر العملاء','Where customers come from'),T('حصة صافي المبيعات','Share of net sales'));g2.appendChild(s3);var src=JD.by(f,'src');
 JC.stack(s3.querySelector('.pb'),{items:JD.SRC.map(function(x,i){return {label:JD.nm(x),value:src[i]||0}}),fmt:aed});emirates(g2,f,'c6');
 cartPanels(f,k,p);
 EXPORT=function(){return [[T('الشريحة','Cohort'),T('الحجم','Size'),'M1','M2','M3','M4','M5','M6']].concat(co.map(function(c){return [mn(c.m),c.size].concat(c.row.map(function(v){return v==null?'':v}))}))}};

/* abandoned carts: a cart with products and no order within 24 hours of its last change */
function cartPanels(f,k,p){var c=JD.ev(JD.carts,f),pc=JD.ev(JD.carts,P(f)),sum=function(a){return a.reduce(function(s,x){return s+x.val},0)};
 body.appendChild(E('<h2 id="carts" style="font-size:22.4px;margin-top:8px">'+T('السلات المتروكة','Abandoned carts')+'</h2>'));
 body.appendChild(E('<p class="mut" style="font-size:12px">'+T('سلة فيها منتجات ولم يتبعها طلب خلال 24 ساعة من آخر تعديل. المدة مقترحة وقابلة للضبط. الزائر دون حساب يُحسب مرة لكل متصفح، دون بيانات شخصية.','A cart with products and no order within 24 hours of its last change. The window is a proposal and configurable. A guest counts once per browser, with no personal data.')+'</p>'));
 var rate=c.length/((c.length+k.orders)||1)*100,prate=pc.length/((pc.length+p.orders)||1)*100;
 tiles([{label:T('أضافوا للسلة ولم يشتروا','Added to cart, didn’t buy'),cur:JD.people(c),prev:JD.people(pc),fmt:n0,inv:true},{label:T('نسبة ترك السلة','Cart abandonment rate'),cur:rate,prev:prate,fmt:pct,inv:true,tag:T('من كل السلات','of all carts')},{label:T('قيمة السلات المتروكة','Value left in carts'),cur:sum(c),prev:sum(pc),fmt:aed,inv:true},{label:T('متوسط السلة المتروكة','Average abandoned cart'),cur:sum(c)/(c.length||1),prev:sum(pc)/(pc.length||1),fmt:aed}]);
 var g=grid(),s=pan('c12',T('السلات المتروكة عبر الزمن','Abandoned carts over time'),'');g.appendChild(s);var v=JD.evSeries(c,f),ser=[{name:T('الفترة الحالية','This period'),values:v.values,color:C.s3,area:true}];
 if(st.cmp)ser.push({name:T('الفترة السابقة','Previous period'),values:JD.evSeries(pc,P(f)).values.slice(0,v.values.length),color:C.ghost,ghost:true});
 JC.line(s.querySelector('.pb'),{series:ser,labels:v.labels,tipLabels:v.tips,fmt:n0});
 var g2=grid(),s2=pan('c6',T('أكثر المنتجات بقاءً في السلات','Products most often left behind'),T('عدد السلات','Carts'));g2.appendChild(s2);var m={};c.forEach(function(x){x.items.forEach(function(it){m[it[0]]=(m[it[0]]||0)+1})});
 JC.bars(s2.querySelector('.pb'),{items:Object.keys(m).map(function(id){var q=JADY_CAT.byId(id);return {label:q.n,value:m[id],img:'assets/v2/img/p'+id+'.webp'}}).sort(function(a,b){return b.value-a.value}).slice(0,6),fmt:n0,color:C.s3});
 var s3=pan('c6',T('آخر خطوة قبل المغادرة','Last step before leaving'),T('عدد السلات','Carts'));g2.appendChild(s3);var sg=[0,0,0,0];c.forEach(function(x){sg[x.stage]++});
 JC.bars(s3.querySelector('.pb'),{items:[T('صفحة السلة','Cart page'),T('تسجيل الدخول','Sign-in'),T('العنوان والتوصيل','Address & delivery'),T('الدفع','Payment')].map(function(l,i){return {label:l,value:sg[i],sub:pct(sg[i]/(c.length||1)*100)}}),fmt:n0,color:C.s4})}

/* camera analysis: usage and service feedback only. No image, thumbnail or link to one exists here */
PAGES.camera=function(f){var a=JD.ev(JD.cams,f),pa=JD.ev(JD.cams,P(f)),ok=function(l){return l.filter(function(x){return x.ok})},fb=function(l){return l.filter(function(x){return x.fb!=null})},help=function(l){var r=fb(l);return r.filter(function(x){return x.fb===0}).length/(r.length||1)*100},af=fb(a),paf=fb(pa);
 tiles([{label:T('استخدموا الكاميرا','People who used the camera'),cur:JD.people(a),prev:JD.people(pa),fmt:n0},{label:T('عدد التحليلات','Analyses'),cur:a.length,prev:pa.length,fmt:n0},{label:T('تحليلات اكتملت','Completed analyses'),cur:ok(a).length/(a.length||1)*100,prev:ok(pa).length/(pa.length||1)*100,fmt:pct},{label:T('قالوا إنها ساعدتهم','Said it helped'),cur:help(a),prev:help(pa),fmt:pct,tag:T('من المقيّمين','of raters')},{label:T('عدد التقييمات','Ratings received'),cur:af.length,prev:paf.length,fmt:n0}]);
 var g=grid(),s=pan('c6',T('استخدام الكاميرا عبر الزمن','Camera use over time'),T('اكتمل ولم يكتمل','Completed and not completed'));g.appendChild(s);var x1=JD.evSeries(ok(a),f),x2=JD.evSeries(a.filter(function(x){return !x.ok}),f);
 JC.columns(s.querySelector('.pb'),{labels:x1.labels,tipLabels:x1.tips,series:[{name:T('اكتمل','Completed'),values:x1.values,color:C.s1},{name:T('لم يكتمل','Not completed'),values:x2.values,color:C.s3}]});
 var cnt=function(l,k,n){var r=[];for(var i=0;i<n;i++)r.push(0);l.forEach(function(x){if(x[k]!=null)r[x[k]]++});return r};
 var s2=pan('c6',T('هل ساعدك تحليل الصورة؟','Did the photo analysis help?'),T('إجابات العملاء','Customer answers'));g.appendChild(s2);var h=cnt(a,'fb',3);
 JC.stack(s2.querySelector('.pb'),{items:[T('نعم','Yes'),T('إلى حدٍّ ما','Somewhat'),T('لا','No')].map(function(l,i){return {label:l,value:h[i],color:[C.s5,C.s3,'#A32E24'][i]}})});
 var g2=grid(),s3=pan('c6',T('لماذا لم تساعد؟','Why it didn’t help'),T('ممن أجابوا «لا»','From those who said “No”'));g2.appendChild(s3);var w=cnt(a,'why',3);
 JC.bars(s3.querySelector('.pb'),{items:[T('النتيجة لا تشبه بشرتي','Result doesn’t match my skin'),T('لم تُضف جديدًا للاستبيان','Added nothing to the questions'),T('النتيجة غير واضحة','Result was unclear')].map(function(l,i){return {label:l,value:w[i]}}),fmt:n0,color:C.s4});
 var s4=pan('c6',T('أسباب عدم الاكتمال','Why analyses didn’t complete'),T('عدد المحاولات','Attempts'));g2.appendChild(s4);var fl=cnt(a,'fail',3);
 JC.bars(s4.querySelector('.pb'),{items:[T('إضاءة ضعيفة','Poor lighting'),T('الوجه غير ظاهر بالكامل','Face not fully visible'),T('انقطاع الاتصال','Connection lost')].map(function(l,i){return {label:l,value:fl[i]}}),fmt:n0,color:C.s3});
 EXPORT=function(){return [[T('اليوم','Date'),T('اكتمل','Completed'),T('لم يكتمل','Not completed')]].concat(x1.labels.map(function(l,i){return [l,x1.values[i],x2.values[i]]}))}};

PAGES.reviews=function(f){var a=JD.ev(JD.revs,f),pa=JD.ev(JD.revs,P(f)),pub=function(l){return l.filter(function(x){return x.st===1})},avg=function(l){return l.reduce(function(s,x){return s+x.star},0)/(l.length||1)},ap=pub(a),pp=pub(pa),wait=JD.revs.filter(function(x){return x.st===0}).length;
 tiles([{label:T('متوسط التقييم','Average rating'),cur:avg(ap),prev:avg(pp),fmt:function(v){return v.toFixed(2)+' / 5'}},{label:T('تقييمات وصلت','Reviews received'),cur:a.length,prev:pa.length,fmt:n0},{label:T('بانتظار المراجعة','Awaiting review'),cur:wait,fmt:n0,tag:T('الآن','now')},{label:T('رُفضت','Rejected'),cur:a.filter(function(x){return x.st===2}).length/(a.length||1)*100,prev:pa.filter(function(x){return x.st===2}).length/(pa.length||1)*100,fmt:pct,inv:true}]);
 var g=grid(),s=pan('c6',T('توزيع النجوم','Star distribution'),T('التقييمات المنشورة','Published reviews'));g.appendChild(s);
 JC.bars(s.querySelector('.pb'),{items:[5,4,3,2,1].map(function(n){var c=ap.filter(function(x){return x.star===n}).length;return {label:n+' ★',value:c,sub:pct(c/(ap.length||1)*100)}}),fmt:n0});
 var s2=pan('c6',T('الأقل تقييمًا','Lowest rated'),T('المتوسط من 5 · ثلاثة تقييمات فأكثر','Average out of 5 · three or more reviews'));g.appendChild(s2);var m={};ap.forEach(function(x){(m[x.id]=m[x.id]||[]).push(x)});
 var low=Object.keys(m).filter(function(k){return m[k].length>2}).map(function(k){return {label:JADY_CAT.byId(k).n,value:+avg(m[k]).toFixed(2),img:'assets/v2/img/p'+k+'.webp',sub:n0(m[k].length)+T(' تقييمًا',' reviews')}}).sort(function(x,y){return x.value-y.value}).slice(0,5);
 if(low.length)JC.bars(s2.querySelector('.pb'),{items:low,fmt:function(v){return v.toFixed(2)},color:C.s3});else s2.querySelector('.pb').innerHTML='<p class="empty-v">'+T('لا تقييمات كافية في هذه الفترة','Not enough reviews in this period')+'</p>';
 EXPORT=function(){return [[T('المنتج','Product'),T('التقييمات','Reviews'),T('المتوسط','Average')]].concat(Object.keys(m).map(function(k){return [JADY_CAT.byId(k).n,m[k].length,avg(m[k]).toFixed(2)]}))}};

PAGES.wellness=function(f){var a=JD.ev(JD.wells,f),pa=JD.ev(JD.wells,P(f)),u=JD.people(a),pu=JD.people(pa);
 tiles([{label:T('مشاركون نشطون','Active participants'),cur:u,prev:pu,fmt:n0},{label:T('أنشطة أُنجزت','Activities completed'),cur:a.length,prev:pa.length,fmt:n0},{label:T('أنشطة لكل مشارك','Activities per participant'),cur:a.length/(u||1),prev:pa.length/(pu||1),fmt:function(v){return v.toFixed(1)}}]);
 var g=grid(),s=pan('c6',T('الأنشطة المنجزة عبر الزمن','Completed activities over time'),'');g.appendChild(s);var v=JD.evSeries(a,f);JC.line(s.querySelector('.pb'),{series:[{name:T('أنشطة','Activities'),values:v.values,color:C.s5,area:true}],labels:v.labels,tipLabels:v.tips,fmt:n0});
 var s2=pan('c6',T('حسب نوع النشاط','By activity type'),'');g.appendChild(s2);var t=[0,0,0,0];a.forEach(function(x){t[x.type]++});
 JC.bars(s2.querySelector('.pb'),{items:[T('الحركة','Movement'),T('التهدئة','Calm'),T('التواصل','Connection'),T('التأمل','Reflection')].map(function(l,i){return {label:l,value:t[i],sub:pct(t[i]/(a.length||1)*100)}}),fmt:n0,color:C.s5});
 EXPORT=function(){return [[T('اليوم','Date'),T('أنشطة','Activities')]].concat(v.labels.map(function(l,i){return [l,v.values[i]]}))}};

PAGES.discounts=function(f){var o=JD.q(f),po=JD.q(P(f)),w=o.filter(function(x){return x.disc>0}),pw=po.filter(function(x){return x.disc>0}),avg=function(a){return a.length?a.reduce(function(s,x){return s+x.net},0)/a.length:0};
 var spend=w.reduce(function(s,x){return s+x.disc},0),pspend=pw.reduce(function(s,x){return s+x.disc},0),wo=o.filter(function(x){return !x.disc});
 tiles([{label:T('طلبات بخصم','Orders with a discount'),cur:w.length/(o.length||1)*100,prev:pw.length/(po.length||1)*100,fmt:pct},{label:T('قيمة الخصومات','Discount value'),cur:spend,prev:pspend,fmt:aed,inv:true},{label:T('متوسط الطلب بخصم','AOV with discount'),cur:avg(w),fmt:aed},{label:T('متوسط الطلب دون خصم','AOV without discount'),cur:avg(wo),fmt:aed}]);
 var g=grid();var s=pan('c8',T('قيمة الخصومات عبر الزمن','Discount value over time'),'');g.appendChild(s);var b=f.to-f.from>120?7:1,v=[],lab=[],tips=[];
 for(var d=f.from;d<=f.to;d+=b){var sm=0;w.forEach(function(x){if(x.d>=d&&x.d<d+b)sm+=x.disc});v.push(sm);lab.push(JD.dlabel(d));tips.push(JD.dlabel(d))}
 JC.line(s.querySelector('.pb'),{series:[{name:T('الخصومات','Discounts'),values:v,color:C.s3,area:true}],labels:lab,tipLabels:tips,fmt:aed,fmtAxis:JC.short});
 var s2=pan('c4',T('الطلبات بخصم حسب المصدر','Discounted orders by source'),'');g.appendChild(s2);var m={};w.forEach(function(x){m[x.src]=(m[x.src]||0)+1});
 JC.bars(s2.querySelector('.pb'),{items:JD.SRC.map(function(x,i){return {label:JD.nm(x),value:m[i]||0}}).sort(function(a,b){return b.value-a.value}),color:C.s3});
 EXPORT=function(){return [[T('اليوم','Date'),T('قيمة الخصومات','Discount value (AED)')]].concat(v.map(function(x,i){return [lab[i],x]}))}};

function monthlyGen(base,growth,noise){var r=[],v=base,sd=base;var rnd=function(){sd=(sd*16807)%2147483647;return sd/2147483647};for(var m=0;m<12;m++){v=v*(1+growth)+Math.round((rnd()-.5)*noise);r.push(Math.max(0,Math.round(v)))}return r}
var MON=JD.monthly(function(){return 0}).labels;
PAGES.subscriptions=function(f){var act=monthlyGen(410,.07,40),nw=act.map(function(v,i){return Math.round(v*.16+(i===10?60:0))}),cx=act.map(function(v){return Math.round(v*.055)}),last=act.length-1;
 tiles([{label:T('اشتراكات نشطة','Active subscriptions'),cur:act[last],prev:act[last-1],fmt:n0,spark:act},{label:T('جديدة هذا الشهر','New this month'),cur:nw[last],prev:nw[last-1],fmt:n0},{label:T('أُلغيت هذا الشهر','Cancelled this month'),cur:cx[last],prev:cx[last-1],fmt:n0,inv:true},{label:T('معدل الإلغاء الشهري','Monthly churn'),cur:cx[last]/(act[last-1]||1)*100,prev:cx[last-1]/(act[last-2]||1)*100,fmt:pct,inv:true}]);
 var g=grid();var s=pan('c6',T('الاشتراكات النشطة','Active subscriptions'),T('2026 حسب الشهر','2026 by month'));g.appendChild(s);JC.line(s.querySelector('.pb'),{series:[{name:T('نشطة','Active'),values:act,color:C.s1,area:true}],labels:MON});
 var s2=pan('c6',T('جديدة مقابل ملغاة','New vs cancelled'),'');g.appendChild(s2);JC.columns(s2.querySelector('.pb'),{labels:MON,series:[{name:T('جديدة','New'),values:nw,color:C.s1},{name:T('ملغاة','Cancelled'),values:cx,color:C.s3}]});
 var g2=grid();var s3=pan('c12',T('توزيع الباقات','Plan mix'),T('الأسعار النهائية بانتظار الاعتماد · الأعداد فقط','Final prices await approval · counts only'));g2.appendChild(s3);
 JC.stack(s3.querySelector('.pb'),{items:[{label:T('الباقة الأولى','Plan 1'),value:Math.round(act[last]*.58)},{label:T('الباقة الثانية','Plan 2'),value:Math.round(act[last]*.31)},{label:T('الباقة الثالثة','Plan 3'),value:Math.round(act[last]*.11)}]});
 EXPORT=function(){return [[T('الشهر','Month'),T('نشطة','Active'),T('جديدة','New'),T('ملغاة','Cancelled')]].concat(MON.map(function(m,i){return [m,act[i],nw[i],cx[i]]}))}};

PAGES.ai=function(f){var a=JD.funnel(f),pa=JD.funnel(P(f)),cost=0,pcost=0;for(var i=f.from;i<=f.to;i++)cost+=JD.daily[i].aiCost;for(i=f.prevFrom;i<=f.prevTo;i++)pcost+=JD.daily[i].aiCost;
 tiles([{label:T('استشارات بدأت','Consultations started'),cur:a[0],prev:pa[0],fmt:n0},{label:T('نسبة الإكمال','Completion rate'),cur:a[1]/a[0]*100,prev:pa[1]/pa[0]*100,fmt:pct},{label:T('من الاستشارة للشراء','Consultation → purchase'),cur:a[4]/a[1]*100,prev:pa[4]/pa[1]*100,fmt:pct},{label:T('تكلفة الذكاء لكل استشارة','AI cost per consultation'),cur:cost/(a[0]||1),prev:pcost/(pa[0]||1),fmt:function(v){return ar?v.toFixed(2)+' د.إ':'AED '+v.toFixed(2)},inv:true}]);
 var g=grid();funnelPanel(g,f,'c6');
 var s=pan('c6',T('استشارات يوميًا','Consultations per day'),'');g.appendChild(s);var b=f.to-f.from>120?7:1,v=[],v2=[],lab=[];
 for(var d=f.from;d<=f.to;d+=b){var s1=0,s2=0;for(var j=d;j<Math.min(f.to+1,d+b);j++){s1+=JD.daily[j].started;s2+=JD.daily[j].completed}v.push(s1);v2.push(s2);lab.push(JD.dlabel(d))}
 JC.line(s.querySelector('.pb'),{series:[{name:T('بدأت','Started'),values:v,color:C.s2},{name:T('اكتملت','Completed'),values:v2,color:C.s1}],labels:lab});
 var g2=grid();var s3=pan('c6',T('توزيع نسبة المطابقة','Match score distribution'),T('للمنتج الأول في كل روتين · محسوبة بمحرك القواعد دون هامش','Top product in each routine · rules engine, no margin'));g2.appendChild(s3);
 var bins=['50–59','60–69','70–79','80–89','90–100'],w=[4,9,22,38,27].map(function(x){return Math.round(x/100*a[2])});JC.columns(s3.querySelector('.pb'),{labels:bins,series:[{name:T('روتينات','Routines'),values:w,color:C.s1}]});
 var s4=pan('c6',T('الاحتياجات الأكثر طلبًا','Most requested concerns'),T('من إجابات الاستشارة','From consultation answers'));g2.appendChild(s4);
 JC.bars(s4.querySelector('.pb'),{items:[[T('الجفاف','Dryness'),31],[T('الحساسية','Sensitivity'),22],[T('البقع الداكنة','Dark spots'),17],[T('اللمعان والمسام','Shine & pores'),14],[T('الشعر الجاف','Dry hair'),10],[T('قشرة فروة الرأس','Flaky scalp'),6]].map(function(x){return {label:x[0],value:Math.round(x[1]/100*a[1])}}),color:C.s4});
 var g3=grid();var s5=pan('c12',T('تكلفة الذكاء الاصطناعي اليومية','Daily AI cost'),T('ضمن حد الميزانية المعتمد','Within the approved budget cap'));g3.appendChild(s5);var cv=[];for(d=f.from;d<=f.to;d+=b){var c=0;for(j=d;j<Math.min(f.to+1,d+b);j++)c+=JD.daily[j].aiCost;cv.push(+c.toFixed(2))}
 JC.line(s5.querySelector('.pb'),{series:[{name:T('التكلفة','Cost'),values:cv,color:C.s3,area:true}],labels:lab,fmt:function(v){return ar?v.toFixed(2)+' د.إ':'AED '+v.toFixed(2)}});
 EXPORT=function(){return [[T('اليوم','Date'),T('بدأت','Started'),T('اكتملت','Completed'),T('التكلفة','Cost (AED)')]].concat(lab.map(function(l,i){return [l,v[i],v2[i],cv[i]]}))}};

PAGES.agent=function(f){var conv=0,pconv=0;for(var i=f.from;i<=f.to;i++)conv+=JD.daily[i].agent;for(i=f.prevFrom;i<=f.prevTo;i++)pconv+=JD.daily[i].agent;
 tiles([{label:T('محادثات','Conversations'),cur:conv,prev:pconv,fmt:n0},{label:T('أُجيبت ضمن النطاق','Answered in scope'),cur:91.4,prev:89.8,fmt:pct},{label:T('رفض خارج النطاق','Out-of-scope refusals'),cur:6.2,prev:7.1,fmt:pct,inv:true},{label:T('متوسط الرسائل','Average turns'),cur:4.3,prev:4.6,fmt:function(v){return v.toFixed(1)}}]);
 var g=grid();var s=pan('c8',T('محادثات يوميًا','Conversations per day'),'');g.appendChild(s);var b=f.to-f.from>120?7:1,v=[],lab=[];for(var d=f.from;d<=f.to;d+=b){var c=0;for(var j=d;j<Math.min(f.to+1,d+b);j++)c+=JD.daily[j].agent;v.push(c);lab.push(JD.dlabel(d))}
 JC.line(s.querySelector('.pb'),{series:[{name:T('محادثات','Conversations'),values:v,color:C.s2,area:true}],labels:lab});
 var s2=pan('c4',T('أسباب المحادثة','What shoppers ask'),'');g.appendChild(s2);
 JC.bars(s2.querySelector('.pb'),{items:[[T('سؤال عن منتج','Product question'),34],[T('حالة الطلب','Order status'),21],[T('ترتيب الروتين','Routine order'),17],[T('مكوّن','Ingredient'),12],[T('التوصيل','Delivery'),10],[T('خارج النطاق (رُفض)','Out of scope (refused)'),6]].map(function(x){return {label:x[0],value:Math.round(x[1]/100*conv)}}),color:C.s2});
 EXPORT=function(){return [[T('اليوم','Date'),T('محادثات','Conversations')]].concat(lab.map(function(l,i){return [l,v[i]]}))}};

PAGES.loyalty=function(f){var iss=monthlyGen(52000,.05,6000),red=iss.map(function(v,i){return Math.round(v*(.38+i*.012))}),bal=[],acc=180000;iss.forEach(function(v,i){acc+=v-red[i]-Math.round(v*.03);bal.push(acc)});var L=11;
 tiles([{label:T('نقاط مُنحت هذا الشهر','Points issued this month'),cur:iss[L],prev:iss[L-1],fmt:n0,spark:iss},{label:T('نقاط استُبدلت','Points redeemed'),cur:red[L],prev:red[L-1],fmt:n0},{label:T('نسبة الاستبدال','Redemption rate'),cur:red[L]/iss[L]*100,prev:red[L-1]/iss[L-1]*100,fmt:pct},{label:T('رصيد النقاط القائم','Outstanding points'),cur:bal[L],prev:bal[L-1],fmt:n0}]);
 var g=grid();var s=pan('c7',T('مُنحت مقابل استُبدلت','Issued vs redeemed'),T('2026 حسب الشهر','2026 by month'));g.appendChild(s);
 JC.columns(s.querySelector('.pb'),{labels:MON,series:[{name:T('مُنحت','Issued'),values:iss,color:C.s1},{name:T('استُبدلت','Redeemed'),values:red,color:C.s5}]});
 var s2=pan('c5',T('رصيد النقاط القائم','Outstanding balance'),T('التزام قائم يتابعه فريق المالية','A liability finance tracks'));g.appendChild(s2);JC.line(s2.querySelector('.pb'),{series:[{name:T('الرصيد','Balance'),values:bal,color:C.s4,area:true}],labels:MON,fmtAxis:JC.short});
 EXPORT=function(){return [[T('الشهر','Month'),T('مُنحت','Issued'),T('استُبدلت','Redeemed'),T('الرصيد','Balance')]].concat(MON.map(function(m,i){return [m,iss[i],red[i],bal[i]]}))}};

PAGES.coaching=function(f){var TP=[[T('تذكير روتين الصباح','Morning routine reminder'),9200,.62,.14],[T('تذكير روتين المساء','Evening routine reminder'),8700,.58,.11],[T('تذكير إعادة الطلب','Refill reminder'),3100,.71,.29],[T('نصيحة حسب الطقس','Weather tip'),5400,.66,.12],[T('تذكير واقي الشمس','SPF reminder'),6100,.6,.09]];
 var sent=TP.reduce(function(s,x){return s+x[1]},0),op=TP.reduce(function(s,x){return s+x[1]*x[2]},0),cl=TP.reduce(function(s,x){return s+x[1]*x[3]},0);
 tiles([{label:T('رسائل أُرسلت','Messages sent'),cur:sent,prev:sent*.9,fmt:n0},{label:T('نسبة الفتح','Open rate'),cur:op/sent*100,prev:61.2,fmt:pct},{label:T('نسبة النقر','Click rate'),cur:cl/sent*100,prev:12.9,fmt:pct},{label:T('إلغاء الاشتراك','Opt-out rate'),cur:.8,prev:1.1,fmt:pct,inv:true}]);
 var g=grid();var s=pan('c6',T('نسبة الفتح حسب الرسالة','Open rate by message'),'');g.appendChild(s);
 JC.bars(s.querySelector('.pb'),{items:TP.map(function(x){return {label:x[0],value:x[2]*100,sub:n0(x[1])+T(' رسالة',' sent')}}).sort(function(a,b){return b.value-a.value}),fmt:pct});
 var s2=pan('c6',T('نسبة النقر حسب الرسالة','Click rate by message'),T('إعادة الطلب الأعلى أثرًا على المبيعات','Refill drives the most sales'));g.appendChild(s2);
 JC.bars(s2.querySelector('.pb'),{items:TP.map(function(x){return {label:x[0],value:x[3]*100}}).sort(function(a,b){return b.value-a.value}),fmt:pct,color:C.s3});
 EXPORT=function(){return [[T('الرسالة','Message'),T('أُرسلت','Sent'),T('الفتح','Open rate'),T('النقر','Click rate')]].concat(TP.map(function(x){return [x[0],x[1],(x[2]*100).toFixed(1),(x[3]*100).toFixed(1)]}))}};

function draw(){JC.hideTip();body.innerHTML='';EXPORT=null;var f=F();info.textContent=rangeText(f);(PAGES[page]||PAGES.overview)(f);
 if(window.JADY&&JADY.ring)body.querySelectorAll('.ring[data-n]').forEach(function(r){JADY.ring(r)})}
draw();
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(draw,250)});
})();
