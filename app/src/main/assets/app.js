'use strict';
const {M,H,D,date,hhmm,local,summary}=Trace;
const $=id=>document.getElementById(id);
const native=typeof Night!=='undefined';
const defaults=()=>({from:'23:00',to:'08:00',min:45,dayMode:'ask',workFrom:'09:00',workTo:'18:00',nights:{},edits:[],done:false});
const paths={
 export:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4',
 globe:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 moon:'M20.6 13.2A9 9 0 0 1 10.8 3.4 9 9 0 1 0 20.6 13.2Z M17 2v6M14 5h6',
 sun:'M8 15a4 4 0 1 1 8 0M2 15h20M5 19h14M12 3v3M4.3 7.3l2 2M19.7 7.3l-2 2',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18M8 14h1m5 0h1m-7 3h1',
 sync:'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
 right:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',plus:'M12 4v16M4 12h16',
 chart:'M4 20v-7m6 7V5m6 15v-9m6 9V3',
 settings:'M3 7h4m6 0h8M3 17h10m6 0h2M13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM19 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 close:'M6 6l12 12M6 18 18 6',ask:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01',
 standby:'M6 6a9 9 0 1 0 12 0M12 2v10',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 shield:'M12 2 3.5 6v5q0 7 8.5 11 8.5-4 8.5-11V6ZM8 12l3 3 5-6',
 edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',book:'M4 5q4-2 8 0 4-2 8 0v15q-4-2-8 0-4-2-8 0ZM12 5v14',
 check:'m4 12 5 5L20 6',trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
function icon(id){return `<svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="${paths[id]}"/></svg>`}
function btn(action,body,cls='',label=''){return `<button type="button" class="${cls}" data-act="${action}" ${label?'aria-label="'+label+'"':''}>${body}</button>`}
const tool=(name,act,label)=>btn(act,icon(name),'action',label);
const dayName=t=>weekFormat.format(t);
const monthDay=t=>monthFormat.format(t);
function lengthText(n) {return (n>=60?Math.floor(n/60)+tr('hr'):'')+(n%60?n%60+tr('min'):'')}
function big(n) {return n==null?`<div class="big">— <span>${tr('none')}</span></div>`:`<div class="big">${Math.floor(n/60)}<span>${tr('hr')}</span>${n%60}<span>${tr('min')}</span></div>`}
const duration=r=>Math.round((r.b-r.a)/M);
let demo=!native, prefs, now=Date.now(), focus=now, events=[], rows=[], access=false, ready=false;
let tab='home',period=7,stage=0,draft={},modal='',fresh=true,busy=true,failed=false,real=null,guideOnly=false;
let dayDraft;
let timer,mutedUntil=0,selected=null,resetting=false;
const app=$('app'), layer=$('layer');



function tell(msg){$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2400)}
function save(){
  if(demo){try{localStorage.setItem('yeji-preview-v1',JSON.stringify(prefs))}catch(e){}}
  else Night.save(JSON.stringify(prefs));
}
function initDemo(reset){
  demo=true;access=ready=true;failed=busy=false;
  now=local(Date.now(),0,'16:38');focus=now;tab='home';stage=0;events=[];
  prefs={...defaults(),done:true};
  if(!reset){try{const val=localStorage.getItem('yeji-preview-v1');if(val)prefs=JSON.parse(val)}catch(e){}}
  const times=[450,421,488,399,528,421,470,373,431,512,405,487];
  for(let i=-29;i<=0;i++){
    if(i===-10||i===-17) continue;
    const b=local(now,i,'07:36')+(i?Math.round(43*Math.sin(i*5))*M:0);
    const a=b-times[-i%times.length]*M;
    events.push([a-M,7],[a,16],[a,17],[a+131*M,15],[a+132*M,16],[b,18]);
    if(i===-2)events.push([a+180*M,18],[a+183*M,16]);
    const next=i<0?local(now,i+1,'07:36')+Math.round(43*Math.sin((i+1)*5))*M-times[(-i-1)%times.length]*M:now;
    for(let t=b+18*M;t<next;t+=18*M){
      if(i===0 && t>=local(now,0,'13:05') && t<=local(now,0,'14:13'))continue;
      events.push([t,7]);
    }
  }
  events.push([local(now,0,'13:04'),7],[local(now,0,'13:05'),16],[local(now,0,'14:13'),18]);
  recalc();render()
}
let currentNight=null;
function chooseNight(night,first){
 currentNight=night;
 if(first && !demo){
   prefs.nights[night.key]='asked';save();
 }
 show(sheetHead(tr('nightAsk'))+'<p>'+monthDay(night.start)+' '+hhmm(night.start)+' – '+hhmm(night.end)+'</p>'+
  '<div class="choice">'+btn('slept',tr('slept'),'soft')+btn('awake',tr('awake'),'primary')+'</div>'+
  (prefs.nights[night.key]==='awake'?btn('forgetNight',tr('delete'),'cancel'):btn('close',tr('close'),'cancel')),'night')
}
function nightTag(t){
 const answer=(prefs.nights||{})[date(t)];
 if(!answer || answer==='fixed')return '';
 return btn('night',icon('moon')+' '+(answer==='awake'?tr('up'):tr('nightAsk'))+icon('right'),'night-note')
}
function publish(){
 if(demo||!prefs.done||busy||resetting||typeof Night.widget!=='function')return;
 const d=summary(rows,now),r=d.main;
 const pending=d.all.filter(x=>x.kind==='ask').length;
 const value=d.total==null?'—':lengthText(d.total);
 const note=pending?tr('reviewCount',pending):r?hhmm(r.a)+' – '+hhmm(r.b):prefs.nights[date(now)]==='awake'?tr('up'):tr('none');
 const week=Array.from({length:7},(_,i)=>{
   const t=local(now,i-6,'12:00');
   return [summary(rows,t).total,shortFormat.format(t)]
 });
 const title=tr('brand'),stamp=monthDay(now);
 Night.widget(JSON.stringify({title,light,value,note,week,pending:!!pending,date:stamp,
   description:[title,stamp,value,note].join(' ')}))
}
function pack(){
 return JSON.stringify({calculatedAt:now,language:languages[language][0],followSystem:autoLanguage,
   light,theme,periods:rows,days:Array.from({length:30},(_,i)=>{
     const t=local(now,i-29,'12:00');
     return {date:date(t),sleepMinutes:summary(rows,t).total}
   })})
}
function exportLocal(){
 if(native && !demo){Night.exportAll(pack());return}
 const file=new Blob([JSON.stringify({demo:true,preferences:prefs,history:JSON.parse(pack()),events},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='SleepEtch-demo.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function syncLocale(){
 if(!autoLanguage)return;
 const next=resolveSystem();
 if(next!==language){
   preserveInput();language=next;applyLook(false);
   if(modal)closeSheet();
   render();publish();
 }
}
function syncSystem(){
 const next=theme==='auto'?systemLight():theme==='day';
 if(next!==light){
  preserveInput();light=next;applyLook(false);render();publish();
 }
 syncLocale();
}
window.addEventListener('languagechange',syncLocale);
if(darkMedia.addEventListener)darkMedia.addEventListener('change',syncSystem);
else if(darkMedia.addListener)darkMedia.addListener(syncSystem);

function recalc(){
  if(!prefs.nights)prefs.nights={};
  const cutoff=date(local(now,-32,'00:00'));
  let prune=false;
  for(const k of Object.keys(prefs.nights))if(k<cutoff){delete prefs.nights[k];prune=true}
  const previous=prefs.edits.length;
  prefs.edits=prefs.edits.filter(x=>x.b>=local(now,-32,'00:00'));
  rows=Trace.records(events,prefs,now);
  if(prune||previous!==prefs.edits.length)save();
  publish();
}
function receive(snapshot){
  if(demo||resetting)return;
  const wasToday=date(focus)===date(now);
  now=snapshot.now;events=snapshot.events||Trace.decode(snapshot.ticks);access=snapshot.access;ready=snapshot.ready;
  if(wasToday||focus>now||focus<local(now,-29,'00:00'))focus=now;
  busy=failed=false;
  recalc();
  if(modal==='edit'||modal==='detail'){
    const match=selected&&rows.find(r=>r.a===selected.a&&r.b===selected.b)
    if(match)selected=match
    if(modal==='edit')updateDuration()
  }
  if(!stage)render();
  if(!stage&&!modal&&prefs.done&&ready&&fresh) {
    const q=rows.find(r=>r.kind==='ask'&&now-r.b<24*H&&(!r.later||r.later<=now));
    if(q)detail(q,true);
    else {
      const n=Trace.nightQuestion(events,prefs,rows,now);
      if(n)chooseNight(n,true);
    }
  }
  fresh=true;
}
function readFailed(){busy=false;failed=true;render();tell(tr('retry'))}
function logo(){return `<div class="logo">${icon('moon')}${tr('brand')}${demo?'<span class="demo">'+tr('demo')+'</span>':''}</div>`}
function title(t,more=''){return `<div class="title"><h2>${t}</h2>${more}</div>`}
function menu(i,t,a,tail=''){
  return btn(a,icon(i)+`<span class="grow">${t}</span><small>${tail}</small>`+icon('right'),'listrow');
}
const ui=window.SleepMotion;
function show(body,id) {
  ui?.clear(layer);
  modal=id;document.body.style.overflow='hidden';
  layer.innerHTML=`<section role="dialog" aria-modal="true" class="sheet"><div class="knob"></div>${body}</section>`;
  mountTimes(layer);app.setAttribute('inert','');layer.querySelector('button').focus({preventScroll:true})
}
function closeSheet(){
  ui?.clear(layer);
  document.body.style.overflow='';modal='';layer.innerHTML='';app.removeAttribute('inert')
}
function sheetHead(t){return `<div class="row"><h1>${t}</h1>${tool('close','close',tr('close'))}</div>`}
function record(r) {
  const isPending=r.kind==='ask',asleep=r.kind==='sleep';
  const label=isPending?tr('pending'):asleep?(r.manual?tr('manual'):r.fixed?tr('verified'):tr('estimate')):tr('idle');
  let note=date(r.a)!==date(r.b)?' · '+tr('overnight'):'';
  if(r.checks) note+=' · '+tr('checks',r.checks);
  return btn('record:'+rows.indexOf(r),
     `<span class="stamp">${icon(isPending?'ask':asleep?'moon':'standby')}</span><span class="grow"><strong>${hhmm(r.a)} – ${hhmm(r.b)}</strong><small class="${isPending?'amber':asleep?'mint':''}">${label}${note}</small></span><span class="length">${lengthText(duration(r))}${icon('right')}</span>`,
    'record '+r.kind)
}
function nav(){
  return '<nav>'+[['home','moon',tr('today')],['trend','chart',tr('trends')],['settings','settings',tr('settings')]].map(([a,i,t])=>btn('tab:'+a,icon(i)+t,'tab '+(tab===a?'active':''))).join('')+'</nav>';
}
function week(){
  const offset=Math.max(0,Math.round((local(now,0,'12:00')-local(focus,0,'12:00'))/D));
  const n=Math.min(23,Math.floor(offset/7)*7);
  let str='';
  for(let i=-6-n;i<=-n;i++){
    const t=local(now,i,'12:00'),s=summary(rows,t);
    const kind=s.all.some(r=>r.kind==='ask')?'ask':s.main?'sleep':'';
    str+=btn('focus:'+t,`<small>${i===0&&language<2?'今':shortFormat.format(t)}</small><b>${new Date(t).getDate()}</b><i class="dot ${kind}"></i>`,date(t)===date(focus)?'active':'',monthDay(t));
  }
  return '<div class="week">'+str+'</div>';
}
function dayList(s){
  let list=s.all.slice().sort((x,y)=>x.a-y.a);
  return title(tr('sessions'),btn('add',icon('plus')+tr('add'),'mini mint'))+
   nightTag(focus)+(list.length?list.map(record).join('')+'<div class="nudge">'+tr('hold')+'</div>':
    `<div class="empty panel muted">${busy?tr('reading'):!access?tr('needAccess'):!ready?tr('unavailable'):tr('empty')}</div>`);
}
function home() {
  const s=summary(rows,focus),r=s.main,n=Number(focus<local(now,-6,'00:00'));
  const prompt=s.all.filter(x=>x.kind==='ask').length;
  const review=!r&&s.all.find(x=>x.kind==='ask');
  const headline=review?btn('record:'+rows.indexOf(review),hhmm(review.a)+' – '+hhmm(review.b)+icon('right'),'review-time',tr('pending')):big(s.total);
  const desc=prompt?tr('reviewCount',prompt):s.asleep.length>1?tr('sessionCount',s.asleep.length):r?tr('wakeDay'):tr('waiting');
  return `<header>${logo()}<div class="row">${tool(light?'moon':'sun','toggle',tr('theme'))+tool('sync','sync',tr('refresh'))+tool('calendar','date',tr('date'))}</div></header>
  <section class="hero">${btn('date',monthDay(focus)+' · '+dayName(focus)+icon('down'),'day')}
  ${headline}<div class="caption">${s.total?tr('total')+' · ':''}${desc}</div></section>
  <section class="panel metrics">${[['moon',tr('start'),r&&r.a],['sun',tr('wake'),r&&r.b]].map(([i,l,t])=>`<div class="metric"><span class="${i==='sun'?'amber':'lav'}">${icon(i)}</span><div><small>${s.asleep.length>1?tr('main')+' · ':''}${l}</small><b>${t?hhmm(t):'--:--'}</b></div></div>`).join('')}</section>
  ${!busy&&(!access||failed||!ready)?btn(access?'sync':'grant',access?tr('retry'):tr('grant'),'primary tip'):''}
  ${title(n===0?tr('week'):tr('selected'),btn('tab:trend',tr('see')+icon('right'),'mini'))}
  ${week()}${dayList(s)}`
}
function durationLabel(m){return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
function plot(data){
  const scale=Trace.axis(data.map(s=>s.total));
  const pct=n=>100*(n-scale.low)/(scale.high-scale.low);
  const grid=scale?scale.ticks.map(n=>
    '<div class="rule" style="bottom:'+pct(n)+'%"><span>'+durationLabel(n)+'</span></div>').join(''):'';
  const bars=data.map(s=>{
    const valid=s.total>0,chosen=date(s.t)===date(focus);
    const height=valid?pct(s.total)+'%':'3px';
    return btn('focus:'+s.t,'<div class="bar '+(valid?(chosen?'active':''):'none')+
       '" style="height:'+height+'"></div>',chosen?'picked':'',
       monthDay(s.t)+' · '+(valid?lengthText(s.total):tr('none')));
  }).join('');
  const fmt=new Intl.DateTimeFormat(languages[language][0],{month:'numeric',day:'numeric'});
  const labels=period===7?data.map(x=>'<span>'+weekFormat.format(x.t)+'</span>').join(''):
    [0,9,19,29].map(i=>'<span style="left:'+((i+.5)/30*100)+'%">'+fmt.format(data[i].t)+'</span>').join('');
  return '<div class="plot '+(period===30?'monthly':'')+(scale?' scaled':'')+'">'+
    (scale?'<div class="units">'+tr('hr').trim()+' : '+tr('min').trim()+'</div>':'')+
    '<div class="trend '+(period===30?'month':'')+'">'+grid+bars+'</div><div class="legend">'+labels+'</div></div>';
}
// DOM is rebuilt on selection. Animate only changed heights, matched by calendar day.
function transitionPlot(previous){
  if(!previous || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const next=app.querySelector('.trend');
  if(!next || !next.animate || next.innerHTML===previous.innerHTML)return;
  const old=new Map(Array.from(previous.querySelectorAll('button'),b=>[b.dataset.act,b.firstElementChild.style.height]));
  for(const b of next.querySelectorAll('button')){
    const bar=b.firstElementChild;
    if(bar.classList.contains('none'))continue;
    const from=old.get(b.dataset.act)||'0%';
    if(from!==bar.style.height)bar.animate([{height:from},{height:bar.style.height}],{duration:220,easing:'ease-out'});
  }
  if(previous.textContent!==next.textContent){
    for(const r of next.querySelectorAll('.rule'))r.animate([{opacity:0},{opacity:1}],180);
  }
}
function showStorage(stats){
  if(modal!=='storage')return;
  const format=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KiB':(n/1048576).toFixed(2)+' MiB';
  const fields=[['countEvents','events'],['eventDB','db'],['prefsSize','prefs'],['WebView','web'],['cacheSize','cache']];
  const rows=stats?fields.map(([k,key])=>'<div class="row storage-row"><span>'+(key==='web'?k:tr(k))+
     '</span><b>'+(key==='events'?stats[key].toLocaleString(languages[language][0]):format(stats[key]))+'</b></div>').join(''):'';
  show(sheetHead(tr('storage'))+rows+'<p>'+tr(stats?'sizeNote':'retry')+'</p>'+btn('close',tr('ok'),'primary'),'storage')
}
function trend(){
  const data=Array.from({length:period},(_,i)=>local(now,i+1-period,'12:00')).map(t=>({t,...summary(rows,t)}));
  const valid=data.filter(s=>s.total>0);
  const avg=valid.length?Math.round(valid.reduce((n,r)=>n+r.total,0)/valid.length):null;
  return `<header><h1>${tr('trendTitle')}</h1>${tool('calendar','date',tr('date'))}</header>
  <div class="chips">${[7,30].map(n=>btn('period:'+n,tr('days',n),period===n?'active':'')).join('')}</div>
  <div class="spacer"></div><section class="panel"><div class="row"><span class="muted">${tr('average')}</span><small>${tr('tracked',valid.length)}</small></div>${big(avg)}
  ${plot(data)}</section>
  <div class="nudge">${tr('chartHint')}</div>
  ${title(monthDay(focus)+' · '+dayName(focus),btn('tab:day',tr('openDay')+icon('right'),'mini'))}
  ${summary(rows,focus).all.map(record).join('')||'<div class="muted">'+tr('none')+'</div>'}`
}
function ignoredRows(){
  if(!prefs.edits.length)return [];
  const raw=Trace.detect(events,prefs,now),floor=local(now,-29,'00:00');
  return prefs.edits.filter(x=>x.b>=floor&&x.b<=now&&Trace.excluded(x,raw,prefs)).sort((a,b)=>b.b-a.b);
}
function settings(){
  return `<header><h1>${tr('settings')}</h1>${logo()}</header>
  ${appearance()}${language===0&&ui?menu('chart','动效首页','layout',prefs.classic?'关闭':'开启')+menu('moon','睡眠目标与动效','goal',lengthText(prefs.goal||480)):''}${demo?menu('moon',tr('previewNight'),'night'):''}${demo?'<p class="tip">'+tr('samples')+'</p>':''}
  ${title(tr('recognition'))}<div class="group">${menu('clock',tr('schedule'),'schedule',prefs.from+' – '+prefs.to)}
  ${menu('standby',tr('daytime'),'daytime',prefs.dayMode==='work'?prefs.workFrom+' – '+prefs.workTo:tr(prefs.dayMode==='nap'?'autoNap':'askFirst'))}
  ${menu('ask',tr('interval'),'threshold',prefs.min+' '+tr('minutes'))}
  ${menu('edit',tr('queue'),'pending',rows.filter(r=>r.kind==='ask').length+'')}
  ${menu('edit',tr('ignored'),'ignored',String(ignoredRows().length))}</div>
  ${title(tr('help'))}<div class="group">
  ${!demo?menu('shield',tr('access'),'grant',access?tr('allowed'):tr('denied'))+(access?menu('sync',tr('latest'),'sync',ready&&!failed?hhmm(now):tr('tryAgain')):''):''}
  ${!demo&&typeof Night.storage==='function'?menu('chart',tr('storage'),'storage'):''}
  ${menu('book',tr('guide'),'guide')+menu('moon',tr('info'),'info')+menu('export',tr('export'),'export','JSON')+menu('trash',demo?tr('resetDemo'):tr('allClear'),'clear')}
  </div>${native?btn(demo?'leave':'demo',demo?tr('return'):tr('tryDemo'),'soft'):btn('guide',tr('guide'),'soft')}
  <div class="nudge">${tr('fullTitle')} 0.6.0 · ${tr('local')}</div>`
}
function wheelFields(left,right,a,b,labelA,labelB,overnight=false){
 if(!ui)return '<div class="when"><label>'+labelA+'<input type="time" id="'+left+'" value="'+a+'"></label><label>'+labelB+'<input type="time" id="'+right+'" value="'+b+'"></label></div>';
 return '<div class="wheel-pair" data-fields="'+left+','+right+'" data-night="'+Number(overnight)+'"><input type="hidden" id="'+left+'" value="'+a+'"><input type="hidden" id="'+right+'" value="'+b+'"><div class="wheel-host"></div></div>'
}
function mountTimes(parent){
 if(!ui)return
 for(const pair of parent.querySelectorAll('.wheel-pair')){
   const ids=pair.dataset.fields.split(','), inputs=ids.map($);
   const fields=ids[0]==='from'?['bed','morning']:ids[0]==='workFrom'?['begin','end']:['start','wake'];
   const change=values=>{
     inputs.forEach((x,i)=>x.value=values[i])
     if(ids[0]==='startTime')updateDuration()
   }
   ui.wheels(pair.querySelector('.wheel-host'),{day:light,quiet:!!prefs.quiet,values:inputs.map(x=>x.value),
      fields:fields.map(key=>tr(key)),units:[tr('hr'),tr('min')],overnight:pair.dataset.night==='1'&&language<2?'前一天':'',change})
 }
}
function times(a,b){
 return wheelFields('from','to',a,b,tr('bed'),tr('morning'),true)
}
function getTimes(){
 const from=$('from').value,to=$('to').value;
 if(!from||!to||from===to){tell(tr('different'));return null}
 return {from,to}
}
// The first step previews the chosen language before persisting it.
function welcome(){
 const [code,name]=languages[language];
 const choice=icon('globe')+'<span class="grow"><strong lang="'+code+'">'+name+'</strong><small>'+
    (autoLanguage?tr('system'):tr('language'))+'</small></span>'+icon('down');
 return `<header>${logo()}<small>1 / 5</small></header>
  <section class="welcome">
    <h1 aria-live="polite">${tr('languageQuestion')}</h1>
    <p class="muted">${tr('languageHint')}</p>
    ${btn('language',choice,'locale-choice')}
    ${btn('confirmLanguage',tr('languageConfirm')+icon('right'),'primary accept')}
    ${native && typeof Night.restore==='function'?btn('importData',tr('importData'),'cancel') : ''}
  </section>`;
}
function dayPrefs(p){
 return {dayMode:p.dayMode||'ask',workFrom:p.workFrom||'09:00',workTo:p.workTo||'18:00'}
}
function readWork(d){
 if($('workFrom')){d.workFrom=$('workFrom').value;d.workTo=$('workTo').value}
}
function validDay(d){
 readWork(d);
 if(d.dayMode==='work'&&(!d.workFrom||!d.workTo||d.workFrom===d.workTo)){tell(tr('different'));return false}
 if(!d.workFrom||!d.workTo||d.workFrom===d.workTo){d.workFrom='09:00';d.workTo='18:00'}
 return true
}
function daytime(d){
 const choice=(mode,label,desc)=>`<button type="button" class="day-option" aria-pressed="${d.dayMode===mode}" data-act="mode:${mode}"><span class="select-mark">${d.dayMode===mode?icon('check'):''}</span><span class="grow">${tr(label)}<small>${tr(desc)}</small></span></button>`;
 return `<div class="day-choices">${choice('work','fixedWork','workHint')}
 ${d.dayMode==='work'?wheelFields('workFrom','workTo',d.workFrom,d.workTo,tr('begin'),tr('end')):''}
 ${choice('nap','mayNap','napHint')}${choice('ask','askFirst','askHint')}</div>`;
}
function openDaytime(){
 show(sheetHead(tr('daytime'))+daytime(dayDraft)+btn('saveDay',tr('save'),'primary'),'daytime')
}
function guide(){
 if(stage===-1)return welcome();
 const first=stage===1;
 let body;
 if(first){
   body=`<h1>${tr('question')}</h1><p class="muted">${tr('fit')}</p>${times(draft.from,draft.to)}
   <small>${tr('flexible')}</small>${btn('next',tr('next'),'primary')}`
 } else if(stage===2){
   body=`<h1>${tr('daytime')}</h1>${daytime(draft)}${btn('next',tr('next'),'primary')}`;
 } else if(stage===3){
   body=`<h1>${tr('ask')}</h1><p class="muted">${tr('intro2')}</p>
   <div class="spacer"></div>${btn('practice',`<span class="stamp">${icon('standby')}</span><span class="grow"><strong>13:05 – 14:13</strong><small>${tr('idle')} · ${tr('practice')}</small></span><span>${lengthText(68)}</span>`,'record standby')}
   <p class="mint">${tr('practiceHelp')}</p>${btn('next',guideOnly||demo?tr('done'):tr('continue'),'primary')}`;
 } else {
   body=`<h1>${tr('enable')}</h1><p class="muted">${tr('permit',languages[resolveSystem()][0].startsWith('zh')?messages.brand[resolveSystem()]:'SleepEtch')}</p>
   <p class="tip">${tr('privacy')}</p>
   ${btn('allow',tr('allow'),'primary')+btn('skip',tr('skip'),'cancel')}`
 }
 return `<header>${logo()}<div class="cluster">${tool('globe','language',tr('language'))+tool(light?'moon':'sun','toggle',tr('theme'))}<small>${guideOnly||demo?stage:stage+1} / ${guideOnly||demo?3:5}</small></div></header><div class="intro${stage===2?' daytime-step':''}"><small class="mint">${first?tr('schedule'):stage===2?tr('recognition'):stage===3?tr('longpress'):tr('access')}</small>${body}</div>`
}
function dashboard(){
 let host=$('motionHost')
 if(!host){
   ui.clear(app)
   app.innerHTML='<div id="motionHost"></div>'
   host=$('motionHost')
 }
 const s=summary(rows,focus),pending=s.all.find(x=>x.kind==='ask'),answer=prefs.nights[date(focus)]
 const notice=busy?null:!access?{label:tr('grant'),action:'grant'}:failed||!ready?{label:tr('retry'),action:'sync'}:null
 const review=pending?{action:'record:'+rows.indexOf(pending),label:tr('pending')+' · '+hhmm(pending.a)+' – '+hhmm(pending.b)}:null
 const night=answer&&answer!=='fixed'?(answer==='awake'?tr('up'):tr('nightAsk')):null
 ui.home(host,{now,focus,rows,period,day:light,tab:tab==='home'?0:tab==='trend'?1:2,
   goal:prefs.goal||480,quiet:!!prefs.quiet,notice,review,night,demo,native},run)
}
function render(){
  const motion=!!ui&&!stage&&language===0&&!prefs.classic&&tab!=='settings'&&location.hash!=='#classic';
  document.body.classList.toggle('motion',motion)
  if(motion){dashboard();return}
  ui?.clear(app)
  const previous=app.querySelector(".trend");
  document.body.classList.toggle('flat',!stage&&tab!=='home');
  app.innerHTML=stage?guide():(tab==='home'?home():tab==='trend'?trend():settings())+nav();
  mountTimes(app);transitionPlot(previous);
}
function finishSetup(grant){
  Object.assign(prefs,draft,{done:true});save();stage=0;guideOnly=false;tab='home';focus=now;
  recalc();render();window.scrollTo(0,0);
  if(!demo) { if(grant) Night.permission();else Night.rescan() }
}
function detail(r,ask=false){
  selected=r;
  const pending=r.kind==='ask';
  const heading=pending||ask?tr('ask'):tr('change');
  show(sheetHead(heading)+
    `<div class="meta"><h2>${monthDay(r.a)} ${hhmm(r.a)} – ${date(r.a)===date(r.b)?'':monthDay(r.b)+' '}${hhmm(r.b)}</h2>
    <div class="muted">${lengthText(duration(r))} · ${pending?tr('pending'):r.kind==='sleep'?tr('sleepSaved'):tr('idle')}</div></div>
    <p>${tr(r.reason||'manual')}${r.checks?' '+tr('checks',r.checks):''}</p>
    <div class="choice">${btn('no',tr('no'),'soft')+btn('yes',tr('yes'),'primary')}</div>
    ${r.manual?'':btn('active',tr('activeUse'),'cancel active-use')}
    <div class="row">${btn('edit',icon('edit')+tr('edit'),'mini')}${pending?btn('later',tr('later'),'mini'):btn('undo',r.manual?tr('delete'):tr('restore'),'mini '+(r.fixed?'':'hide'))}</div>`, 'detail')
}
function putEdit(r,kind,a,b){
  const x=r||{reason:'manual',manual:true};
  if(!r&&rows.some(y=>Trace.overlap(y.a,y.b,a,b)>0)){
    tell(tr('overlap'));return false;
  }
  if(rows.some(y=>y!==r&&Trace.overlap(y.a,y.b,a,b)>0)){
    tell(tr('overlap'));return false;
  }
  if(r&&r.fixed) prefs.edits=prefs.edits.filter(y=>y!==r);
  if(kind==='sleep' && prefs.nights[date(b)])prefs.nights[date(b)]='fixed';
  prefs.edits.push({...x,a,b,kind,origA:x.origA||x.a||a,origB:x.origB||x.b||b,fixed:true,explicit:true,later:kind==='ask'?Date.now()+3*H:0});
  save();closeSheet();recalc();focus=b;
  if(tab==='settings')tab='home';
  render();return true;
}
function updateDuration(){
 const a=$('startTime').value,b=$('endTime').value,endDay=$('endDay').value
 const stamp=Date.parse(endDay+'T12:00')
 if(!Number.isFinite(stamp))return
 $('startDay').value=date(local(stamp,a>b?-1:0,'12:00'))
 const x=Date.parse($('startDay').value+'T'+a),y=Date.parse(endDay+'T'+b)
 const error=x>=y||y-x>24*H?tr('invalid'):y>(demo?now:Date.now())?tr('future'):
   rows.some(r=>r!==selected&&Trace.overlap(r.a,r.b,x,y)>0)?tr('overlap'):''
 const info=$('durationInfo')
 info.className=error?'amber':'mint'
 info.textContent=error||tr('total')+' · '+lengthText(Math.round((y-x)/M))
 layer.querySelectorAll('[data-act^=save]').forEach(b=>b.disabled=!!error)
}
function editTime(r){
 selected=r
 let end=r?r.b:Math.min(demo?now:Date.now(),local(focus,0,prefs.to))
 let start=r?r.a:local(end,prefs.from>=hhmm(end)?-1:0,prefs.from)
 if(!r&&end-start>16*H)start=end-H
 if(!r&&rows.some(v=>Trace.overlap(v.a,v.b,start,end)>0)){
   const latest=Math.min(demo?now:Date.now(),local(focus,0,'23:59'))
   const noon=local(focus,0,'14:45')
   for(let candidate=Math.min(noon,latest);candidate>=local(focus,0,'00:35');candidate-=5*M){
     if(rows.every(v=>!Trace.overlap(v.a,v.b,candidate-35*M,candidate))){
       end=candidate;start=end-35*M;break
     }
   }
 }
 show(sheetHead(r?tr('edit'):tr('addSleep'))+
  `<label class="wake-date">${tr('byWake')}<input id="endDay" type="date" value="${date(end)}" min="${date(local(now,-29,'00:00'))}" max="${date(now)}"></label><input type="hidden" id="startDay" value="${date(start)}">`+
  wheelFields('startTime','endTime',hhmm(start),hhmm(end),tr('start'),tr('wake'),true)+
  '<div id="durationInfo" role="status"></div>'+btn('saveTime',tr('saveSleep'),'primary')+(r?btn('saveStandby',tr('saveIdle'),'cancel'):''),'edit')
 layer.querySelectorAll('input').forEach(input=>input.addEventListener('input',updateDuration))
 updateDuration()
}
function chooseDate(){
 show(sheetHead(tr('date'))+`<p>${tr('range')}</p>
  <div class="when"><label>${tr('byWake')}<input id="date" type="date" min="${date(local(now,-29,'00:00'))}" max="${date(now)}" value="${date(focus)}"></label></div>${btn('pick',tr('openDay'),'primary')}`,'date')
}
function help(){
 show(sheetHead(tr('info'))+['help1','help2','help3'].map(k=>'<p>'+tr(k)+'</p>').join('<div class="spacer"></div>')+btn('close',tr('ok'),'primary'),'info')
}
function goBack(){
 if(modal){closeSheet();return true}
 if(stage>1){preserveInput();stage--;render();window.scrollTo(0,0);return true}
 if(stage&&guideOnly){stage=0;guideOnly=false;render();return true}
 if(tab!=='home'){tab='home';focus=now;render();return true}
 if(demo&&native){run('leave');return true}
 return false
}
function run(action){
  const [a,v]=action.split(':');
  switch(a){
    case 'layout':prefs.classic=!prefs.classic;save();run('tab:day');break;
    case 'openDate':focus=Number(v);run('tab:day');break;
    case 'goal':
      show(sheetHead('睡眠目标')+'<div id="goalHost"></div>'+btn('finishGoal',tr('done'),'primary'),'goal')
      ui.goals($('goalHost'),{day:light,goal:prefs.goal||480,quiet:!!prefs.quiet,save:(goal,quiet)=>{
        Object.assign(prefs,{goal,quiet});save();render()
      }});break;
    case 'finishGoal':closeSheet();break;
    case 'language':preserveInput();pickLanguage();break;
    case 'confirmLanguage':
      if(stage!==-1)break;
      languageConfirmed=true;applyLook(true);stage=1;render();window.scrollTo(0,0);break;
    case 'lang':autoLanguage=v==='auto';language=autoLanguage?resolveSystem():Number(v);closeSheet();applyLook(stage!==-1);render();publish();break;
    case 'night':{
      const end=local(focus,0,prefs.to);
      chooseNight({start:local(end,prefs.from>prefs.to?-1:0,prefs.from),end,key:date(end)},false);break
    }
    case 'awake':
      closeSheet();if(!demo){prefs.nights[currentNight.key]='awake';save();publish();render()}
      tell(tr('rest'));break;
    case 'forgetNight':
      delete prefs.nights[currentNight.key];save();closeSheet();publish();render();break;
    case 'slept':
      closeSheet();focus=currentNight.end;tab='home';render();editTime(null);break;
    case 'importData':
      if(stage===-1 && !demo)Night.restore();
      break;
    case 'storage':
      if(!demo){
        show(sheetHead(tr('storage'))+'<p>'+tr('reading')+'</p>','storage');
        Night.storage();
      }
      break;
    case 'export':
      show(sheetHead(tr('export'))+'<p>'+tr('exportHint')+'</p><div class="choice">'+btn('close',tr('cancel'),'soft')+btn('write',tr('save'),'primary')+'</div>','export');break;
    case 'write':closeSheet();fresh=false;exportLocal();break;
    case 'toggle':case 'look':preserveInput();theme=a==='toggle'?(light?'night':'day'):v;light=theme==='auto'?systemLight():theme==='day';applyLook(true);render();publish();break;
    case 'tab':tab=v==='day'?'home':v;if(v==='home')focus=now;render();window.scrollTo(0,0);break;
    case 'sync':
      if(demo){tell(tr('samples'));break}
      if(tab==='home')focus=now;fresh=true;Night.rescan();tell(tr('reading'));break;
    case 'focus':focus=Number(v);render();break;
    case 'period':period=Number(v);if(focus<local(now,1-period,'00:00'))focus=now;render();break;
    case 'record':detail(rows[Number(v)]);break;
    case 'close':closeSheet();break;
    case 'date':chooseDate();break;
    case 'pick':{
      const d=Date.parse($('date').value+'T12:00');
      if(!Number.isFinite(d)||d<local(now,-29,'00:00')||date(d)>date(now))return tell(tr('range'));
      closeSheet();focus=d;run('tab:day');break
    }
    case 'info':help();break;
    case 'pending':{
      const qs=rows.filter(r=>r.kind==='ask');
      show(sheetHead(tr('queue'))+(qs.length?qs.map(r=>'<small>'+monthDay(r.b)+'</small>'+record(r)).join(''):'<p>'+tr('nothing')+'</p>'),'pending');break;
    }
    case 'ignored':{
      const items=ignoredRows();
      show(sheetHead(tr('ignored'))+(items.length?items.map(x=>
        menu('edit',monthDay(x.a)+' '+hhmm(x.a)+' – '+(date(x.a)===date(x.b)?'':monthDay(x.b)+' ')+hhmm(x.b),
          'revisit:'+prefs.edits.indexOf(x),tr('change'))).join(''):'<p>'+tr('nothing')+'</p>'),'ignored');break;
    }
    case 'revisit':{
      selected=prefs.edits[Number(v)];
      if(!selected || !ignoredRows().includes(selected)){closeSheet();break}
      show(sheetHead(tr('change'))+'<h2>'+monthDay(selected.a)+' '+hhmm(selected.a)+' – '+hhmm(selected.b)+'</h2>'+
        '<div class="choice">'+btn('no',tr('idle'),'soft')+btn('yes',tr('yes'),'primary')+'</div>'+
        btn('undo',tr('restore'),'cancel'),'revisit');break;
    }
    case 'active':case 'later':case 'yes':case 'no':{
      const type={active:'active',later:'ask',yes:'sleep',no:'standby'}[a];
      if(putEdit(selected,type,selected.a,selected.b))tell({active:tr('removed'),yes:tr('sleepSaved'),no:tr('idleSaved'),later:tr('snoozed')}[a]);break;
    }
    case 'undo':{
      if(!selected.fixed)return;
      prefs.edits=prefs.edits.filter(r=>r!==selected);save();closeSheet();recalc();render();
      tell(selected.manual?tr('deleted'):tr('restored'));break;
    }
    case 'add':editTime(null);break;
    case 'edit':editTime(selected);break;
    case 'saveTime':case 'saveStandby':{
      const read=x=>Date.parse($(x+'Day').value+'T'+$(x+'Time').value);
      const x=read('start'),y=read('end');
      if(!Number.isFinite(x)||!Number.isFinite(y)||x>=y||y-x>24*H)return tell(tr('invalid'));
      if(y>(demo?now:Date.now()))return tell(tr('future'));
      if(y<local(now,-29,'00:00'))return tell(tr('range'));
      if(!demo)now=Date.now();
      if(putEdit(selected,a==='saveTime'?'sleep':'standby',x,y))tell(tr('saved'));break;
    }
    case 'schedule':show(sheetHead(tr('schedule'))+times(prefs.from,prefs.to)+'<p>'+tr('keep')+'</p><div class="spacer"></div>'+btn('setTimes',tr('save'),'primary'),'schedule');break;
    case 'setTimes':{
      const t=getTimes();if(!t)return;Object.assign(prefs,t);closeSheet();save();recalc();render();break
    }
    case 'threshold':show(sheetHead(tr('interval'))+'<p>'+tr('threshold')+'</p><div class="spacer"></div>'+[20,30,45,60,90].map(n=>btn('min:'+n,'<span class="grow">'+n+' '+tr('minutes')+'</span>'+(n===prefs.min?icon('check'):''),'listrow')).join(''),'threshold');break;
    case 'min':prefs.min=Number(v);save();closeSheet();recalc();render();break;
    case 'daytime':dayDraft=dayPrefs(prefs);openDaytime();break;
    case 'mode':{
      const d=modal==='daytime'?dayDraft:draft;
      readWork(d);d.dayMode=v;
      if(modal==='daytime')openDaytime();else render();
      break
    }
    case 'saveDay':
      if(!validDay(dayDraft))return;
      Object.assign(prefs,dayPrefs(dayDraft));save();closeSheet();recalc();render();break;
    case 'guide':draft={from:prefs.from,to:prefs.to,...dayPrefs(prefs)};guideOnly=true;stage=1;render();window.scrollTo(0,0);break;
    case 'next':
      if(stage===1){const t=getTimes();if(!t)return;Object.assign(draft,t);stage=2}
      else if(stage===2){if(!validDay(draft))return;stage=3}
      else if(demo||guideOnly)return finishSetup(false);
      else stage=4;
      render();window.scrollTo(0,0);break;
    case 'practice':tell(tr('holdHalf'));break;
    case 'practiceDone':closeSheet();tell(tr('practiced'));break;
    case 'skip':finishSetup(false);break;
    case 'allow':finishSetup(true);break;
    case 'grant':if(!demo)Night.permission();break;
    case 'demo':real={prefs,events,now,access,ready};initDemo(true);window.scrollTo(0,0);break;
    case 'leave':
      demo=false;prefs=real.prefs;events=real.events;now=real.now;access=real.access;ready=real.ready;
      tab='home';focus=now;stage=0;recalc();render();Night.rescan();break;
    case 'clear':show(sheetHead(demo?tr('resetDemo'):tr('allClear'))+'<p>'+(demo?tr('resetHint'):tr('destroy'))+'</p><div class="choice">'+btn('close',tr('cancel'),'soft')+btn('erase',tr('confirm'),'soft danger')+'</div>','clear');break;
    case 'erase':closeSheet();if(demo){initDemo(true);save()}else{resetting=true;Night.clear()}break;
  }
}
let press=null;
function stopPress(){if(press)clearTimeout(press.id);press=null}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.record');if(!el)return;
  const action=el.dataset.act;stopPress();
  press={x:e.clientX,y:e.clientY,id:setTimeout(()=>{
    mutedUntil=Date.now()+480;stopPress();
    if(action==='practice'){
      show(sheetHead(tr('ask'))+'<p>13:05 – 14:13 · '+tr('practice')+'</p><div class="choice">'+btn('practiceDone',tr('no'),'soft')+btn('practiceDone',tr('yes'),'primary')+'</div>','practice')
    }else run(action)
  },510)}
});
document.addEventListener('pointermove',e=>{if(press&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>10)stopPress()});
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,stopPress));
document.addEventListener('contextmenu',e=>{if(e.target.closest('.record'))e.preventDefault()});
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-act]');
  if(Date.now()<mutedUntil&&!e.target.closest('.sheet button'))return;
  if(el)run(el.dataset.act);else if(e.target===layer)closeSheet()
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()});
if(demo)initDemo(false);
else{
  prefs=defaults();try{Object.assign(prefs,JSON.parse(Night.state()||'{}'))}catch(e){}
  if(!prefs.done){stage=languageConfirmed?1:-1;draft={from:prefs.from,to:prefs.to,...dayPrefs(prefs)}}
  render();
}

