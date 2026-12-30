// All calculations use elapsed milliseconds. The schedule follows the device's local civil time.
const Trace = (function(){
  'use strict';
  const M=60000,H=60*M,D=24*H;
  const pad=x=>String(x).padStart(2,'0');
  function date(t) {
    const d=new Date(t);
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  }
  function hhmm(t) { const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes()) }
  function local(t,shift,clock) {
    const d=new Date(t), parts=clock.split(':').map(Number);
    return new Date(d.getFullYear(),d.getMonth(),d.getDate()+shift,parts[0],parts[1]).getTime();
  }
  const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
  function typical(a,b,p) {
    let sum=0;
    for(let day=-1;day<=1;day++){
      const x=local(a,day,p.from),y=local(a,day+Number(p.to<p.from),p.to);
      sum+=overlap(a,b,x,y);
    }
    return sum;
  }
  function atWork(a,b,p){
    if(p.dayMode!=='work'||!p.workFrom||!p.workTo||p.workFrom===p.workTo)return false;
    for(const day of [-1,0]){
      if(a>=local(a,day,p.workFrom)&&b<=local(a,day+Number(p.workTo<p.workFrom),p.workTo))return true;
    }
    return false;
  }
  function detect(input,p,now) {
    let last=null,off=null,locked=false,block=0,screenOff=false;
    const gaps=[], min=p.min*M;
    // The lack of USER_INTERACTION is not itself proof that the device was idle.
    // Accumulate supported off/lock time only. A screen-on ends that evidence
    // without by itself marking a wake-up (e.g. the lock screen lit for a notification).
    let firstResume=null,repeatedResume=false;
    let darkStart=null, darkMs=0, shutdown=null, restart=null;
    function reset(){
      firstResume=null;repeatedResume=false;
      last=off=darkStart=restart=null;darkMs=0;locked=screenOff=false;
    }
    const start=()=>off!==null && off-last<=8*M ? off : last;
    const supported=t=>darkMs+(darkStart===null?0:t-darkStart);
    function mark(t,k) {
      const edge=gaps[gaps.length-1];
      // Sometimes an activity resume precedes keyguard dismissal by a few seconds.
      if(k!==1 && edge && edge.block===block && t-edge.b<=30000){
        edge.strong=true;if(k===18 && edge.reason==='restart')edge.unlocked=true;
      }
      if(last!==null || restart){
        // A near-immediate lock may refine bedtime. A late timeout never replaces the last real use.
        let a=restart?restart.a:start();
        // Keep the long screen-on fallback only for the user's usual sleep period.
        const usual=t-a>=min && typical(a,t,p)>=(t-a)/2 && !atWork(a,t,p);
        if(!usual && !restart && off!==null)a=off;
        const span=t-a;
        const dark=supported(t)+(restart?restart.ms:0);
        const enough=!repeatedResume && dark>=min-30000 && dark>=span*0.9;
        if(span>=min && span<=18*H && (usual || enough)){
          const item={a,b:t,block,dark:off!==null && (off-last<=15*M || !usual),strong:k!==1,checks:0};
          if(restart){
            item.reason='restart';item.dark=restart.reliable;item.unlocked=k===18;
          }
          const prev=gaps[gaps.length-1];
          // Bridge a brief phone check, but never bridge a reboot or two separate daytime naps.
          if(prev && !restart && prev.reason!=='restart' && item.dark && !atWork(prev.a,prev.b,p) && !atWork(item.a,t,p) && prev.block===block && a-prev.b<=5*M && t-prev.a<=16*H &&
              !(p.edits||[]).some(x=>matches(x,prev)||matches(x,item)) &&
              (typical(prev.a,t,p)>=(t-prev.a)*0.4 || Math.max(prev.b-prev.a,span)>=3*H)) {
            prev.b=t; prev.checks++; prev.strong=item.strong;
            prev.dark=prev.dark && item.dark;
          } else gaps.push(item);
        }
      }
      if(k===7 && shutdown && t-shutdown.t<=10*M)shutdown.noisy=true;
      else shutdown=null;
      reset();last=t;
    }
    // 15 (screen on) never constitutes use. 16/17 can corroborate a pause.
    for(const [t,k] of input.slice().sort((x,y)=>x[0]-y[0]||x[1]-y[1])) {
      if(t>now || !Number.isFinite(t)) continue;
      if(k===26){
        shutdown=last===null?null:{t,a:start(),ms:supported(t),locked:off!==null&&off-last<=15*M};
        reset();block++;continue;
      }
      if(k===27){
        reset();block++;
        if(shutdown && t-shutdown.t<=10*M){
          restart={a:shutdown.a,ms:shutdown.ms,reliable:t-shutdown.t<=M&&shutdown.locked&&!shutdown.noisy};
        }
        shutdown=null;continue;
      }
      if(k===16||k===17){
        if(last!==null && off===null) off=t;
        if((last!==null||restart) && darkStart===null)darkStart=t;
        if(k===17) locked=true;
        if(k===16) screenOff=true;
      } else if(k===15){
        darkMs=supported(t);darkStart=null;screenOff=false;
      }
      else if(k===7||k===8||k===18){
        locked=screenOff=false;
        mark(t,k);
      } else if(k===1 && !restart && (!shutdown||t-shutdown.t>10*M)){
        if(!locked && !screenOff)mark(t,k);
        // A lone activity can be a notification. Repeated foreground transitions
        // contradict a stale lock when the matching screen-on event is missing.
        else if(firstResume===null)firstResume=t;
        else if(t-firstResume>=M)repeatedResume=true;
      }
    }
    for(const r of gaps) {
      const span=r.b-r.a;
      const overlapWithSleep=typical(r.a,r.b,p);
      r.inRange=overlapWithSleep>=span/2;
      if(atWork(r.a,r.b,p)){r.kind='standby';r.reason='workHint';continue}
      if(r.reason==='restart'){
        r.kind=r.dark && r.unlocked && r.inRange && span>=3*H && span<=13*H?'sleep':'ask';
        continue;
      }
      if(p.dayMode==='nap' && !overlapWithSleep && span<=13*H && r.dark && r.strong){
        r.kind='sleep';r.reason='napHint';continue
      }
      r.kind=span>=3*H && span<=13*H && r.inRange && r.dark && r.strong ? 'sleep' : 'ask';
      r.reason=!r.dark?'light':!r.inRange?'outside':!r.strong?'weak':span<3*H?'short':span>13*H?'long':'usual';
    }
    return gaps;
  }
  function matches(x,r){
    // A correction replaces its original interval, even if the user moved both edges.
    const a=x.origA==null?x.a:x.origA,b=x.origB==null?x.b:x.origB;
    return overlap(x.a,x.b,r.a,r.b)>0 || overlap(a,b,r.a,r.b)>0;
  }
  function records(input,p,now) {
    const floor=local(now,-29,'00:00');
    const fixed=p.edits.filter(x=>x.b>=floor && x.b<=now);
    const raw=detect(input,p,now);
    return raw.filter(r=>r.b>=floor&&!fixed.some(x=>matches(x,r)))
      .concat(fixed.filter(x=>!excluded(x,raw,p))).sort((x,y)=>y.b-x.b);
  }
  // Old "No" replies did not distinguish phone use from standby. Keep the
  // underlying correction for undo, but hide unsupported, unmodified suggestions.
  function excluded(x,raw,p){
    if(x.kind==='active')return true;
    if(x.explicit || x.manual || x.kind==='sleep' || !x.reason || x.reason==='manual' ||
        x.a!==x.origA || x.b!==x.origB)return false;
    if(typical(x.a,x.b,p)>=(x.b-x.a)/2 && !atWork(x.a,x.b,p))return false;
    return !raw.some(r=>r.a===x.a && r.b===x.b);
  }
  function summary(rows,t) {
    const all=rows.filter(r=>date(r.b)===date(t));
    const asleep=all.filter(r=>r.kind==='sleep');
    const total=asleep.reduce((s,r)=>s+Math.round((r.b-r.a)/M),0);
    const main=asleep.slice().sort((x,y)=>(y.b-y.a)-(x.b-x.a))[0];
    return {all,asleep,total:asleep.length?total:null,main};
  }
  return {excluded,M,H,D,date,hhmm,local,typical,detect,matches,records,summary,overlap};
})();
if(typeof module!=='undefined') module.exports=Trace;

// Separate from sleep detection. Never infer "no sleep" just because a day is empty.
Trace.nightQuestion=function(input,p,rows,now){
 const {local,date,H,M,overlap}=Trace;
 const end=local(now,0,p.to);
 const start=local(now,p.from>p.to?-1:0,p.from);
 const key=date(end);
 if((p.nights||{})[key] || now<end+H || now>end+10*H ||
    end-start<4*H || end-start>14*H ||
    overlap(start,end,local(now,0,'00:00'),local(now,0,'07:00'))<2*H)return null;
 if(rows.some(r=>r.kind!=='standby' && overlap(start,end+H,r.a,r.b)>0))return null;
 let last=start,count=0;
 for(const [t,k] of input){
   if(t<start||t>end+H)continue;
   if(k===26||k===27)return null;
   if(k!==7 && k!==8 && k!==18)continue;
   if(t-last>45*M)return null;
   last=t;count++;
 }
 if(count<8 || end+H-last>45*M)return null;
 return {start,end,key}
};
Trace.decode=function(ticks){
 const out=[];let seconds=0;
 for(let i=0;i<ticks.length;i+=2){
   seconds+=ticks[i];out.push([seconds*1000,ticks[i+1]]);
 }
 return out;
};

// All numbers are elapsed minutes. Null days have neither a height nor a vote in the scale.
Trace.axis=function(values){
 const days=values.filter(n=>Number.isFinite(n)&&n>0);
 if(!days.length)return null;
 const min=Math.min(...days),max=Math.max(...days);
 const equal=min===max;
 for(const step of [5,10,15,20,30,45,60,90,120,180,240,300,360,480,720,1440]){
   if((equal && step<15)||(step===20 && max-min>90))continue;
   const margin=equal?30:Math.ceil(step*.16);
   let low=Math.max(0,Math.floor((min-margin)/step)*step);
   let high=Math.ceil((max+margin)/step)*step;
   if(high-low>6*step)continue;
   while(high-low<4*step){
     if(low>0 && min-low<=high-max)low-=step;
     else high+=step;
   }
   const ticks=[];
   for(let n=low;n<=high;n+=step)ticks.push(n);
   return {low,high,step,ticks};
 }
};
