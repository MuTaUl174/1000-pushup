'use strict';

const SHIFTS={
 sabah:{name:'Sabah vardiyası',tip:'Kuvveti iş çıkışına bırak. Yorgunsan kısa plan, akşam da erken bir uyku hazırlığı.',mode:'kisa'},
 aksam:{name:'Akşam vardiyası',tip:'Uygunsa antrenmanı işe gitmeden yap. Geç çıkıştan sonra kuvvet zorunlu değil.',mode:'standart'},
 izin:{name:'İzin günü',tip:'En dinç olduğun saatte başla. Dinlenme gününü telafi antrenmanına çevirme.',mode:'standart'},
 bos:{name:'Henüz seçilmedi',tip:'Vardiyanı seç, FORGE bugüne uygun bir plan önersin.',mode:'kisa'}
};
const MODES={kisa:'5 dakikalık plan',standart:'15 dakikalık plan'};
const MILE=[1,7,14,30];
const fixedText='Bugün bir adım attım. Bir sonraki adımımı biliyorum. Hızlanmadan, kelimeleri açık ve rahat söylüyorum.';
function coachRead(z){
 if(!z||typeof z!=='object'||!Object.hasOwn(SHIFTS,String(z.shift??'bos'))||!Object.hasOwn(MODES,z.mode)||!Array.isArray(z.steps))return null;
 const steps=z.steps.filter(q=>q&&Object.hasOwn(MOVES,q.k)&&Number.isInteger(q.set)&&q.set>=1&&q.set<=3).slice(0,12).map(q=>({k:q.k,set:q.set,res:q.res==='skip'?'skip':q.res==='done'?'done':null,value:num(q.value,0,200)??0}));
 if(!steps.length)return null;
 return {shift:z.shift,mode:z.mode,steps,start:Number.isFinite(z.start)?z.start:Date.now(),end:Number.isFinite(z.end)?z.end:null,
  rest:Number.isFinite(z.rest)?z.rest:0,walk:z.walk===true,partial:z.partial===true};
}
function dayCoach(d){
 const l=log(d),p=program(d),sh=l.shift??s.weekShift?.[new Date(asUTC(d)).getUTCDay()]??'bos';
 const advise=s.light||(l.sleep!==null&&l.sleep<6)||l.tired==='yorgun'||sh==='sabah'||sh==='bos'?'kisa':'standart';
 const mode=l.coach?.mode??(l.coachMode&&Object.hasOwn(MODES,l.coachMode)?l.coachMode:advise);
 return {sh,p,mode,advise,profile:SHIFTS[sh]??SHIFTS.bos};
}
function coachSummaryCard(d){
 const q=dayCoach(d),l=log(d),active=validRun(d);
 return '<div class="panel coachbox"><div class="between"><div><div class="eyebrow">BUGÜNÜN KOÇU</div><h2>'+q.profile.name+'</h2></div>'+tag(q.mode==='kisa'?'≈5 dk':'≈15 dk','gold')+'</div><p class="dim small">'+q.profile.tip+'</p><div class="row wrap coachactions"><a class="btn primary" href="'+href(l.coach&&!l.coach.end?'antrenman':'koc',d)+'">'+(l.coach&&!l.coach.end?'Seansa dön':active?'Bugünkü planı aç':'Planı gör')+'</a></div></div>'
}
function coachHome(d){
 const q=dayCoach(d),l=log(d),p=q.p;
 let ph=p.weights?(p.light?'Düşük yükte hareket':'Kuvvet çalışması'):'Aktif toparlanma';
 if(l.sleep!==null&&l.sleep<4) ph='Dinlenme veya çok hafif yürüyüş';
 const opt=(o,n)=>Object.entries(o).map(([v,a])=>'<option value="'+v+'" '+(v===n?'selected':'')+'>'+(a.name??a)+'</option>').join('');
 const locked=l.coach!==null&&l.coach!==undefined;
 return back('/','Bugün')+intro('VARDİYAYA GÖRE','Bugünün koçu',fdate(d)+' • '+q.profile.tip)+
 '<form data-form="coachprefs" data-day="'+d+'" class="panel stack"><div class="fields"><label><span class="hint">Bugünkü vardiya</span><select name="shift">'+opt(SHIFTS,q.sh)+'</select></label><label><span class="hint">Ayırabileceğin süre</span><select name="mode">'+opt(MODES,q.mode)+'</select></label></div><p id="coach-suggest" class="small dim">Öneri: '+MODES[q.advise]+'. '+(locked?'Başlanan seansın hareketleri değişmez.':'İstersen süreni kendin seç.')+'</p><button '+(!validRun(d)||locked?'disabled':'')+'>Planı kaydet</button></form>'+
 section('Bugünkü adımlar','<div class="stack">'+panel(ph,'<p class="dim">'+(q.mode==='kisa'?'Kısa sürüm: en azıyla başla. Hareket kötüleşirse bırak.':'Standart sürüm: ısın, kontrollü setler yap, gerekiyorsa süreyi uzat.')+'</p><a class="btn primary" href="'+href('antrenman',d)+'">'+(l.coach?.end?'Seans özetini gör':l.coach?'Seansa dön':'Antrenmanı aç')+'</a>')+
 panel('Ses • '+p.voice[0],'<p class="dim">'+(q.mode==='kisa'?'Bir dakika rahat çalışmak da yeterli.':'Rehberdeki ses çalışmasını doğal tonunda yap.')+'</p><a class="btn" href="'+href('ses',d)+'">Ses pratiğine git</a>')+
 panel('Günün küçük görevi','<p>'+p.comm+'</p><a class="btn" href="'+href('karakter',d)+'">İletişim pratiğine git</a>')+'</div>')+
 '<p class="section dim small">Kaçan görevleri yeni güne taşımıyorum. Geçmiş kayıtlar Program’da durur.</p>';
}
function startCoach(d,m){
 if(!validRun(d)||!Object.hasOwn(MODES,m))return false;
 const l=setlog(d),q=dayCoach(d);if(l.coach)return false;
 const walk=!q.p.weights||(l.sleep!==null&&l.sleep<4);
 const light=q.p.light, n=m==='kisa'||light?1:2;
 const a=walk?['walk']:m==='kisa'||light?q.p.moves.slice(0,2):q.p.moves;
 const steps=a.flatMap(k=>Array.from({length:n},(_,i)=>({k,set:i+1,value:0,res:null})));
 l.coach={shift:q.sh,mode:m,steps,start:Date.now(),end:null,rest:0,walk,partial:false};
 return save()
}
function exerciseSession(d){
 const l=log(d),q=dayCoach(d),w=l.coach;
 const title=back('/koc/'+d,'Bugünün koçu')+intro('ADIM ADIM • '+fdate(d),'Antrenman',w?MODES[w.mode]:'Hazır hissettiğinde başla. Ağrı veya baş dönmesinde dur.');
 if(!w) return title+panel('Başlamadan önce','<p class="dim">Kısa planı hafif ısınmayla başlat. Standart kuvvet seansı öncesinde 3–5 dakika rahatça ısın. Set sırasında tekniğin bozulmaya başlarsa bırak.</p><div class="row wrap coachactions"><button class="primary" data-action="coach-start" data-mode="'+q.mode+'" data-day="'+d+'" '+(!validRun(d)?'disabled':'')+'>'+MODES[q.mode]+'ı başlat</button><a class="btn" href="'+href('koc',d)+'">Süreyi değiştir</a></div>');
 const done=w.steps.filter(x=>x.res==='done'),i=w.steps.findIndex(x=>!x.res);
 if(w.end||i===-1){
  const pp=done.filter(x=>x.k==='push').reduce((n,x)=>n+x.value,0);
  return title+panel(w.partial?'Seans burada bitti':'Seans tamamlandı','<p><b>'+done.length+'</b> / '+w.steps.length+' adım • Şınav setlerinden <b>'+pp+'</b> tekrar günlüğe kaydedildi.</p><p class="small dim">Atlanan adımlar spor görevini otomatik tamamlamaz.</p><div class="row wrap coachactions"><a class="btn primary" href="'+href('spor',d)+'">Spor kaydını aç</a><a class="btn" href="#/ilerleme">İlerlemeyi gör</a></div>')
 }
 const set=w.steps[i],mov=MOVES[set.k],wait=Math.max(0,Math.ceil((w.rest-Date.now())/1000)), timed=['walk','plank'].includes(set.k);
 const mode=w.mode==='kisa';
 return title+
 (wait>0?'<section class="panel restbox"><div class="eyebrow">SET ARASI</div><h2 id="coach-count" aria-live="off">'+pad(Math.floor(wait/60))+':'+pad(wait%60)+'</h2><p class="dim small">Hazır olmadan başlamak zorunda değilsin.</p><button data-action="coach-rest" data-day="'+d+'">Dinlenmeyi bitir</button></section>':'')+
 '<section class="panel section" id="coach-step"><div class="between"><div><div class="eyebrow">ADIM '+(i+1)+' / '+w.steps.length+'</div><h2>'+mov[0]+'</h2></div>'+tag('Set '+set.set)+'</div><p class="dim small">'+mov[3]+'</p><p class="warn small">'+mov[7]+'</p>'+draw(mov[8])+
 '<form class="stack coachactions" data-form="coachset" data-day="'+d+'"><label><span class="hint">'+(set.k==='walk'?'Yürüdüğün dakika':set.k==='plank'?'Yaptığın saniye':'Yaptığın tekrar'+(['lunge','dead'].includes(set.k)?' (her taraf)':''))+'</span><input aria-label="Yapılan miktar" name="value" type="number" inputmode="numeric" min="1" max="'+(set.k==='walk'?60:set.k==='plank'?180:100)+'" step="1" value="'+(set.k==='walk'?(mode?5:12):set.k==='plank'?15:mode?5:8)+'" required></label>'+
 '<div class="row wrap"><button type="submit" class="primary" '+(wait?'disabled':'')+'>Seti kaydet</button><button type="button" class="plain" data-action="coach-skip" data-day="'+d+'" '+(wait?'disabled':'')+'>Bu seti atla</button><a class="btn plain" href="'+href('egzersiz',set.k+'/'+d)+'">Teknik</a></div></form></section>'+
 '<div class="section"><button class="plain" data-action="coach-end" data-day="'+d+'">Seansı burada bitir</button></div>'
}
function endCoach(d,w){
 const l=setlog(d);
 w.end=Date.now();w.rest=0;w.partial=w.steps.some(x=>x.res!=='done');
 if(!w.partial)l.done.spor=true;
}
function applySet(d,v){
 if(!validRun(d))return;
 const l=setlog(d),w=l.coach;
 if(!w||w.end||w.rest>Date.now())return;
 const z=w.steps.find(x=>!x.res);if(!z)return;
 const max=z.k==='walk'?60:z.k==='plank'?180:100;
 if(v!==null&&(!Number.isInteger(v)||v<1||v>max))return;
 z.res=v===null?'skip':'done';z.value=v??0;
 if(v!==null&&z.k==='push')l.push=Math.min(5000,l.push+v);
 if(w.steps.filter(x=>x.k===z.k).every(x=>x.res==='done'))l.moves[z.k]=true;
 if(w.steps.every(x=>x.res))endCoach(d,w);
 else w.rest=v===null?0:Date.now()+(w.mode==='kisa'?45:60)*1000;
 save();render();if(v!==null)notify(z.k==='push'?'Set kaydedildi, şınav sayacına eklendi.':'Set kaydedildi.')
}
function coachWeek(){
 const list=Array.from({length:7},(_,i)=>plus(local(),-i)).map(d=>({d,l:log(d)}));
 const runs=list.filter(x=>x.l.coach).map(x=>x.l.coach), completer=runs.filter(w=>w.end&&!w.partial).length;
 const rows=Object.entries(MODES).map(([id,t])=>{
   const a=runs.filter(w=>w.mode===id), b=a.filter(w=>w.end&&!w.partial).length;return [t,b,a.length];
 });
 const sr=Object.entries(SHIFTS).filter(([id])=>id!=='bos').flatMap(([id,sh])=>{
   const aa=runs.filter(w=>w.shift===id),b=aa.filter(w=>w.end&&!w.partial).length;
   return aa.length?[sh.name+': '+b+'/'+aa.length+' seans tamamlandı.']:[]
 });
 const cmp=rows.every(r=>r[2]>=2)?(rows[0][1]/rows[0][2]>rows[1][1]/rows[1][2]?'Bu hafta kısa seansları daha sık tamamladın.':rows[0][1]/rows[0][2]<rows[1][1]/rows[1][2]?'Bu hafta standart seansları daha sık tamamladın.':'Bu hafta iki sürenin bitirme oranı aynı.'):'İki süreyi kıyaslamak için her birinden en az iki seans kaydet.';
 const restDays=list.filter(x=>x.l.sleep!==null&&x.l.sleep<6).length;
 return section('Son 7 gün • Koç özeti',panel('Sana ne uydu?',runs.length?'<p>'+cmp+'</p><p class="dim small">Başlanan seans: '+runs.length+' • Tamamlanan: '+completer+'</p><ul class="list small">'+rows.map(([t,b,a])=>'<li>'+t+': '+b+'/'+a+'</li>').join('')+sr.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(restDays?'<p class="dim small">6 saatin altında uyku girişi yaptığın '+restDays+' gün var. Böyle günlerde kısa plan veya dinlenme daha uygun olabilir.</p>':''):'<p class="dim">Henüz rehberli seans yok. Bir seans başlattığında tamamladığın süreleri ve vardiyaları burada görürsün.</p>'));
}
function coachSettings(){
 const active=s.weekShift??{};
 return section('Haftalık vardiya şablonu','<form data-form="coachweek" class="panel stack"><p class="dim small">Günlük vardiyayı seçmezsen bu şablon kullanılır. İstediğin gün için koç ekranından üstüne yazabilirsin.</p><div class="fields">'+unit.map((x,i)=>'<label><span class="hint">'+x+'</span><select aria-label="'+x+' vardiya" name="w'+i+'">'+Object.entries(SHIFTS).map(([k,a])=>'<option value="'+k+'" '+((active[i]??'bos')===k?'selected':'')+'>'+a.name+'</option>').join('')+'</select></label>').join('')+'</div><button>Vardiya şablonunu kaydet</button></form>');
}
let coachTimer;
function coachRefresh(d){
 clearInterval(coachTimer);
 if(!$('#coach-count'))return;
 const controller=()=>{
  const el=$('#coach-count');if(!el){clearInterval(coachTimer);return}
  const rest=log(d).coach?.rest??0,left=Math.max(0,Math.ceil((rest-Date.now())/1000));
  if(!left){clearInterval(coachTimer);render();notify('Dinlenme tamam. Hazır olduğunda sonraki sete başla.')}
  else el.textContent=pad(Math.floor(left/60))+':'+pad(left%60);
 };
 coachTimer=setInterval(controller,250);
}
function comparison(){
 return '<section class="panel section"><h2>Ses kıyası</h2><p class="dim small">1, 7, 14 ve 30. günlerde aynı metni, aynı mikrofon uzaklığında, doğal sesinle kaydet. Yalnızca anlaşılabilirliği, rahatlığı ve temponu karşılaştır.</p><p>“'+fixedText+'”</p><div id="voice-compare" class="stack coachactions"></div></section>';
}

function renderCompare(items){
 const box=$('#voice-compare');if(!box)return;
 box.innerHTML=MILE.map(n=>{
  const d=plus(s.start,n-1), r=items.filter(x=>x.date===d&&x.reference===true).at(-1);
  if(!r)return '<div class="voice-milestone"><b>'+n+'. gün</b><span class="dim small">'+(d>local()?'Henüz gelmedi':'Kıyas kaydı yok')+'</span></div>';
  const url=URL.createObjectURL(r.blob);mediaUrls.push(url);
  return '<div class="voice-milestone"><b>'+n+'. gün</b><audio aria-label="'+n+'. gün kıyas kaydı" controls preload="metadata" src="'+url+'"></audio></div>';
 }).join('')
}

const V='1.1.0', KEY='forge.30.v1', D=86400000;
const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,'0'), local=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const asUTC=s=>Date.parse(s+'T00:00:00Z'), plus=(s,n)=>new Date(asUTC(s)+n*D).toISOString().slice(0,10), fdate=s=>new Intl.DateTimeFormat('tr-TR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(asUTC(s));
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)), pct=(a,b)=>Math.round(100*a/(b||1));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CAT=Object.fromEntries(CATEGORY.map(a=>[a[0],a]));
const clean=()=>({start:local(),logs:{},reminders:[],light:false,kg:null,weekShift:{}});
const REM_TYPES=['Sabah rutini','Spor zamanı','Ses egzersizi','Akşam bakımı','Uyku hazırlığı','Günlük görevleri gözden geçir'];
let s=clean(), dateSeen=local(), notifyId, mediaUrls=[];
try{const saved=localStorage.getItem(KEY);if(saved)s=check(JSON.parse(saved));else {const old=localStorage.getItem('forge-30-v1');if(old)s=migrate(JSON.parse(old))??s;localStorage.setItem(KEY,JSON.stringify(s))}}catch{setTimeout(()=>notify('Cihaz depolamasına erişilemedi. Ayarlardan yedek al.'),250)}
function check(o){
 if(!o||!validDate(o.start)||!o.logs||typeof o.logs!=='object'||Array.isArray(o.logs))throw Error('Yedek biçimi geçersiz.');
 const n={...clean(),start:o.start,light:o.light===true,kg:num(o.kg,35,250)};for(let i=0;i<7;i++)if(Object.hasOwn(SHIFTS,o.weekShift?.[i]))n.weekShift[i]=o.weekShift[i];
 for(const [d,z] of Object.entries(o.logs).slice(0,1000)){
  if(!validDate(d)||!z||typeof z!=='object')continue;
  const done={};for(const c of CATEGORY)if(z.done?.[c[0]]===true)done[c[0]]=true;
  const moves={};for(const k of Object.keys(MOVES))if(z.moves?.[k]===true)moves[k]=true;
  n.logs[d]={done,moves,push:num(z.push,0,5000)??0,sleep:num(z.sleep,0,24),water:num(z.water,0,12),note:String(z.note??'').slice(0,3000),tired:['iyi','orta','yorgun'].includes(z.tired)?z.tired:'',voice:num(z.voice,0,120),shift:Object.hasOwn(SHIFTS,z.shift)?z.shift:null,coachMode:Object.hasOwn(MODES,z.coachMode)?z.coachMode:null,coach:coachRead(z.coach)};
 }
 n.reminders=Array.isArray(o.reminders)?o.reminders.filter(r=>r&&/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)&&REM_TYPES.includes(r.type)&&Array.isArray(r.days)).slice(0,50).map(r=>({type:r.type,time:r.time,days:r.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6)})).filter(r=>r.days.length):[];
 return n
}
function validDate(v){if(typeof v!=='string'||!/^20\d\d-\d\d-\d\d$/.test(v)||!Number.isFinite(asUTC(v)))return false;return new Date(asUTC(v)).toISOString().slice(0,10)===v}
function num(v,lo,hi){if(v===null||v===''||v===undefined)return null;v=Number(v);return Number.isFinite(v)&&v>=lo&&v<=hi?v:null}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{notify('Kayıt yazılamadı. Depolama alanını kontrol edip yedek al.');return false}}
function notify(msg){const n=$('#toast');n.textContent=msg;clearTimeout(notifyId);notifyId=setTimeout(()=>n.textContent='',3300)}
function log(d){return s.logs[d]??{done:{},moves:{},push:0,sleep:null,water:null,note:'',tired:'',voice:null}}
function setlog(d){return s.logs[d]??=log(d)}
function day(d=local()){return Math.round((asUTC(d)-asUTC(s.start))/D)+1}
function phase(n){return Math.min(3,Math.floor((clamp(n,1,30)-1)/7))}
function program(d){
 const n=clamp(day(d),1,30), i=n-1, ph=phase(n), l=log(d), light=s.light||l.tired==='yorgun'||(l.sleep!==null&&l.sleep<6);
 let moves=TRAIN[i]??['walk'];if(light&&TRAIN[i])moves=moves.slice(0,3);
 return {n,ph,light,moves,weights:TRAIN[i]!==null,voice:VOICES[VOICE_DAYS[i]],post:POSTURE[i%7],comm:COMM[i],quote:[Q1[i],Q2[i]]}
}
function validRun(d){return day(d)>=1&&day(d)<=30&&d<=local()}
function counts(d){return CATEGORY.filter(([id])=>log(d).done[id]).length}
const unit=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
function totals(){
 let total=0,active=0,best=0,run=0,push=0,voice=0,moves=0,sleep=0,ns=0,cats={};
 for(let i=0;i<30;i++){
  const d=plus(s.start,i);if(d>local())break;const l=log(d), c=counts(d);
  total+=c;if(c)active++;run=c===6?run+1:0;best=Math.max(best,run);
  push+=l.push||0;voice+=l.voice??(l.done.ses?program(d).voice[3]:0);moves+=Object.keys(l.moves).length;
  if(l.sleep!==null){sleep+=l.sleep;ns++}
  for(const [id] of CATEGORY)if(l.done[id])cats[id]=(cats[id]||0)+1;
 }
 let streak=0;let x=local()>plus(s.start,29)?plus(s.start,29):local();if(x===local()&&counts(x)<6)x=plus(x,-1);
 while(x>=s.start&&counts(x)===6){streak++;x=plus(x,-1)}
 return {total,active,best,streak,push,voice,moves,sleep:ns?(sleep/ns).toLocaleString('tr-TR',{maximumFractionDigits:1})+' sa':'—',cats}
}
const ICON={
home:'M3 10 12 3l9 7v10H3z M9 20v-6h6v6',calendar:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M8 14h2 M14 14h2 M8 17h2',barbell:'M3 8v8 M6 6v12 M18 6v12 M21 8v8 M6 12h12 M3 12h3 M18 12h3',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M9 22h6',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',figure:'M12 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z M6 9l6 1 6-1 M12 8v7 M12 15l-4 6 M12 15l4 6',compass:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M16 8l-2 6-6 2 2-6z',moon:'M18 16A8 8 0 1 1 9 5c-1 6 3 11 9 11z M17 3v5 M14.5 5.5h5',chart:'M4 20h16 M7 17v-6 M12 17V6 M17 17V9',gear:'M4 7h16 M4 17h16 M9 4v6 M15 14v6',grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',check:'m5 12 4 4L19 6',plus:'M12 5v14 M5 12h14',arrow:'m9 6 6 6-6 6'
};
const ico=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICON[k]+'"/></svg>';
const tag=(t,cl='')=>'<span class="tag '+cl+'">'+t+'</span>', main=()=>$('#icerik'), href=(r,d)=>'#/'+r+(d?'/'+d:'');
const panel=(title,body,cl='')=>'<section class="panel '+cl+'"><h2>'+title+'</h2>'+body+'</section>';
const section=(title,body,tail='')=>'<section class="section"><div class="between heading"><h2>'+title+'</h2>'+tail+'</div>'+body+'</section>';
const intro=(k,h,p)=>'<div class="intro"><div class="eyebrow">'+k+'</div><h1>'+h+'</h1>'+(p?'<p class="dim">'+p+'</p>':'')+'</div>';
const metric=(a,b)=>'<div class="metric"><strong>'+a+'</strong><span>'+b+'</span></div>';
const back=(link='/',text='Geri')=>'<a class="back" href="#'+link+'">‹ '+text+'</a>';
const tracker=(cat,d)=>'<button data-action="toggle" data-id="'+cat+'" data-day="'+d+'" aria-pressed="'+Boolean(log(d).done[cat])+'" aria-label="'+esc(CAT[cat][1]+' '+(log(d).done[cat]?'işaretini kaldır':'tamamla'))+'" '+(!validRun(d)?'disabled':'')+'>'+ (log(d).done[cat]?ico('check'):ico('plus'))+'</button>';
function nav(route){const group=CATEGORY.some(([k])=>k===route)||route==='egzersiz'?'alanlar':(route==='koc'||route==='antrenman'?'':route);
 $('#nav').innerHTML=[['','Bugün','home'],['program','Program','calendar'],['alanlar','Alanlar','grid'],['ilerleme','İlerleme','chart'],['ayarlar','Ayarlar','gear']].map(([r,n,i])=>'<a href="'+href(r)+'" '+(r===group?'aria-current="page"':'')+'>'+ico(i)+'<span>'+n+'</span></a>').join('')
}
function catGrid(){const t=totals();return '<div class="grid">'+CATEGORY.map(([k,n,sub,i])=>'<a class="tile" href="'+href(k)+'">'+ico(i)+'<h3>'+n+'</h3><p>'+sub+'</p><div class="track" style="--p:'+pct(t.cats[k]||0,30)+'%" aria-label="'+(t.cats[k]||0)+' / 30 gün"></div></a>').join('')+'</div>'}
function tasks(d){const p=program(d), titles=[p.light?(p.weights?'Hafif kuvvet günü':'Hafif hareket'):(p.weights?'Kuvvet antrenmanı':'Aktif toparlanma'),p.voice[0],'Sabah ve akşam rutini',p.post[0],'Günün iletişim görevi','Uyku, su ve toparlanma'];
 return '<div class="stack">'+CATEGORY.map(([k,n],i)=>'<div class="task">'+tracker(k,d)+'<a href="'+href(k,d)+'"><span class="link-label">'+n+'</span><h3>'+titles[i]+'</h3></a></div>').join('')+'</div>'
}
function home(){
 const d=local(), active=clamp(day(d),1,30), p=program(d), t=totals(), c=counts(d), pr=pct(t.total,180);
 return '<div class="hero"><div><div class="date">'+fdate(d)+'</div><div class="eyebrow">GÜN '+pad(active)+' / 30 • '+PHASES[p.ph]+'</div><h1>Kendini yeniden inşa et.</h1><p class="dim">'+(day(d)>30?'30 gün tamamlandı. Kayıtların ilerleme ekranında.':day(d)<1?'Programın '+fdate(s.start)+' tarihinde başlıyor.':'Bugünün işi, yarının gücü.')+'</p></div><div class="ring" style="--p:'+pr+'%" aria-label="Genel ilerleme yüzde '+pr+'"><span>%'+pr+'<small>GENEL</small></span></div></div><div class="numbers">'+metric(c+'/6','Bugünkü görev')+metric(t.streak,'Tam gün serisi')+metric(t.push,'Toplam şınav')+'</div>'+
 '<div class="section">'+coachSummaryCard(d)+'</div>'+ (p.light?'<div class="section callout small">Hafif gün etkin. Setleri azalt ve nefesini zorlayacak tempodan kaçın.</div>':'')+
 section('Bugünün planı',tasks(d),'<a class="chip" href="#/program">30 gün ›</a>')+
 section('İki not', '<div class="quote-grid"><blockquote class="quote" style="margin:0"><span class="eyebrow">DİSİPLİN</span>'+p.quote[0]+'</blockquote><blockquote class="quote" style="margin:0"><span class="eyebrow">KARAKTER</span>'+p.quote[1]+'</blockquote></div>')+
 section('Gelişim alanları',catGrid());
}
function calendar(d){
 return '<div class="daygrid">'+Array.from({length:30},(_,i)=>{const a=plus(s.start,i),n=counts(a);return '<a href="'+href('program',a)+'" class="'+(n===6?'done':'')+'" aria-current="'+(d===a)+'" aria-label="'+(i+1)+'. gün, '+n+' görev">'+pad(i+1)+'<span>'+n+'/6</span></a>'}).join('')+'</div>'
}
function plan(d){
 const p=program(d);
 return intro('30 GÜNLÜK YOL','Program','Gün seç, egzersizleri aç, geçmiş görevleri sonradan işaretle.')+
 panel('Program takvimi',calendar(d))+
 section(p.n+'. gün • '+PHASES[p.ph],'<p class="dim small heading">'+fdate(d)+(d>local()?' • Önizleme; işaretleme günü gelince açılır.':'')+'</p>'+tasks(d)+
 '<form class="panel section" data-form="note" data-day="'+d+'"><label><span class="hint">Günün notu</span><textarea maxlength="3000" name="note" '+(!validRun(d)?'disabled':'')+'>'+esc(log(d).note)+'</textarea></label><button '+(!validRun(d)?'disabled':'')+'>Notu kaydet</button></form>')
}
function links(k){return '<details class="section sources"><summary>Kaynaklar ve kanıt düzeyi</summary><ul class="list">'+SOURCES[k].map(([n,u,t])=>'<li><a href="'+u+'" target="_blank" rel="noopener noreferrer">'+n+'</a><br><span class="dim small">'+t+'</span></li>').join('')+'</ul></details>'}
function doneCat(k,d){return '<div class="section row">'+tracker(k,d)+'<span class="dim">'+(log(d).done[k]?'Günlük görev tamamlandı':'Bu günün görevini tamamla')+'</span></div>'}
function dose(k,p){if(k==='walk')return p.light?'5–10 dk rahat tempo':'10–20 dk rahat tempo';const sets=p.light?1:p.ph===0?2:3;return sets+' set × '+(k==='plank'?[15,20,25,30][p.ph]+' sn':(k==='push'||k==='pike')?['4–8','6–9','7–10','8–12'][p.ph]:['6–8','8–10','8–12','10–12'][p.ph]+(k==='lunge'||k==='dead'?' / yan':''))+' • '+(p.light?'90':'60–90')+' sn ara'}
function sport(d,p){
 return panel(p.weights?'Bugünün kuvvet çalışması':'Bugün aktif toparlanma','<p class="dim">'+(p.light?'Yorgunluk modu: yükü azalt. Hareket bozulursa dur; çok uykusuzsan yürüyüş veya dinlenme daha iyi.':p.weights?'3–5 dakika hafif hareketle ısın. Seti, düzgün yapabileceğin 2–3 tekrar daha varken bitir.':'Bugün ağır set yok. Rahat yürüyüş veya dinlenme yeterli.')+'</p>')+
 section('Hareketler','<div class="stack">'+p.moves.map(k=>moveLink(k,p,d)).join('')+'</div>')+
 '<form class="panel section" data-form="push" data-day="'+d+'"><h2>Şınav sayacı</h2><p class="dim small">Bugünün toplamı: <strong>'+log(d).push+'</strong>. Rehberli seansta kaydedilen şınavlar burada görünür. Yalnızca henüz kaydetmediğin tekrarları ekle.</p><div class="row wrap"><label><span class="hint">Bugüne ekle</span><input aria-label="Eklenecek şınav" name="n" type="number" min="1" max="500" step="1" value="10" inputmode="numeric" required></label><button type="submit" class="primary" '+(!validRun(d)?'disabled':'')+'>Ekle</button><button type="button" class="plain" data-action="pushminus" data-day="'+d+'" '+(!validRun(d)?'disabled':'')+'>−1</button></div></form>'+
 '<details class="section"><summary>Tüm hareket rehberi</summary><div class="stack">'+Object.keys(MOVES).map(k=>moveLink(k,p,d)).join('')+'</div></details>'
}
function moveLink(k,p,d){return '<a class="panel between" href="'+href('egzersiz',k+'/'+d)+'"><div><h3>'+MOVES[k][0]+(log(d).moves[k]?' ✓':'')+'</h3><p class="dim small">'+dose(k,p)+'</p></div>'+ico('arrow')+'</a>'}
const poses={
push:[[65,84,86,101,132,112,185,134,83,151],[70,121,94,128,139,142,185,151,87,151]],
squat:[[113,54,112,77,114,112,125,133,130,151],[97,87,100,107,110,132,144,133,132,151]],
row:[[88,66,103,84,145,111,160,133,166,151],[89,67,103,86,145,111,160,133,166,151]],
dead:[[62,135,86,143,128,145,129,109,158,111],[62,135,86,143,128,145,152,145,183,146]],
lunge:[[114,54,113,80,113,111,141,132,145,151],[109,87,108,109,112,129,145,129,145,152]],
bridge:[[61,141,84,145,132,149,150,117,185,151],[62,141,83,143,135,115,157,113,185,151]],
pike:[[73,96,98,110,138,69,166,108,186,151],[76,124,101,126,140,80,168,113,186,151]],
plank:[[62,105,82,117,134,130,164,141,186,152],[62,105,82,117,134,130,164,141,186,152]],
walk:[[113,56,113,79,115,111,142,129,154,151],[113,56,113,79,115,111,100,134,92,151]]
};
function draw(k){
 function pose(a,i){const [x,y,sh,sy,hx,hy,kx,ky,fx,fy]=a;let arms;
 if(['push','pike'].includes(k))arms=sh+','+sy+' '+(i?sh+10:sh-2)+','+((sy+151)/2)+' 85,151';
 else if(k==='plank')arms=sh+','+sy+' 82,151 58,151';
 else if(k==='dead')arms=sh+','+sy+' '+(i?46:85)+','+(i?145:107)+' '+(i?30:87)+','+(i?145:92);
 else if(k==='bridge')arms=sh+','+sy+' 109,151 136,151';
 else if(k==='row')arms=sh+','+sy+' '+(i?130:109)+','+(i?93:120)+' '+(i?140:115)+','+(i?108:146);
 else arms=sh+','+sy+' '+(i?125:102)+','+(sy+12)+' '+(i?149:97)+','+(sy+20);
 const lx=k==='lunge'?'78,141 56,151':k==='walk'?(i?'141,132 152,151':'101,131 86,151'):k==='dead'?'126,116 150,118':null;
 return '<g class="p'+(i+1)+'"><circle cx="'+x+'" cy="'+y+'" r="11" fill="#e5ca86" stroke="none"/><polyline points="'+sh+','+sy+' '+hx+','+hy+' '+kx+','+ky+' '+fx+','+fy+'"/><polyline points="'+arms+'"/>'+(lx?'<polyline opacity=".66" points="'+hx+','+hy+' '+lx+'"/>':'')+'</g>'
 }
 return '<svg class="exercise-svg" viewBox="0 0 240 173" role="img" aria-label="Başlangıç ve bitiş pozisyonu çizimi"><path d="M25 154h191" stroke="#799276" stroke-width="2"/><g fill="none" stroke="#d8e9ae" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+poses[k].map(pose).join('')+'</g></svg>'
}
function exercise(k,d){
 const m=Object.hasOwn(MOVES,k)?MOVES[k]:null,p=program(d);if(!m)return intro('HAREKET','Hareket bulunamadı','Spor ekranından bir hareket seç.')+back('/spor','Spora dön');
 return back('/spor/'+d,'Spor')+intro('HAREKET REHBERİ',m[0],m[1])+
 '<div class="stack">'+draw(m[8])+'<button data-action="pause" aria-pressed="false">Animasyonu duraklat</button>'+
 panel('Nasıl yapılır?', '<p class="dim">'+m[2]+'</p><p>'+m[3]+'</p><p>'+tag(dose(k,p),'gold')+'</p>', 'prose')+
 panel('Seviyene uyarla','<p><b>Başlangıç:</b> '+m[4]+'</p><p><b>İleri:</b> '+m[5]+'</p><p><b>Yaygın hata:</b> '+m[6]+'</p><p class="warn">'+m[7]+'</p>')+'</div>'+
 '<button class="section primary" data-action="move" data-id="'+k+'" data-day="'+d+'" aria-pressed="'+Boolean(log(d).moves[k])+'" '+(!validRun(d)?'disabled':'')+'>'+(log(d).moves[k]?'Tamamlandı ✓ (geri al)':'Hareketi tamamla')+'</button>'+links('spor')
}

function voice(d,p){
 const v=p.voice,l=log(d);
 return panel(v[0],'<p class="dim">'+v[1]+'</p><p>'+v[2]+'</p><p>'+tag(v[3]+' dakika','gold')+'</p><p class="warn">Doğal konuşma aralığında kal. Ağrı veya kısıklık olursa dur. Daha kalın bir ses için boğazı sıkma; amaç rahat ve net konuşmak.</p>')+
 '<form class="panel section" data-form="voice" data-day="'+d+'"><h2>Ses süresini kaydet</h2><div class="row wrap"><label><span class="hint">Dakika</span><input type="number" name="minutes" min="0" max="120" value="'+(l.voice??v[3])+'" required></label><button '+(!validRun(d)?'disabled':'')+'>Kaydet</button></div></form>'+
 '<section class="panel section"><h2>Ses günlüğü</h2><p class="dim small">İlk ve sonraki kayıtlarında aynı metni, aynı uzaklıktan oku. Kayıt yalnızca bu cihazda saklanır. Otomatik perde veya sağlık değerlendirmesi yapılmaz.</p><div class="row wrap"><button id="record" data-action="record" data-day="'+d+'">Mikrofonla kaydet</button><button id="stop" data-action="stop" disabled>Durdur ve sakla</button></div><p id="mic-status" class="small dim" role="status">En fazla 60 saniye.</p><div id="audio-list" class="stack"></div><label class="checkrow coachactions"><input id="reference-rec" type="checkbox" '+(MILE.includes(day(d))?'checked':'')+'> Bu kayıtta kıyas metnini okuyacağım</label><p class="dim small">“'+fixedText+'”</p></section>'+comparison()
}
function care(d,p){
 const tips=['Sıcak duş yerine ılık su kullan.','Yeni ürünü tek tek dene; cilt tepkisini gözlemle.','Sakal altında tahriş varsa agresif peeling yapma.','Dışarı çıkacaksan dudak koruyucunu da düşün.','Uyandıktan sonra şişkinlik fark edersen uyku ve tuz alışkanlıklarını gözden geçir.','Tarz seçerken yüz oranı ve saç dokusunu birlikte düşün.','Çeneyi ve dişleri sıkmadığını gün içinde kontrol et.'];
 return '<div class="stack">'+panel('Sabah','<ol class="list"><li>Cildini ılık su veya nazik bir temizleyiciyle temizle.</li><li>İhtiyacına göre nemlendirici uygula.</li><li>Dışarıda açık kalan bölgelere geniş spektrumlu SPF 30+ sür. Uzun süre dışarıdaysan etikete göre tazele.</li></ol>','prose')+
 panel('Akşam','<ol class="list"><li>Güneş koruyucuyu ve kiri nazikçe temizle.</li><li>Nemlendir, dudak ve sakal bölgesinde tahrişi izle.</li><li>Dişlerini florürlü diş macunuyla fırçala; düzenli diş arası temizliği yap.</li></ol>','prose')+
 panel('Bugünün bakım notu','<p>'+tips[(p.n-1)%tips.length]+'</p>')+
 panel('Saç, sakal ve yüz hattı','<p>Yuvarlak yüzde daha kısa yanlar ve üstte hacim; uzun yüzde yanlarda az hacim veya daha kısa üst denenebilir. Bu, görünüm tercihi; zorunlu kural değil.</p><p>Yeterli uyku ve düzenli bakım dinç görünümü destekler. Yüze özgü yağ yakımı veya yetişkinde “mewing” ile kemik dönüşümü kanıtlanmış değil. Aşırı sakız, jawline cihazı ve sert baskıdan kaçın.</p>','prose')+'</div>'
}
function posture(d,p){
 return '<div class="stack">'+panel(p.post[0],'<p>'+p.post[1]+'</p><p>'+tag('5–10 dakika','gold')+'</p><p class="warn">Keskin ağrı, baş dönmesi veya uyuşmada dur. Boynu veya omuzları bir pozisyona kilitleme.</p>')+
 panel('Günlük prova','<p>60 saniye konuş. Ayakların yere bassın, çene rahat kalsın. Karşı tarafa ara sıra doğal biçimde bak; anlaşılır, ölçülü bir el hareketi yeterli. Otururken pozisyonunu sık sık değiştir.</p>','prose')+'</div>'
}
function character(d,p){
 return '<div class="stack">'+panel('Bugünün uygulaması','<p>'+p.comm+'</p><p class="dim">Mümkünse gerçek bir konuşmada dene. Sonra ne yaptığını ve bir dahaki sefere neyi değiştireceğini not et.</p><a class="btn" href="'+href('program',d)+'">Günün notuna git</a>')+
 panel('Güçlü ama sakin','<p>Netlik ve sorumluluk başkalarına üstünlük kurmak, saldırgan olmak veya duyguları bastırmak değildir. Gerginlikte önce bedenindeki hissi fark et, sonra amacına uygun bir yanıt seç.</p>','prose')+'</div>'
}
function recovery(d,p){
 const l=log(d),k=s.kg, pa=k?Math.round(k*1.2)+'–'+Math.round(k*1.6)+' g/gün':'yaklaşık 1,2–1,6 g/kg/gün';
 return '<form class="panel" data-form="recovery" data-day="'+d+'"><h2>Günlük kayıt</h2><div class="fields"><label><span class="hint">Uyku (saat)</span><input name="sleep" type="number" inputmode="decimal" min="0" max="24" step="0.1" value="'+(l.sleep??'')+'"></label><label><span class="hint">Su (litre)</span><input name="water" type="number" inputmode="decimal" min="0" max="12" step="0.1" value="'+(l.water??'')+'"></label><label><span class="hint">Yorgunluk</span><select name="tired"><option value="">Seçilmedi</option>'+[['iyi','Dinç'],['orta','Orta'],['yorgun','Yorgun']].map(([v,n])=>'<option value="'+v+'" '+(v===l.tired?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><button class="primary" '+(!validRun(d)?'disabled':'')+'>Verileri kaydet</button></form>'+
 section('Vardiyaya göre plan','<div class="stack">'+panel('Uyku ve yük ayarı','<p>Uyku hedefin 7–9 saat; sabit bir saat şart değil. Vardiyadan sonra ulaşabildiğin en düzenli ve yeterli uyku bloğunu koru. Çok uykuluysan kuvvet antrenmanı yerine dinlen. Uykulu araç kullanma.</p><p>6 saatin altında ya da “yorgun” kaydında uygulama hafif plan önerir. Bu otomatik eşik tıbbi sınır değildir.</p>','prose')+
 panel('Yemek ve su','<p>Öğünlerde bir protein kaynağı, sebze/meyve ve yeterli enerji hedefle. Sağlıklı ve aktif yetişkin için pratik protein aralığı '+pa+'. İhtiyaç kişiden kişiye değişir; böbrek hastalığında kişisel sağlık danışmanlığı al.</p><p>Susuzluğuna, aktiviteye ve havaya göre su iç. Takviye veya hormon artırıcı ürün gerekmez.</p><a class="btn" href="#/ayarlar">İsteğe bağlı ağırlık ayarı</a>','prose')+'</div>')
}
function area(k,d){
 const p=program(d),cat=CAT[k];
 return back('/alanlar','Alanlar')+intro('GÜN '+pad(p.n)+' • '+PHASES[p.ph],cat[1],cat[2])+({spor:sport,ses:voice,bakim:care,durus:posture,karakter:character,toparlanma:recovery}[k])(d,p)+doneCat(k,d)+links(k)
}
function progress(d){
 const t=totals(),week=Array.from({length:5},(_,i)=>{let n=0,v=i===4?2:7;for(let j=0;j<v;j++)n+=counts(plus(s.start,i*7+j));return pct(n,v*6)});
 const bars=(arr,names)=>'<div class="charts">'+arr.map((v,i)=>'<div><div class="bar" role="img" aria-label="'+names(i)+': yüzde '+v+'"><i style="--p:'+v+'%"></i></div><span>'+names(i)+'</span></div>').join('')+'</div>';
 const dayBars=Array.from({length:30},(_,i)=>pct(counts(plus(s.start,i)),6));
 const badges=[t.active>0?'İlk adım':'',t.best>=3?'3 tam gün':'',t.push>=100?'100 şınav':'',t.total>=180?'FORGE 30':''].filter(Boolean);
 const notes=Array.from({length:30},(_,i)=>plus(s.start,i)).filter(x=>x<=local()&&log(x).note).reverse();
 return intro('KİŞİSEL KAYIT','İlerleme','Sayılar senin ritmini gösterir, performansın hakkında hüküm vermez.')+
 '<div class="numbers">'+metric(t.active,'Aktif gün')+metric(t.best,'En uzun seri')+metric(t.push,'Şınav')+metric(t.moves,'Tamamlanan hareket')+metric(t.voice+' dk','Ses çalışması')+metric(t.sleep,'Ortalama uyku')+'</div>'+
 coachWeek()+section('Haftalık tamamlanma',panel('Görev yüzdesi',bars(week,i=>(i+1)+'. hf')))+
 section('Günlük tamamlanma','<div class="panel chart-scroll">'+bars(dayBars,i=>i+1)+'</div>')+
 section('30 günlük takvim',panel('Bir güne git',calendar(d)))+
 section('Alanlara göre',catGrid())+
 section('Rozetler','<div class="panel iconlist">'+(badges.length?badges.map(x=>tag(x,'gold')).join(''):'<p class="dim">İlk görevi tamamladığında ilk rozet açılır.</p>')+'</div>')+
 section('Kişisel notlar','<div class="stack">'+(notes.length?notes.map(x=>panel(fdate(x),'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(log(x).note)+'</p>')).join(''):'<p class="dim">Program sayfasından güne not ekleyebilirsin.</p>')+'</div>')+
 section('İlerleme fotoğrafları','<div class="panel"><p class="dim small">Fotoğraf eklemek isteğe bağlı. Fotoğraf yalnızca bu cihazda ve tarayıcı profilinde saklanır.</p><label class="btn inline-file">Fotoğraf ekle<input id="photo-input" type="file" accept="image/*" aria-label="Fotoğraf ekle"></label><p class="dim small">Her fotoğraf en fazla 12 MB.</p><div class="section media-grid" id="photo-list"></div></div>')
}
function settings(){
 return intro('FORGE • '+V,'Ayarlar','Program ve kayıtlar bu cihazda. Hesap açman gerekmez.')+
 '<form class="panel" data-form="prefs"><h2>Program tercihleri</h2><div class="fields"><label><span class="hint">Başlama tarihi</span><input name="start" type="date" min="2000-01-01" max="2099-12-31" value="'+s.start+'" required></label><label><span class="hint">Ağırlık (kg, isteğe bağlı)</span><input name="kg" type="number" inputmode="decimal" min="35" max="250" step="0.1" value="'+(s.kg??'')+'"></label></div><label class="checkrow"><input type="checkbox" name="light" '+(s.light?'checked':'')+'> Hafif planı tercih et</label><p class="dim small">Başlangıcı değiştirince kayıtların takvim tarihleri korunur. Program aralığı dışına çıkan kayıtlar yedekte kalır.</p><button class="primary">Tercihleri kaydet</button></form>'+
 coachSettings()+section('Vardiya hatırlatmaları','<form class="panel" data-form="reminder"><p class="dim">Günleri ve saati seç. Farklı vardiyalar için birden çok hatırlatma ekleyebilirsin.</p><div class="fields"><label><span class="hint">Hatırlatma</span><select name="type">'+REM_TYPES.map(x=>'<option>'+x+'</option>').join('')+'</select></label><label><span class="hint">Saat</span><input name="time" type="time" value="19:00" required></label></div><div class="iconlist">'+unit.map((x,i)=>'<label class="checkrow"><input name="days" value="'+i+'" type="checkbox" '+(i>0&&i<6?'checked':'')+'>'+x+'</label>').join('')+'</div><button>Ekle</button></form><div class="section stack">'+s.reminders.map((r,i)=>'<div class="panel between"><div><h3>'+esc(r.type)+' • '+r.time+'</h3><span class="small dim">'+r.days.map(d=>unit[d]).join(', ')+'</span></div><button aria-label="'+esc(r.type)+' hatırlatmasını kaldır" data-action="remove-rem" data-i="'+i+'">Sil</button></div>').join('')+'<button data-action="ics" '+(!s.reminders.length?'disabled':'')+'>Apple Takvim dosyasını indir</button><p class="dim small">Dosyayı açıp Apple Takvim’e ekle, etkinlik uyarısının açık olduğunu kontrol et. Uygulama kendi başına arka planda bildirim göndermez. Saatleri değiştirirsen eski etkinlikleri Takvim’den kaldır ve yenisini ekle.</p></div>')+
 section('Yedek ve geri yükle','<div class="panel stack"><p class="dim small">Yedek, görevleri ve ayarları içerir. Fotoğraf ve sesleri de dahil etmeyi seçebilirsin. Dosya özel bilgiler içeriyorsa güvenli yerde sakla.</p><label class="checkrow"><input type="checkbox" id="include-media"> Fotoğraf ve sesleri de yedekle</label><button data-action="backup">JSON yedeği indir</button><label class="btn inline-file">JSON yedeğini aç<input type="file" id="restore" accept="application/json,.json" aria-label="Yedeği aç"></label></div>')+
 section('iPhone’a kur','<div class="panel"><p>Safari’de FORGE’u aç. <b>Paylaş → Ana Ekrana Ekle</b> yolunu izle. İlk çevrimiçi açılıştan sonra program çevrimdışı kullanılabilir.</p><p class="dim small" id="offline-state">Çevrimdışı durum kontrol ediliyor.</p><button data-action="update">Güncellemeyi denetle</button></div>')
}
function render(navigation=false){
 const r=location.hash.slice(1).split('/'), route=r[1]||'', current=plus(s.start,clamp(day(),1,30)-1);
 const d=validDate(r[route==='egzersiz'?3:2])?r[route==='egzersiz'?3:2]:current;
 mediaUrls.forEach(x=>URL.revokeObjectURL(x));mediaUrls=[];
 if(route!=='ses'&&rec&&rec.state==='recording')rec.stop();
 const pages={ '':home,program:()=>plan(d),alanlar:()=>intro('ALTI GELİŞİM ALANI','Alanlar','Her alanın kendi günlük rehberi ve takibi var.')+catGrid(),ilerleme:()=>progress(d),ayarlar:settings,koc:()=>coachHome(d),antrenman:()=>exerciseSession(d),egzersiz:()=>exercise(r[2],d)};
 main().innerHTML=Object.hasOwn(CAT,route)?area(route,d):Object.hasOwn(pages,route)?pages[route]():intro('FORGE','Sayfa bulunamadı','Alt menüden devam et.');
 nav(route);if(navigation){window.scrollTo(0,0);main().focus({preventScroll:true})}
 if(route==='ses')renderMedia('audio');if(route==='ilerleme')renderMedia('photo');if(route==='ayarlar')offlineState();coachRefresh(d);
}

let dbp,rec=null,mic=null,recTimer,recordDay,reg=null;
const db=()=>dbp??=new Promise((resolve,reject)=>{const a=indexedDB.open('forge-media-v1',1);a.onupgradeneeded=()=>a.result.createObjectStore('media',{keyPath:'id'});a.onsuccess=()=>resolve(a.result);a.onerror=()=>reject(a.error)});
async function mediaOp(mode,action){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('media',mode);const r=action(t.objectStore('media'));t.oncomplete=()=>ok(r?.result);t.onabort=t.onerror=()=>no(t.error||Error('Kayıt hatası'))})}
const getMedia=()=>mediaOp('readonly',x=>x.getAll());
const putMedia=x=>mediaOp('readwrite',o=>o.put(x));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
async function renderMedia(kind){
 const el=$('#'+kind+'-list');if(!el)return;
 try{const a=(await getMedia()).filter(x=>x.kind===kind).sort((a,b)=>a.at-b.at);if(!el.isConnected)return;
 if(kind==='audio')renderCompare(a);
 el.innerHTML=a.length?a.map((x,i)=>{const url=URL.createObjectURL(x.blob);mediaUrls.push(url);return '<div class="panel"><div class="small dim">'+(i===0?'İlk kayıt • ':'')+new Date(x.at).toLocaleDateString('tr-TR')+'</div>'+(kind==='audio'?'<audio controls preload="metadata" src="'+url+'"></audio>':'<img loading="lazy" src="'+url+'" alt="Özel ilerleme fotoğrafı '+(i+1)+'">')+'<button data-action="delete-media" data-id="'+esc(x.id)+'">Sil</button></div>'}).join(''):'<p class="dim small">Henüz kayıt yok.</p>'
 }catch{if(el.isConnected)el.textContent='Cihazda medya depolamaya erişilemedi.'}
}
async function startRecord(b){
 if(rec&&rec.state==='recording')return;
 if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){notify('Bu tarayıcı mikrofon kaydını desteklemiyor. Safari ve HTTPS ile tekrar dene.');return}
 b.disabled=true;
 try{
  mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(!b.isConnected){mic.getTracks().forEach(x=>x.stop());return}
  recordDay=b.dataset.day;const reference=$('#reference-rec')?.checked===true;const stream=mic,chunks=[];rec=new MediaRecorder(stream);
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=async()=>{clearTimeout(recTimer);stream.getTracks().forEach(x=>x.stop());const mime=rec.mimeType||chunks[0]?.type||'audio/mp4';rec=null;mic=null;
   try{if(chunks.length){await putMedia({id:id(),kind:'audio',at:Date.now(),date:recordDay,reference,blob:new Blob(chunks,{type:mime})});notify('Ses kaydı bu cihazda saklandı.')}}catch{notify('Ses kaydı saklanamadı.')}
   if($('#record')){ $('#record').disabled=false;$('#stop').disabled=true;$('#mic-status').textContent='En fazla 60 saniye.';renderMedia('audio')}
  };
  rec.onerror=()=>{clearTimeout(recTimer);stream.getTracks().forEach(x=>x.stop());rec=null;mic=null;if($('#record')){$('#record').disabled=false;$('#stop').disabled=true}notify('Kayıt kesildi.')};
  rec.start();$('#stop').disabled=false;$('#mic-status').textContent='Kayıt sürüyor…';recTimer=setTimeout(()=>{if(rec?.state==='recording')rec.stop()},60000)
 }catch{mic?.getTracks().forEach(x=>x.stop());mic=null;rec=null;b.disabled=false;notify('Mikrofon açılmadı. Safari’nin site izinlerini kontrol et.')}
}
function download(name,type,content){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)}
const read64=b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>no(f.error);f.readAsDataURL(b)});
const allowedMedia=(kind,m)=>kind==='photo'?/^image\/(jpeg|png|heic|heif|webp|gif|avif)$/i.test(m):/^audio\/(mp4|mpeg|wav|webm|aac|ogg|x-m4a)(;.*)?$/i.test(m);
async function backup(){
 try{const o={app:'FORGE',version:V,state:s};if($('#include-media')?.checked){o.media=[];for(const m of await getMedia())o.media.push({id:m.id,kind:m.kind,at:m.at,date:m.date,reference:m.reference===true,data:await read64(m.blob)});}
 download('forge-yedek-'+local()+'.json','application/json',JSON.stringify(o));notify('Yedek dosyası hazır.')}catch{notify('Yedek oluşturulamadı.')}
}
function migrate(o){
 if(!o||!validDate(o.start)||!o.log||typeof o.log!=='object')return null;
 const n={...clean(),start:o.start}, old=['ses','spor','durus','bakim','karakter','toparlanma'];
 for(let i=1;i<=30;i++)if(Array.isArray(o.log[i])){const done={};old.forEach((v,j)=>{if(o.log[i][j]===true)done[v]=true});n.logs[plus(n.start,i-1)]={done,moves:{}}}
 return check(n);
}
async function restore(f){
 if(!f)return;
 try{if(f.size>100*1024*1024)throw Error('Yedek 100 MB sınırını aşıyor.');const o=JSON.parse(await f.text());const n=o.app==='FORGE'?check(o.state):migrate(o)||check(o);
  if(!confirm('FORGE görevleri ve ayarları bu yedekle değiştirilsin mi? Mevcut fotoğraf ve sesler silinmez.'))return;
  const previous=s;s=n;if(!save()){s=previous;return}
  const ok=[];for(const m of Array.isArray(o.media)?o.media.slice(0,100):[]){
    if(!m||typeof m.id!=='string'||!Number.isFinite(m.at)||!['photo','audio'].includes(m.kind)||typeof m.data!=='string'||m.data.length>17*1024*1024)continue;
    const match=m.data.match(/^data:([^,]+);base64,([A-Za-z0-9+/=]+)$/);
    if(!match||!allowedMedia(m.kind,match[1]))continue;
    const bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));
    ok.push({id:m.id.slice(0,120),kind:m.kind,at:m.at,date:validDate(m.date)?m.date:local(),reference:m.reference===true,blob:new Blob([bytes],{type:match[1]})});
  }
  if(ok.length)try{await mediaOp('readwrite',store=>{for(const m of ok)store.put(m)})}catch{render();notify('Görevler geri yüklendi, medya depolamaya yazılamadı.');return}
  render();notify('Yedek geri yüklendi.');
 }catch(e){notify(e.message==='Yedek 100 MB sınırını aşıyor.'?e.message:'Geçersiz veya okunamayan FORGE yedeği.')}
}
function renderIcs(){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FORGE//Hatirlatmalar//TR','CALSCALE:GREGORIAN'], dayCodes=['SU','MO','TU','WE','TH','FR','SA'];
 const stamp=new Date().toISOString().replace(/[-:]|\.\d{3}/g,'');
 const end=plus(s.start,29), now=new Date(), nowT=pad(now.getHours())+':'+pad(now.getMinutes());
 for(const r of s.reminders){
  const first=Array.from({length:30},(_,i)=>plus(s.start,i)).find(x=>x>=local()&&(x!==local()||r.time>nowT)&&r.days.includes(new Date(asUTC(x)).getUTCDay()));
  if(!first||first>end)continue;
  const n=Array.from({length:30},(_,i)=>plus(s.start,i)).filter(x=>x>=first&&x<=end&&r.days.includes(new Date(asUTC(x)).getUTCDay())).length;
  lines.push('BEGIN:VEVENT','UID:forge-'+id()+'@local','DTSTAMP:'+stamp,'DTSTART:'+first.replace(/-/g,'')+'T'+r.time.replace(':','')+'00','DURATION:PT10M','RRULE:FREQ=WEEKLY;BYDAY='+r.days.map(d=>dayCodes[d]).join(',')+';COUNT='+n,'SUMMARY:FORGE - '+r.type,'BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:FORGE hatırlatma','END:VALARM','END:VEVENT');
 }
 if(lines.length===4){notify('Program içinde kalan hatırlatma saati yok.');return}
 lines.push('END:VCALENDAR','');download('forge-hatirlatmalar.ics','text/calendar;charset=utf-8',lines.join('\r\n'));notify('Takvim dosyası hazır. Apple Takvim’e eklemeyi unutma.')
}
function offlineState(){
 const el=$('#offline-state');if(!el)return;
 el.textContent=navigator.serviceWorker?.controller?.scriptURL.endsWith('/forge/sw.js')?'Bu sürüm çevrimdışı açılabilir.':reg?'Çevrimdışı kurulum hazırlanıyor.':'Çevrimdışı kurulum henüz doğrulanmadı.';
}
function rerender(b,attrs){
 const where=window.scrollY,fp=attrs||null;render();window.scrollTo(0,where);if(fp)main().querySelector(fp)?.focus({preventScroll:true});
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
 const {action,day:d,id:k,i}=b.dataset;
 switch(action){
  case 'coach-start':if(startCoach(d,b.dataset.mode)){render();window.scrollTo(0,0)}break;
  case 'coach-rest':if(validRun(d)&&log(d).coach){setlog(d).coach.rest=0;save();render();}break;
  case 'coach-skip':applySet(d,null);break;
  case 'coach-end':if(validRun(d)&&log(d).coach&&!log(d).coach.end&&confirm('Seans burada bitsin mi? Tamamlanan setler kalır.')){endCoach(d,setlog(d).coach);save();render();window.scrollTo(0,0);}break;
  case 'toggle':if(!validRun(d)||!CAT[k])return;{const l=setlog(d);if(l.done[k])delete l.done[k];else l.done[k]=true;save();rerender(b,'[data-action="toggle"][data-id="'+k+'"]');break}
  case 'move':if(!validRun(d)||!MOVES[k])return;{const l=setlog(d);if(l.moves[k])delete l.moves[k];else l.moves[k]=true;save();rerender(b,'[data-action="move"]');break}
  case 'pushminus':if(validRun(d)){const l=setlog(d);l.push=Math.max(0,l.push-1);save();rerender(b,'[data-action="pushminus"]')}break;
  case 'pause':{const a=$('.exercise-svg');const p=a.classList.toggle('paused');b.textContent=p?'Animasyonu sürdür':'Animasyonu duraklat';b.setAttribute('aria-pressed',String(p));break}
  case 'record':await startRecord(b);break;
  case 'stop':if(rec?.state==='recording')rec.stop();break;
  case 'delete-media':if(confirm('Bu medya kaydı yalnızca bu cihazdan silinsin mi?'))try{await mediaOp('readwrite',s=>s.delete(k));rerender(b)}catch{notify('Medya kaydı silinemedi.')}break;
  case 'remove-rem':s.reminders.splice(Number(i),1);save();rerender(b);break;
  case 'ics':renderIcs();break;
  case 'backup':await backup();break;
  case 'update':try{if(!reg)throw Error();await reg.update();if(reg.waiting){reg.waiting.postMessage('APPLY_UPDATE');notify('Yeni sürüm kuruluyor…')}else if(reg.installing)notify('Yeni sürüm indiriliyor…');else notify('Şu an yeni sürüm görünmüyor.')}catch{notify('Güncelleme kontrolü için internet bağlantısı gerekli.')}break;
 }
});
document.addEventListener('submit',e=>{
 const f=e.target,t=f.dataset.form,d=f.dataset.day;if(!t)return;e.preventDefault();
 if(d&&!validRun(d))return;const a=new FormData(f);
 if(t==='coachset'){applySet(d,Number(a.get('value')));return}
 if(t==='coachprefs'){const sh=a.get('shift'),m=a.get('mode');if(!Object.hasOwn(SHIFTS,sh)||!Object.hasOwn(MODES,m)||log(d).coach)return;const l=setlog(d);l.shift=sh;l.coachMode=m;}
 if(t==='coachweek'){s.weekShift={};for(let i=0;i<7;i++){const sh=a.get('w'+i);if(Object.hasOwn(SHIFTS,sh))s.weekShift[i]=sh}}
 if(t==='push'){const l=setlog(d);l.push=clamp(l.push+(num(a.get('n'),1,500)||0),0,5000)}
 if(t==='voice')setlog(d).voice=num(a.get('minutes'),0,120);
 if(t==='note')setlog(d).note=String(a.get('note')).slice(0,3000);
 if(t==='recovery'){const l=setlog(d);l.sleep=num(a.get('sleep'),0,24);l.water=num(a.get('water'),0,12);l.tired=String(a.get('tired'))}
 if(t==='prefs'){if(!validDate(a.get('start')))return;s.start=a.get('start');s.kg=num(a.get('kg'),35,250);s.light=a.has('light')}
 if(t==='reminder'){
  const days=a.getAll('days').map(Number),type=a.get('type'),time=a.get('time');if(!days.length){notify('En az bir gün seç.');return}
  if(s.reminders.length>=50){notify('En fazla 50 hatırlatma eklenebilir.');return}
  if(!REM_TYPES.includes(type)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return;
  if(s.reminders.some(r=>r.type===type&&r.time===time&&r.days.join()===days.join())){notify('Bu hatırlatma zaten var.');return}
  s.reminders.push({type,time,days});
 }
 if(save())notify('Kaydedildi.');rerender(f)
});
document.addEventListener('change',async e=>{
 const el=e.target;if(el.name==='shift'&&el.form?.dataset.form==='coachprefs'){const l=log(el.form.dataset.day),q=SHIFTS[el.value],pick=$('#coach-suggest');const adv=(s.light||l.tired==='yorgun'||(l.sleep!==null&&l.sleep<6))?'kisa':q.mode;el.form.elements.mode.value=adv;if(pick)pick.textContent='Öneri: '+MODES[adv]+'. İstersen süreni kendin seç.'}
 if(el.id==='restore'){await restore(el.files[0]);el.value=''}
 if(el.id==='photo-input'){
  const f=el.files[0];if(!f)return;el.value='';
  if(f.size>12*1024*1024||!allowedMedia('photo',f.type)){notify('En fazla 12 MB, standart bir fotoğraf seç.');return}
  try{await putMedia({id:id(),kind:'photo',at:Date.now(),date:local(),blob:f});renderMedia('photo');notify('Fotoğraf yalnızca bu cihazda saklandı.')}catch{notify('Fotoğraf kaydedilemedi.')}
 }
});
window.addEventListener('hashchange',()=>{if(location.hash==='#icerik'){main().focus();return}render(true)});
function tick(){if(local()!==dateSeen){dateSeen=local();render()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(navigator.onLine)reg?.update().catch(()=>{})}});
setInterval(tick,20000);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 let controlled=Boolean(navigator.serviceWorker.controller?.scriptURL.endsWith('/forge/sw.js')),reloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{offlineState();if(controlled&&!reloading){reloading=true;location.reload()}controlled=true});
 navigator.serviceWorker.register('./sw.js').then(r=>{reg=r;offlineState();if(r.waiting)r.waiting.postMessage('APPLY_UPDATE');r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',function(){if(this.state==='installed'&&r.waiting)r.waiting.postMessage('APPLY_UPDATE')}))}).catch(()=>offlineState())
}
render();

