// Compare the native background estimator against the foreground JS over the same event streams.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const Trace=require('../app/src/main/assets/engine');
const messages=Function(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/messages.js'),'utf8')+';return messages')();
const labels=messages.brand.map((_,i)=>Object.fromEntries(['brand','hr','min','none','reviewCount','up'].map(k=>[k,messages[k][i]])));
assert.deepEqual(require('../app/src/main/assets/widget.json'),labels,'Keep native widget translations aligned with messages.js');
const {M,H,local}=Trace;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'yeji-tests-'));
let seed=5535;
const rnd=n=>{seed=(seed*16807)%2147483647;return seed%n}
const cases=[],expected=[];
try{
 execFileSync('java',['-m','jdk.compiler/com.sun.tools.javac.Main','-d',dir,path.join(__dirname,'Parity.java'),
   path.join(__dirname,'../app/src/main/java/cn/yeji/night/WeekEstimator.java')]);
 for(const tz of ['Asia/Shanghai','America/New_York','Europe/Berlin','Asia/Kathmandu']){
  process.env.TZ=tz;
  for(let i=0;i<250;i++){
    const [from,to]=[['23:00','08:00'],['00:45','07:30'],['08:30','16:00'],['21:00','05:00']][i%4];
    const now=[new Date(2026,2,10,19),new Date(2026,10,3,18),new Date(2026,2,31,21),new Date(2026,9,27,22)][i%4].getTime();
    const p={from,to,min:[20,30,45,60,90][i%5],edits:[],dayMode:['ask','work','nap'][i%3],workFrom:i%2?'09:00':'21:00',workTo:i%2?'18:00':'06:00'},events=[];
    for(let t=now-9*24*H;t<now;){
     events.push([t,[7,1,7,18,8][rnd(5)]]);
     if(rnd(3))events.push([t+rnd(150)*1000,16]);
     if(!rnd(6))events.push([t+5*M,15]);
     if(!rnd(24))events.push([t+12*M,26],[t+16*M,27]);
     t+=(rnd(3)?rnd(50)+1:rnd(560)+50)*M
    }
    events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const raw=Trace.records(events,p,now);
    if(raw.length && i%3){
     const r=raw[rnd(Math.min(raw.length,4))];
     p.edits.push({a:r.a+5*M,b:r.b,origA:r.a,origB:r.b,kind:['sleep','standby','ask'][rnd(3)]});
    }
    const rows=Trace.records(events,p,now);
    const week=Array.from({length:7},(_,j)=>Trace.summary(rows,local(now,j-6,'12:00')).total??-1);
    const d=Trace.summary(rows,now);
    expected.push(JSON.stringify(week)+'|'+d.all.filter(r=>r.kind==='ask').length+'|'+(d.main?[d.main.a,d.main.b].join(','):'-'));
    cases.push([now,tz,from,to,p.min,p.dayMode,p.workFrom,p.workTo,p.edits.length,...p.edits.flatMap(r=>[r.a,r.b,{sleep:1,ask:2,standby:0}[r.kind],r.origA,r.origB]),...events.flat()].join(' '));
  }
 }
 const result=execFileSync('java',['-cp',dir,'cn.yeji.night.Parity'],{input:cases.join('\n'),encoding:'utf8'}).trim().split('\n');
 assert.equal(result.length,expected.length);
 result.forEach((r,i)=>assert.equal(r.replace(/ /g,''),expected[i],'case '+i));
 console.log(result.length+' cases passed: daily totals, main intervals and pending counts across four zones.');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
