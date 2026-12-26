/* JADY v3 — tiny SVG chart kit for the admin (no dependencies).
   Forms: line (+ previous-period ghost), columns, ranked bars, segmented bar, heatmap, funnel, sparkline.
   Palette passes the dataviz validator on the white admin surface (light only — the admin stays on the
   morning palette): cocoa-copper, blue, caramel, plum, green. Sequential ramp: sand → cocoa.
   Charts read left→right in both languages (time axis is not mirrored); labels follow the page language. */
(function(){
var NS='http://www.w3.org/2000/svg';
var C={s1:'#A65A24',s2:'#1D74B0',s3:'#CC8325',s4:'#A0458F',s5:'#2B8A50',ghost:'#B59F8E',grid:'#EFE3D3',axis:'#6B5145',ink:'#2B1F19',mut:'#6B5145',seq:['#F9F1E6','#ECD5B8','#D9B088','#C59061','#795D4F','#4A362C']};
var AR=function(){return document.documentElement.lang==='ar'};
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function nice(max){if(max<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(max))),n=max/p;return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p}
function fmtN(v){return Math.round(v).toLocaleString('en-US')}
function short(v){var a=Math.abs(v);return a>=1e6?(v/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e3?(v/1e3).toFixed(a>=1e4?0:1)+'k':fmtN(v)}
/* one shared tooltip */
var tip;function T(){if(!tip){tip=document.createElement('div');tip.className='jc-tip';tip.setAttribute('role','status');document.body.appendChild(tip)}return tip}
function showTip(html,x,y){var t=T();t.innerHTML=html;t.style.opacity=1;var w=t.offsetWidth,h=t.offsetHeight,X=Math.min(innerWidth-w-8,Math.max(8,x+14)),Y=Math.max(8,y-h-12);if(X+w>innerWidth-8)X=x-w-14;t.style.transform='translate('+X+'px,'+Y+'px)'}
function hideTip(){if(tip)tip.style.opacity=0}
function size(box,h){var w=Math.max(260,box.clientWidth||600);return {w:w,h:h||Math.round(Math.min(320,Math.max(200,w*.42)))}}
function clear(box){box.innerHTML='';box.classList.add('jc')}
function caption(box,o){if(o.table){var d=document.createElement('details');d.className='jc-tv';d.innerHTML='<summary>'+(AR()?'عرض كجدول':'View as table')+'</summary>'+o.table;box.appendChild(d)}}

/* ---------- line / area with optional previous-period ghost ---------- */
function line(box,o){clear(box);var S=size(box,o.h),m={t:14,r:14,b:28,l:48},W=S.w-m.l-m.r,H=S.h-m.t-m.b;
 var svg=el('svg',{viewBox:'0 0 '+S.w+' '+S.h,width:'100%',height:S.h,role:'img','aria-label':o.label||(AR()?'رسم بياني':'Chart'),class:'jc-svg'},box);
 var all=[];o.series.forEach(function(s){all=all.concat(s.values)});var max=nice(Math.max.apply(null,all.concat([0]))*1.05),n=o.labels.length;
 var X=function(i){return m.l+(n<2?W/2:i*W/(n-1))},Y=function(v){return m.t+H-v/max*H};
 for(var g=0;g<=4;g++){var v=max*g/4,y=Y(v);el('line',{x1:m.l,x2:m.l+W,y1:y,y2:y,stroke:C.grid,'stroke-width':1},svg);var t=el('text',{x:m.l-8,y:y+4,'text-anchor':'end',class:'jc-ax'},svg);t.textContent=(o.fmtAxis||short)(v)}
 var step=Math.max(1,Math.ceil(n/(W/70)));for(var i=0;i<n;i+=step){var tx=el('text',{x:X(i),y:S.h-8,'text-anchor':'middle',class:'jc-ax'},svg);tx.textContent=o.labels[i]}
 o.series.forEach(function(s,si){var d='';s.values.forEach(function(v,i){d+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)});
  if(s.area){el('path',{d:d+'L'+X(n-1)+' '+Y(0)+'L'+X(0)+' '+Y(0)+'Z',fill:s.color,'fill-opacity':.1},svg)}
  var p=el('path',{d:d,fill:'none',stroke:s.color,'stroke-width':s.ghost?1.5:2,'stroke-dasharray':s.ghost?'4 4':'','stroke-linejoin':'round','stroke-linecap':'round',class:s.ghost?'':'jc-draw'},svg);
  if(!s.ghost){try{var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;requestAnimationFrame(function(){p.style.transition='stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)';p.style.strokeDashoffset=0})}catch(e){}}});
 var vl=el('line',{y1:m.t,y2:m.t+H,stroke:C.axis,'stroke-width':1,opacity:0},svg),dots=o.series.map(function(s){return el('circle',{r:4,fill:'#fff',stroke:s.color,'stroke-width':2,opacity:0},svg)});
 var hit=el('rect',{x:m.l,y:m.t,width:W,height:H,fill:'transparent'},svg);
 function mv(e){var r=svg.getBoundingClientRect(),px=(e.clientX-r.left)*S.w/r.width,i=Math.max(0,Math.min(n-1,Math.round((px-m.l)/(W/(n-1||1)))));
  vl.setAttribute('x1',X(i));vl.setAttribute('x2',X(i));vl.setAttribute('opacity',1);
  var h='<b>'+(o.tipLabels?o.tipLabels[i]:o.labels[i])+'</b>';o.series.forEach(function(s,k){dots[k].setAttribute('cx',X(i));dots[k].setAttribute('cy',Y(s.values[i]));dots[k].setAttribute('opacity',1);h+='<span><i style="background:'+s.color+(s.ghost?';opacity:.6':'')+'"></i>'+s.name+' <em>'+(o.fmt||fmtN)(s.values[i])+'</em></span>'});
  showTip(h,e.clientX,e.clientY)}
 hit.addEventListener('mousemove',mv);hit.addEventListener('mouseleave',function(){vl.setAttribute('opacity',0);dots.forEach(function(d){d.setAttribute('opacity',0)});hideTip()});
 if(o.series.length>1){var lg=document.createElement('div');lg.className='jc-lg';lg.innerHTML=o.series.map(function(s){return '<span><i style="background:'+s.color+'"'+(s.ghost?' class="gh"':'')+'></i>'+s.name+'</span>'}).join('');box.insertBefore(lg,svg)}
 caption(box,o)}

/* ---------- vertical columns (single series or stacked) ---------- */
function columns(box,o){clear(box);var S=size(box,o.h),m={t:14,r:10,b:28,l:44},W=S.w-m.l-m.r,H=S.h-m.t-m.b,n=o.labels.length;
 var svg=el('svg',{viewBox:'0 0 '+S.w+' '+S.h,width:'100%',height:S.h,role:'img','aria-label':o.label||(AR()?'رسم بياني':'Chart'),class:'jc-svg'},box);
 var tot=o.labels.map(function(_,i){return o.series.reduce(function(a,s){return a+s.values[i]},0)}),max=nice(Math.max.apply(null,tot)*1.05);
 var Y=function(v){return m.t+H-v/max*H},bw=W/n,gap=Math.max(2,bw*.28);
 for(var g=0;g<=4;g++){var y=Y(max*g/4);el('line',{x1:m.l,x2:m.l+W,y1:y,y2:y,stroke:C.grid},svg);el('text',{x:m.l-8,y:y+4,'text-anchor':'end',class:'jc-ax'},svg).textContent=(o.fmtAxis||short)(max*g/4)}
 var step=Math.max(1,Math.ceil(n/(W/56)));
 o.labels.forEach(function(lb,i){var x=m.l+i*bw+gap/2,acc=0;if(i%step===0)el('text',{x:x+(bw-gap)/2,y:S.h-8,'text-anchor':'middle',class:'jc-ax'},svg).textContent=lb;
  o.series.forEach(function(s,k){var v=s.values[i];if(!v)return;var y0=Y(acc),y1=Y(acc+v);acc+=v;var hh=Math.max(0,y0-y1-(k?2:0));
   var r=el('rect',{x:x,y:y1,width:Math.max(1,bw-gap),height:0,rx:Math.min(4,(bw-gap)/3),fill:s.color,class:'jc-col'},svg);
   setTimeout(function(){r.setAttribute('height',hh)},20+i*12);
   r.addEventListener('mousemove',function(e){var h='<b>'+(o.tipLabels?o.tipLabels[i]:lb)+'</b>';o.series.forEach(function(q){h+='<span><i style="background:'+q.color+'"></i>'+q.name+' <em>'+(o.fmt||fmtN)(q.values[i])+'</em></span>'});showTip(h,e.clientX,e.clientY)});r.addEventListener('mouseleave',hideTip)})});
 if(o.series.length>1){var lg=document.createElement('div');lg.className='jc-lg';lg.innerHTML=o.series.map(function(s){return '<span><i style="background:'+s.color+'"></i>'+s.name+'</span>'}).join('');box.insertBefore(lg,svg)}
 caption(box,o)}

/* ---------- ranked horizontal bars (HTML, so labels/thumbs flow with the page direction) ---------- */
function bars(box,o){clear(box);var max=Math.max.apply(null,o.items.map(function(x){return x.value}).concat([1]));
 var w=document.createElement('div');w.className='jc-bars';
 w.innerHTML=o.items.map(function(x,i){return '<div class="jc-br" tabindex="0" data-i="'+i+'">'+(x.img?'<img src="'+x.img+'" alt="" loading="lazy">':'')+'<span class="nm" dir="auto">'+x.label+'</span><span class="tr"><i style="width:0;background:'+(x.color||o.color||C.s1)+'" data-w="'+(x.value/max*100).toFixed(1)+'"></i></span><b>'+(o.fmt||fmtN)(x.value)+'</b>'+(x.sub?'<small>'+x.sub+'</small>':'')+'</div>'}).join('');
 box.appendChild(w);requestAnimationFrame(function(){w.querySelectorAll('.tr i').forEach(function(i){i.style.width=i.dataset.w+'%'})});
 if(o.onPick)w.addEventListener('click',function(e){var r=e.target.closest('.jc-br');if(r)o.onPick(o.items[+r.dataset.i],r)});
 caption(box,o)}

/* ---------- segmented (part-to-whole) bar ---------- */
function stack(box,o){clear(box);var tot=o.items.reduce(function(a,x){return a+x.value},0)||1,cols=[C.s1,C.s2,C.s3,C.s4,C.s5];
 var w=document.createElement('div');w.className='jc-stack';
 w.innerHTML='<div class="jc-sb">'+o.items.map(function(x,i){var p=x.value/tot*100;return '<i style="flex-basis:'+p+'%;background:'+(x.color||cols[i%5])+'" title="'+x.label+' · '+p.toFixed(1)+'%"></i>'}).join('')+'</div><ul>'+o.items.map(function(x,i){var p=x.value/tot*100;return '<li><i style="background:'+(x.color||cols[i%5])+'"></i><span dir="auto">'+x.label+'</span><b>'+p.toFixed(1)+'%</b><small>'+(o.fmt||fmtN)(x.value)+'</small></li>'}).join('')+'</ul>';
 box.appendChild(w)}

/* ---------- heatmap (rows × cols), single-hue sequential ---------- */
function heat(box,o){clear(box);var vals=[].concat.apply([],o.values),max=Math.max.apply(null,vals)||1,min=Math.min.apply(null,vals);
 var t='<div class="jc-heat" style="grid-template-columns:'+(o.rowW||'64px')+' repeat('+o.cols.length+',minmax(0,1fr))"><span></span>'+o.cols.map(function(c,i){return '<span class="ch">'+(o.colEvery&&i%o.colEvery?'':c)+'</span>'}).join('');
 o.rows.forEach(function(r,ri){t+='<span class="rh" dir="auto">'+r+'</span>';o.values[ri].forEach(function(v,ci){var k=v==null?-1:Math.min(5,Math.floor((v-min)/(max-min||1)*5.999));
  t+='<i class="hc" style="background:'+(k<0?'transparent':C.seq[k])+';color:'+(k>=4?'#fff':C.ink)+'" data-t="'+r+' · '+o.cols[ci]+'" data-v="'+(v==null?'':(o.fmt||fmtN)(v))+'">'+(o.showValues&&v!=null?(o.fmt||fmtN)(v):'')+'</i>'})});
 t+='</div><div class="jc-scale"><span>'+(o.fmt||fmtN)(min)+'</span>'+C.seq.map(function(c){return '<i style="background:'+c+'"></i>'}).join('')+'<span>'+(o.fmt||fmtN)(max)+'</span></div>';
 box.insertAdjacentHTML('beforeend',t);box.querySelectorAll('.hc').forEach(function(c){c.addEventListener('mousemove',function(e){if(c.dataset.v)showTip('<b>'+c.dataset.t+'</b><span><em>'+c.dataset.v+'</em></span>',e.clientX,e.clientY)});c.addEventListener('mouseleave',hideTip)});
 caption(box,o)}

/* ---------- funnel (ordered steps) ---------- */
function funnel(box,o){clear(box);var top=o.steps[0].value||1;
 box.insertAdjacentHTML('beforeend','<div class="jc-fun">'+o.steps.map(function(s,i){var p=s.value/top*100,prev=i?o.steps[i-1].value:s.value,c=prev?s.value/prev*100:0;
  return '<div class="fs"><span class="fl" dir="auto">'+s.label+'</span><span class="ft"><i style="width:0" data-w="'+p.toFixed(1)+'"></i></span><b>'+fmtN(s.value)+'</b><small>'+(i?(AR()?'من السابق ':'of previous ')+c.toFixed(1)+'%':'100%')+'</small></div>'}).join('')+'</div>');
 requestAnimationFrame(function(){box.querySelectorAll('.ft i').forEach(function(i){i.style.width=i.dataset.w+'%'})});caption(box,o)}

/* ---------- sparkline ---------- */
function spark(box,values,color){box.innerHTML='';var w=120,h=34,max=Math.max.apply(null,values),min=Math.min.apply(null,values),n=values.length;
 var svg=el('svg',{viewBox:'0 0 '+w+' '+h,width:'100%',height:h,'aria-hidden':'true',preserveAspectRatio:'none'},box),d='';
 values.forEach(function(v,i){d+=(i?'L':'M')+(i*w/(n-1)).toFixed(1)+' '+(h-3-(v-min)/(max-min||1)*(h-6)).toFixed(1)});
 el('path',{d:d+'L'+w+' '+h+'L0 '+h+'Z',fill:color||C.s1,'fill-opacity':.1},svg);el('path',{d:d,fill:'none',stroke:color||C.s1,'stroke-width':1.6,'vector-effect':'non-scaling-stroke'},svg)}

window.JC={C:C,line:line,columns:columns,bars:bars,stack:stack,heat:heat,funnel:funnel,spark:spark,short:short,fmtN:fmtN,hideTip:hideTip};
})();
