/* JADY v2 — pharmacies as a product SOURCE (never a category). Sample data, kept in this browser only.
   One product can have many sources; JADY keeps one price and approves everything before it is listed.
   Screens: [data-ph="admin"] pharmacies, accounts, permissions, review · [data-ph="portal"] pharmacy account
            [data-ph="products"] source column + filter on the admin product table. */
(function(){
'use strict';
var ar=document.documentElement.lang==='ar',L=ar?0:1,T=function(a,e){return ar?a:e},KEY='jady.pharmacy.v1';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var CAT=window.JADY_CAT?JADY_CAT.P:[],byId=function(i){return CAT.find(function(p){return p.id===+i})};
var bc=function(id){return '00000000'+(1000+(+id))};                      // placeholder barcodes, not real ones
var byBc=function(b){return CAT.find(function(p){return bc(p.id)===b})};
var CATS=[['skin',T('العناية بالبشرة','Skincare')],['hair',T('العناية بالشعر','Haircare')],['body',T('الجسم','Body')],['vit',T('الفيتامينات والعافية','Vitamins & wellness')]];
var catN=function(k){return (CATS.find(function(c){return c[0]===k})||['','—'])[1]};
var EM=[['dubai',T('دبي','Dubai')],['abudhabi',T('أبوظبي','Abu Dhabi')],['sharjah',T('الشارقة','Sharjah')],['ajman',T('عجمان','Ajman')],['uaq',T('أم القيوين','Umm Al Quwain')],['rak',T('رأس الخيمة','Ras Al Khaimah')],['fujairah',T('الفجيرة','Fujairah')]];
var emN=function(k){return (EM.find(function(c){return c[0]===k})||['','—'])[1]};
/* what the admin can grant, and what no pharmacy account can ever get */
var PERM=[['form',T('إضافة منتج بالنموذج','Add a product with the form')],['excel',T('رفع قائمة Excel','Upload an Excel list')],['edit',T('تعديل المنتج قبل المراجعة','Edit an item before review')],['stock',T('تحديث الكمية المتوفرة','Update available quantity')],['team',T('عرض حسابات الموظفين','View staff accounts')]];
var NEVER=[T('تحديد سعر البيع','Setting the selling price'),T('الاعتماد أو النشر','Approving or publishing'),T('بيانات العملاء والطلبات','Customer and order data')];
var ST={pending:['lim',T('بانتظار المراجعة','Waiting for review')],linked:['ok',T('مرتبط بمنتج في الكتالوج','Linked to a catalogue product')],draft:['no',T('مسودة بانتظار السعر','Draft, waiting for a price')],rejected:['bad',T('مرفوض','Rejected')]};
var PST={on:['ok',T('نشطة','Active')],off:['no',T('موقوفة','Suspended')]};
var BAD=/(علاج|يعالج|دواء|شفاء|تشخيص|treat|cure|heal(?!th)|medicin)/i;

function seed(){var all={form:1,excel:1,edit:1,stock:1,team:1};return {
 ph:[{id:1,n:[T('صيدلية 1','Pharmacy 1')],em:'dubai',area:'[AREA]',st:'on'},{id:2,n:[T('صيدلية 2','Pharmacy 2')],em:'sharjah',area:'[AREA]',st:'on'},{id:3,n:[T('صيدلية 3','Pharmacy 3')],em:'abudhabi',area:'[AREA]',st:'off'}],
 ac:[{id:1,ph:1,n:T('الحساب الرئيسي','Main account'),main:1,fa:1,p:all},{id:2,ph:1,n:T('[موظف 1]','[Staff 1]'),main:0,fa:1,p:{form:1,stock:1}},{id:3,ph:2,n:T('الحساب الرئيسي','Main account'),main:1,fa:1,p:{form:1,excel:1,edit:1,team:1}},{id:4,ph:3,n:T('الحساب الرئيسي','Main account'),main:1,fa:0,p:{form:1}}],
 it:[{id:1,ph:1,bc:bc(2),pid:2,q:24,via:'excel',st:'linked'},{id:2,ph:1,bc:bc(5),pid:5,q:12,via:'excel',st:'linked'},{id:3,ph:2,bc:bc(2),pid:2,q:9,via:'form',st:'linked'},{id:4,ph:2,bc:bc(14),pid:14,q:30,via:'form',st:'linked'},
  {id:5,ph:1,bc:bc(18),pid:18,q:16,via:'excel',st:'pending'},{id:6,ph:2,bc:'000000002001',n:T('كريم يدين مرطّب','Moisturising hand cream'),b:T('علامة ط','Brand I'),cat:'body',sz:'75 ml',q:20,via:'form',st:'pending'},{id:7,ph:1,bc:'000000002002',n:T('مكمّل فيتامين سي','Vitamin C supplement'),b:T('علامة ي','Brand J'),cat:'vit',sz:'30',q:40,via:'excel',st:'draft'}]}}
var S;try{S=JSON.parse(localStorage.getItem(KEY+(ar?'.ar':'.en')))}catch(e){}
if(!S||!S.ph||!S.ac||!S.it)S=seed();
function save(){try{localStorage.setItem(KEY+(ar?'.ar':'.en'),JSON.stringify(S))}catch(e){}}
var nid=function(l){return l.reduce(function(m,x){return Math.max(m,x.id)},0)+1};
var ph=function(i){return S.ph.find(function(x){return x.id===+i})},phN=function(p){return p?p.n[0]:'—'};
var say=function(m){window.JADY&&JADY.toast(m)};
var itN=function(x){var p=x.pid&&byId(x.pid);return p?p.n:x.n},itB=function(x){var p=x.pid&&byId(x.pid);return p?p.b:x.b};
var pill=function(m,k){return '<span class="av '+m[k][0]+'">'+m[k][1]+'</span>'};
var opt=function(l,v){return l.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')};
var cell=function(x){return '<span class="pcell">'+(x.pid?'<span class="thumb"><img src="assets/v2/img/p'+x.pid+'.webp" alt="" loading="lazy"></span>':'<span class="thumb ph0" aria-hidden="true"></span>')+'<span><bdi>'+esc(itN(x))+'</bdi><br><small class="mut">'+esc(itB(x)||'—')+' · <bdi dir="ltr">'+esc(x.pid?byId(x.pid).sz:x.sz||'—')+'</bdi></small></span></span>'};
var viaN=function(x){return x.via==='excel'?'Excel':T('نموذج','Form')};
function table(id,heads,rows,empty){return '<div class="scroll" tabindex="0" role="region" aria-label="'+esc(id)+'"><table class="tbl"><thead><tr>'+heads.map(function(h){return '<th scope="col">'+(h||'<span class="sr">'+T('إجراءات','Actions')+'</span>')+'</th>'}).join('')+'</tr></thead><tbody>'+(rows.length?rows.join(''):'<tr><td colspan="'+heads.length+'"><p class="empty-v">'+empty+'</p></td></tr>')+'</tbody></table></div>'}
var row=function(c){return '<tr><th scope="row" style="font-weight:400">'+c[0]+'</th>'+c.slice(1).map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr>'};

/* ---------- adding: one shared path for the form and the file, for admin and pharmacy ---------- */
function check(r,phid,seen){var b=String(r.bc||'').trim(),w=[];
 if(!/^\d{8,14}$/.test(b))w.push(T('الباركود غير صحيح (8 إلى 14 رقمًا)','Barcode is not valid (8 to 14 digits)'));
 if(!/^\d+$/.test(String(r.q).trim()))w.push(T('الكمية غير صحيحة','Quantity is not valid'));
 var p=byBc(b),dup=S.it.find(function(x){return x.ph===+phid&&x.bc===b&&x.st!=='rejected'});
 if(seen&&seen[b])w.push(T('الباركود مكرر في الملف','Barcode repeated in the file'));if(seen)seen[b]=1;
 if(!p&&!dup&&(!r.n||!r.cat||!catN(r.cat)||catN(r.cat)==='—'))w.push(T('منتج جديد يحتاج اسمًا وفئة','A new product needs a name and category'));
 if(BAD.test((r.n||'')+' '+(r.note||'')))w.push(T('توجد كلمة علاجية','Contains a therapeutic word'));
 return {err:w,p:p,dup:dup,b:b,kind:w.length?'err':dup?'upd':p?'link':'new'}}
function put(r,c,phid,via){if(c.kind==='err')return;var q=+r.q;if(c.dup){c.dup.q=q;return}
 S.it.push(c.p?{id:nid(S.it),ph:+phid,bc:c.b,pid:c.p.id,q:q,via:via,st:'pending'}:{id:nid(S.it),ph:+phid,bc:c.b,n:r.n,b:r.b,cat:r.cat,sz:r.sz,q:q,via:via,st:'pending'})}
var KIND={link:['ok',T('موجود، سيُربط','Exists, will be linked')],'new':['lim',T('منتج جديد','New product')],upd:['no',T('تحديث كمية','Quantity update')],err:['bad',T('خطأ','Error')]};
function formHtml(x){x=x||{};return '<form class="form" data-f="add" novalidate><label>'+T('الباركود','Barcode')+' *<input class="fld" name="bc" inputmode="numeric" dir="ltr" required value="'+esc(x.bc)+'" '+(x.id?'readonly':'')+'></label><label>'+T('الكمية المتوفرة','Available quantity')+' *<input class="fld" name="q" inputmode="numeric" dir="ltr" required value="'+esc(x.q)+'"></label>'+
 '<p class="full insight" data-hit role="status" hidden></p>'+
 '<label data-new>'+T('اسم المنتج','Product name')+' *<input class="fld" name="n" value="'+esc(x.n)+'"></label><label data-new>'+T('العلامة','Brand')+'<input class="fld" name="b" value="'+esc(x.b)+'"></label><label data-new>'+T('الفئة','Category')+' *<select class="fld" name="cat">'+opt([['',T('اختيار الفئة','Choose a category')]].concat(CATS),x.cat)+'</select></label><label data-new>'+T('الحجم','Size')+'<input class="fld" name="sz" dir="auto" value="'+esc(x.sz)+'"></label>'+
 '<p class="full err" data-err role="alert" hidden></p><div class="full" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn p sm">'+(x.id?T('حفظ التعديل','Save changes'):T('إرسال للمراجعة','Send for review'))+'</button><span class="mut" style="font-size:12px">'+T('سعر البيع تحدده چادي بعد المراجعة.','JADY sets the selling price after review.')+'</span></div></form>'}
function fileHtml(){return '<div class="drop"><p>'+T('القالب: الباركود، الكمية، الاسم، العلامة، الفئة، الحجم.','Template: barcode, quantity, name, brand, category, size.')+'</p><div style="display:flex;gap:10px;flex-wrap:wrap"><label class="btn p sm filebtn">'+T('اختيار ملف','Choose a file')+'<input class="sr" type="file" data-file accept=".csv,.xlsx"></label><button type="button" class="btn sm" data-act="tpl">'+T('تنزيل القالب','Download the template')+'</button><button type="button" class="btn sm" data-act="demo">'+T('تجربة بملف توضيحي','Try a sample file')+'</button></div><p class="mut" style="font-size:12px">'+T('في هذا النموذج تُقرأ ملفات CSV فعليًا (تُفتح وتُحفظ من Excel)، وقراءة ملفات xlsx تأتي مع التنفيذ.','In this prototype CSV files are really read (open and save them from Excel); xlsx reading comes with the build.')+'</p></div><div data-rep aria-live="polite"></div>'}
function csv(t){var R=[],r=[],c='',q=false;t=t.replace(/^\ufeff/,'');for(var i=0;i<t.length;i++){var h=t[i];if(q){if(h==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=h}else if(h==='"')q=true;else if(h===','||h===';'){r.push(c);c=''}else if(h==='\n'){r.push(c);R.push(r);r=[];c=''}else if(h!=='\r')c+=h}if(c||r.length){r.push(c);R.push(r)}return R.filter(function(x){return x.join('').trim()})}
var HEAD=['barcode','quantity','name','brand','category','size'];
var catKey=function(v){v=String(v||'').trim().toLowerCase();var c=CATS.find(function(x){return x[0]===v||x[1].toLowerCase()===v});return c?c[0]:''};
function parse(t){return csv(t).filter(function(r,i){return !(i===0&&!/^\d/.test(r[0].trim()))}).slice(0,500).map(function(r){return {bc:(r[0]||'').trim(),q:(r[1]||'').trim(),n:(r[2]||'').trim(),b:(r[3]||'').trim(),cat:catKey(r[4]),sz:(r[5]||'').trim()}})}
var DEMO=function(){return [HEAD.join(','),bc(11)+',18,,,,',bc(2)+',30,,,,','000000002010,25,'+T('لوشن للجسم','Body lotion')+','+T('علامة ك','Brand K')+',body,400 ml','000000002011,x,'+T('زيت للجسم','Body oil')+',,body,100 ml','123,5,'+T('كريم','Cream')+',,skin,50 ml'].join('\n')};
/* wires the add form and the file box inside `box` for pharmacy getPh() */
function wireAdd(box,getPh,done,edit){
 box.addEventListener('input',function(e){var f=e.target.closest('[data-f=add]');if(!f||e.target.name!=='bc')return;var p=byBc(e.target.value.trim()),h=$('[data-hit]',f);h.hidden=!p;if(p)h.textContent=T('هذا الباركود موجود في الكتالوج: ','This barcode is in the catalogue: ')+p.n+' · '+p.b+T('. يكفي إدخال الكمية.','. Only the quantity is needed.');$$('[data-new]',f).forEach(function(l){l.hidden=!!p})});
 box.addEventListener('submit',function(e){var f=e.target.closest('[data-f=add]');if(!f)return;e.preventDefault();var r={};['bc','q','n','b','cat','sz'].forEach(function(k){r[k]=f.elements[k].value.trim()});
  var ed=edit&&edit(),c=check(r,getPh()),er=$('[data-err]',f);if(ed&&c.dup&&c.dup.id===ed.id&&(!r.n||!r.cat)&&!ed.pid)c.err.push(T('منتج جديد يحتاج اسمًا وفئة','A new product needs a name and category'));
  $$('.fld',f).forEach(function(i){i.removeAttribute('aria-invalid')});
  if(c.err.length){er.textContent=c.err.join(' · ');er.hidden=false;var b=!/^\d{8,14}$/.test(r.bc)?'bc':!/^\d+$/.test(r.q)?'q':!r.n?'n':!r.cat?'cat':'n';f.elements[b].setAttribute('aria-invalid','true');f.elements[b].focus();return}
  if(ed){ed.q=+r.q;if(!ed.pid){ed.n=r.n;ed.b=r.b;ed.cat=r.cat;ed.sz=r.sz}say(T('حُفظ التعديل','Changes saved'))}
  else{put(r,c,getPh(),'form');say(c.kind==='upd'?T('المنتج مسجّل للصيدلية؛ حُدّثت الكمية','Already listed for this pharmacy; quantity updated'):T('أُرسل المنتج للمراجعة','Sent for review'))}save();done()});
 var rows=null;
 function report(list,name,sample){var seen={},cs=list.map(function(r){return check(r,getPh(),seen)});rows=list.map(function(r,i){return [r,cs[i]]});var n=function(k){return cs.filter(function(c){return c.kind===k}).length},good=cs.length-n('err');
  $('[data-rep]',box).innerHTML='<div class="rep"><h3>'+T('تقرير التحقق','Validation report')+' · <bdi>'+esc(name)+'</bdi>'+(sample?' <small class="mut">('+T('ملف توضيحي','sample file')+')</small>':'')+'</h3><p class="chips">'+Object.keys(KIND).map(function(k){return '<span class="av '+KIND[k][0]+'">'+KIND[k][1]+': '+n(k)+'</span>'}).join(' ')+'</p>'+
   table(T('تقرير التحقق','Validation report'),[T('الباركود','Barcode'),T('المنتج','Product'),T('الكمية','Quantity'),T('النتيجة','Result')],rows.map(function(x){var r=x[0],c=x[1],nm=c.p?c.p.n:c.dup?itN(c.dup):r.n;return row(['<bdi dir="ltr">'+esc(r.bc)+'</bdi>',esc(nm||'—'),'<bdi dir="ltr">'+esc(r.q)+'</bdi>','<span class="av '+KIND[c.kind][0]+'">'+KIND[c.kind][1]+'</span>'+(c.err.length?'<br><small class="mut">'+c.err.join(' · ')+'</small>':'')])}),T('الملف فارغ','The file is empty'))+
   '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn p sm" data-act="apply" '+(good?'':'disabled')+'>'+T('إرسال الصفوف السليمة','Send the valid rows')+' ('+good+')</button><button type="button" class="btn sm" data-act="cancel">'+T('إلغاء','Cancel')+'</button></div></div>'}
 box.addEventListener('change',function(e){if(!e.target.matches('[data-file]'))return;var f=e.target.files[0];e.target.value='';if(!f)return;if(!/\.csv$/i.test(f.name)){say(T('هذا النموذج يقرأ CSV فقط؛ يمكن حفظ الملف من Excel بصيغة CSV','This prototype reads CSV only; save the file from Excel as CSV'));return}if(f.size>1e6){say(T('الملف أكبر من 1 ميجابايت','The file is over 1 MB'));return}f.text().then(function(t){report(parse(t),f.name)})});
 box.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='tpl'){var u=URL.createObjectURL(new Blob(['\ufeff'+HEAD.join(',')+'\n'],{type:'text/csv'})),l=document.createElement('a');l.href=u;l.download='jady-pharmacy-template.csv';l.click();setTimeout(function(){URL.revokeObjectURL(u)},500)}
  else if(a==='demo')report(parse(DEMO()),'sample.csv',true);
  else if(a==='cancel'){rows=null;$('[data-rep]',box).innerHTML=''}
  else if(a==='apply'&&rows){var k=0;rows.forEach(function(x){if(x[1].kind!=='err'){put(x[0],x[1],getPh(),'excel');k++}});rows=null;save();say(T('أُرسلت الصفوف السليمة: ','Valid rows sent: ')+k);done()}})}

/* ---------- admin: pharmacies ---------- */
var A=$('[data-ph=admin]');if(A){var cur=S.ph[0].id,acc=null,addMode='form';
 var q=function(id){return $('#'+id)};
 function stats(){var c=function(l,f){return l.filter(f).length};q('phk').innerHTML=[[T('صيدليات نشطة','Active pharmacies'),c(S.ph,function(p){return p.st==='on'})],[T('حسابات الصيدليات','Pharmacy accounts'),S.ac.length],[T('منتجات بانتظار المراجعة','Items waiting for review'),c(S.it,function(x){return x.st==='pending'})],[T('منتجات مرتبطة بالكتالوج','Items linked to the catalogue'),c(S.it,function(x){return x.st==='linked'})]].map(function(k){return '<div class="card kt" style="cursor:default"><span class="kl">'+k[0]+'</span><span class="kv">'+k[1]+'</span></div>'}).join('')}
 function review(){var l=S.it.filter(function(x){return x.st==='pending'});q('phr').innerHTML=table(T('منتجات واردة للمراجعة','Incoming items for review'),[T('المنتج','Product'),T('الصيدلية','Pharmacy'),T('الطريقة','Method'),T('الكمية','Quantity'),T('المطابقة بالباركود','Barcode match'),''],l.map(function(x){return row([cell(x),esc(phN(ph(x.ph))),viaN(x),x.q,x.pid?'<span class="av ok">'+T('موجود في الكتالوج','In the catalogue')+'</span>':'<span class="av lim">'+T('منتج جديد','New product')+'</span>','<span class="acts"><button class="btn p sm" data-ok="'+x.id+'">'+(x.pid?T('ربط','Link'):T('قبول كمسودة','Accept as draft'))+'</button><button class="btn sm" data-no="'+x.id+'">'+T('رفض','Reject')+'</button></span>'])}),T('لا توجد منتجات بانتظار المراجعة.','Nothing is waiting for review.'))}
 function list(){q('phl').innerHTML=table(T('الصيدليات','Pharmacies'),[T('الصيدلية','Pharmacy'),T('الإمارة','Emirate'),T('المنتجات','Items'),T('الحسابات','Accounts'),T('الحالة','Status'),''],S.ph.map(function(p){return row([esc(phN(p)),emN(p.em),S.it.filter(function(x){return x.ph===p.id&&x.st!=='rejected'}).length,S.ac.filter(function(a){return a.ph===p.id}).length,pill(PST,p.st),'<button class="btn sm" data-open="'+p.id+'" aria-pressed="'+(p.id===cur)+'" aria-label="'+T('إدارة','Manage')+' '+esc(phN(p))+'">'+T('إدارة','Manage')+'</button>'])}),'')}
 function detail(){var p=ph(cur),as=S.ac.filter(function(a){return a.ph===cur});if(!as.some(function(a){return a.id===acc}))acc=as[0]?as[0].id:null;var a=as.find(function(x){return x.id===acc});
  q('phd').innerHTML='<header class="phh"><div><h2 style="font-size:22.4px" tabindex="-1" id="phdh">'+esc(phN(p))+'</h2><p class="mut" style="font-size:13px">'+emN(p.em)+' · '+esc(p.area)+'</p></div><button class="toggle" type="button" data-pst aria-pressed="'+(p.st==='on')+'"><i></i>'+T('نشطة','Active')+'</button></header>'+
   '<div class="g g2" style="align-items:start"><section><h3>'+T('الحسابات','Accounts')+'</h3><div class="accs" role="group" aria-label="'+T('الحسابات','Accounts')+'">'+as.map(function(x){return '<button type="button" class="accb" data-acc="'+x.id+'" aria-pressed="'+(x.id===acc)+'"><span>'+esc(x.n)+'</span><small>'+(x.main?T('رئيسي','Main'):T('موظف','Staff'))+' · '+(x.fa?T('المصادقة الثنائية مفعّلة','2FA on'):T('بانتظار تفعيل المصادقة الثنائية','2FA pending'))+'</small></button>'}).join('')+'</div>'+
   '<form class="inl" data-f="acc"><label class="sr" for="acn">'+T('اسم الموظف','Staff name')+'</label><input class="fld" id="acn" name="n" maxlength="60" placeholder="'+T('اسم الموظف','Staff name')+'"><button class="btn sm">'+T('إضافة حساب','Add account')+'</button></form></section>'+
   '<section><h3>'+T('صلاحيات','Permissions for')+' <bdi>'+esc(a?a.n:'')+'</bdi></h3>'+(a?'<div class="perms">'+PERM.map(function(k){return '<button class="toggle" type="button" data-perm="'+k[0]+'" aria-pressed="'+!!a.p[k[0]]+'"><i></i>'+k[1]+'</button>'}).join('')+'</div><p class="mut" style="font-size:12px">'+T('غير متاح لأي حساب صيدلية: ','Never available to a pharmacy account: ')+NEVER.join(T('، ',', '))+'.</p>':'')+'</section></div>'+
   '<section><h3>'+T('إضافة منتجات لهذه الصيدلية','Add products for this pharmacy')+'</h3><div class="tabs-s" role="group" aria-label="'+T('طريقة الإضافة','Method')+'"><button type="button" data-mode="form" aria-pressed="'+(addMode==='form')+'">'+T('نموذج','Form')+'</button><button type="button" data-mode="excel" aria-pressed="'+(addMode==='excel')+'">Excel</button></div><div class="addbox">'+(addMode==='form'?formHtml():fileHtml())+'</div></section>'+
   '<section><h3>'+T('منتجات الصيدلية','Pharmacy items')+'</h3>'+table(T('منتجات الصيدلية','Pharmacy items'),[T('المنتج','Product'),T('الفئة','Category'),T('الكمية','Quantity'),T('الحالة','Status')],S.it.filter(function(x){return x.ph===cur}).map(function(x){return row([cell(x),catN(x.pid?byId(x.pid).cat:x.cat),x.q,pill(ST,x.st)])}),T('لا توجد منتجات بعد.','No items yet.'))+'</section>'}
 function all(){stats();review();list();detail()}
 wireAdd(q('phd'),function(){return cur},all);
 A.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,a=S.ac.find(function(x){return x.id===acc}),x;
  if(d.ok||d.no){x=S.it.find(function(i){return i.id===+(d.ok||d.no)});x.st=d.no?'rejected':x.pid?'linked':'draft';save();all();$('#phrh').focus();say(d.no?T('رُفض المنتج','Item rejected'):x.pid?T('رُبط المنتج بالصيدلية كمصدر','Linked to the pharmacy as a source'):T('قُبل كمسودة، وينتظر السعر والمراجعة','Accepted as a draft; it needs a price and review'))}
  else if(d.open){cur=+d.open;acc=null;list();detail();$('#phdh').focus({preventScroll:true});q('phd').scrollIntoView({behavior:JADY.reduce()?'auto':'smooth',block:'start'})}
  else if(d.acc){acc=+d.acc;detail();$('[data-acc="'+acc+'"]').focus()}
  else if(d.mode){addMode=d.mode;detail();$('[data-mode="'+addMode+'"]').focus()}
  else if(d.perm){a.p[d.perm]=a.p[d.perm]?0:1;b.setAttribute('aria-pressed',!!a.p[d.perm]);save()}
  else if('pst' in d){x=ph(cur);x.st=x.st==='on'?'off':'on';b.setAttribute('aria-pressed',x.st==='on');save();stats();list();say(x.st==='on'?T('نُشّطت الصيدلية','Pharmacy activated'):T('أُوقفت الصيدلية؛ حساباتها لا تستطيع الإضافة','Pharmacy suspended; its accounts cannot add items'))}
  else if('newph' in d){var f=q('phn');f.hidden=!f.hidden;b.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)f.querySelector('input').focus()}
  else if('reset' in d){S=seed();save();cur=1;acc=null;all();say(T('رجعت البيانات التوضيحية','Sample data restored'))}});
 A.addEventListener('submit',function(e){var f=e.target;if(f.dataset.f==='acc'){e.preventDefault();var n=f.elements.n.value.trim();if(!n){f.elements.n.focus();return}var id=nid(S.ac);S.ac.push({id:id,ph:cur,n:n,main:0,fa:0,p:{form:1}});acc=id;save();stats();list();detail();$('[data-acc="'+id+'"]').focus();say(T('أُضيف الحساب بصلاحية الإضافة بالنموذج فقط','Account added; it can only use the form'))}
  if(f.id==='phn'){e.preventDefault();var m=f.elements.n.value.trim();if(!m){f.elements.n.focus();return}var i=nid(S.ph);S.ph.push({id:i,n:[m],em:f.elements.em.value,area:f.elements.area.value.trim()||'—',st:'on'});S.ac.push({id:nid(S.ac),ph:i,n:T('الحساب الرئيسي','Main account'),main:1,fa:0,p:{form:1,excel:1,edit:1}});cur=i;acc=null;f.reset();f.hidden=true;$('[data-newph]').setAttribute('aria-expanded','false');save();all();$('#phdh').focus();say(T('أُضيفت الصيدلية مع حسابها الرئيسي','Pharmacy added with its main account'))}});
 $('#phn [name=em]').innerHTML=opt(EM,'dubai');all()}

/* ---------- pharmacy account ---------- */
var B=$('[data-ph=portal]');if(B){var who=S.ac[0],ed=null,view='list';
 var me=function(){return ph(who.ph)},can=function(k){return me().st==='on'&&!!who.p[k]};
 var VIEWS=[['list',null],['form','form'],['excel','excel'],['team','team']];
 function draw(){if(!VIEWS.some(function(v){return v[0]===view&&(!v[1]||can(v[1])||(v[0]==='form'&&ed&&can('edit')))}))view='list';
  $('#pwho').innerHTML=S.ac.map(function(a){return '<option value="'+a.id+'"'+(a.id===who.id?' selected':'')+'>'+esc(phN(ph(a.ph)))+' · '+esc(a.n)+'</option>'}).join('');
  $('#pname').textContent=phN(me());$('#pacc').textContent=who.n;$('#poff').hidden=me().st==='on';
  $$('#admnav [data-v]').forEach(function(b){var v=VIEWS.find(function(x){return x[0]===b.dataset.v});b.hidden=!!(v[1]&&!can(v[1]));if(v[0]===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  var mine=S.it.filter(function(x){return x.ph===who.ph}),h={list:T('منتجات الصيدلية','Our products'),form:ed?T('تعديل منتج','Edit item'):T('إضافة منتج','Add a product'),excel:T('رفع قائمة Excel','Upload an Excel list'),team:T('حسابات الموظفين','Staff accounts')}[view],b='';
  if(view==='list')b='<p class="chips">'+Object.keys(ST).map(function(k){return '<span class="av '+ST[k][0]+'">'+ST[k][1]+': '+mine.filter(function(x){return x.st===k}).length+'</span>'}).join(' ')+'</p>'+table(h,[T('المنتج','Product'),T('الفئة','Category'),T('الكمية المتوفرة','Available quantity'),T('الحالة','Status'),''],mine.map(function(x){return row([cell(x),catN(x.pid?byId(x.pid).cat:x.cat),can('stock')&&x.st!=='rejected'?'<input class="fld qf" inputmode="numeric" dir="ltr" data-q="'+x.id+'" value="'+x.q+'" aria-label="'+T('كمية','Quantity of')+' '+esc(itN(x))+'">':x.q,pill(ST,x.st),can('edit')&&x.st==='pending'?'<button class="btn sm" data-edit="'+x.id+'" aria-label="'+T('تعديل','Edit')+' '+esc(itN(x))+'">'+T('تعديل','Edit')+'</button>':''])}),T('لا توجد منتجات بعد.','No products yet.'));
  if(view==='form')b=formHtml(ed?Object.assign({},ed,{n:itN(ed),b:itB(ed)}):null);
  if(view==='excel')b=fileHtml();
  if(view==='team')b=table(h,[T('الحساب','Account'),T('النوع','Type'),T('المصادقة الثنائية','2FA')],S.ac.filter(function(a){return a.ph===who.ph}).map(function(a){return row([esc(a.n),a.main?T('رئيسي','Main'):T('موظف','Staff'),'<span class="av '+(a.fa?'ok':'lim')+'">'+(a.fa?T('مفعّلة','On'):T('بانتظار التفعيل','Pending'))+'</span>'])}),'')+'<p class="mut" style="font-size:12px">'+T('إضافة الحسابات وتغيير الصلاحيات من إدارة چادي.','Accounts and permissions are managed by JADY.')+'</p>';
  $('#ph1').textContent=h;$('#pbody').innerHTML=b;if(view==='form'&&ed&&ed.pid){$$('[data-new]',$('#pbody')).forEach(function(l){l.hidden=true})}}
 function go(v){view=v;draw();$('#ph1').focus({preventScroll:true})}
 wireAdd($('#pbody'),function(){return who.ph},function(){ed=null;go('list')},function(){return ed});
 $('#pwho').addEventListener('change',function(e){who=S.ac.find(function(a){return a.id===+e.target.value});ed=null;view='list';draw()});
 document.addEventListener('click',function(e){var b=e.target.closest('[data-v],[data-edit]');if(!b)return;if(b.dataset.edit){ed=S.it.find(function(x){return x.id===+b.dataset.edit});go('form')}else{ed=null;go(b.dataset.v)}});
 B.addEventListener('change',function(e){var i=e.target;if(!i.dataset.q)return;var x=S.it.find(function(t){return t.id===+i.dataset.q});if(!/^\d+$/.test(i.value.trim())){i.value=x.q;say(T('الكمية رقم صحيح فقط','Quantity must be a whole number'));return}x.q=+i.value;save();say(T('حُدّثت الكمية','Quantity updated'))});draw()}

/* ---------- admin product table: source column + filter ---------- */
var C=$('[data-ph=products]');if(C){var sel=$('#fsrc');sel.innerHTML='<option value="">'+T('كل المصادر','All sources')+'</option><option value="jady">'+T('مخزن چادي','JADY store')+'</option>'+S.ph.map(function(p){return '<option value="'+p.id+'">'+esc(phN(p))+'</option>'}).join('');
 var src=function(pid){return S.it.filter(function(x){return x.pid===pid&&x.st==='linked'}).map(function(x){return x.ph})};
 $$('[data-pid]',C).forEach(function(tr){var s=src(+tr.dataset.pid);$('[data-src]',tr).innerHTML='<span class="srcs"><span class="tag">'+T('مخزن چادي','JADY store')+'</span>'+s.map(function(i){return '<span class="tag">'+esc(phN(ph(i)))+'</span>'}).join('')+'</span>'});
 var f=function(){var n=0;$$('[data-pid]',C).forEach(function(tr){var ok=!sel.value||sel.value==='jady'||src(+tr.dataset.pid).indexOf(+sel.value)>-1;tr.hidden=!ok;n+=ok});$('#fcount').textContent=T('عدد المنتجات: ','Products: ')+n};sel.addEventListener('change',f);f();
 var w=S.it.filter(function(x){return x.st==='pending'}).length;$('#phw').textContent=w?T('واردة من الصيدليات للمراجعة: ','From pharmacies, to review: ')+w:T('لا توجد منتجات واردة للمراجعة','No incoming items to review')}
})();
