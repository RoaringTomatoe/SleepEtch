const assert=require('node:assert/strict');
const test=require('node:test');
const {records,summary,M,H}=require('../app/src/main/assets/engine');
const z=new Date(2026,11,27).getTime();
const t=(h,m=0)=>z+h*H+m*M;
const a=t(19,6),b=t(20,46),now=t(21);
const sleep=[[t(1,16),7],[t(1,16),16],[t(8,47),18]];
const settings={from:'23:00',to:'08:00',min:45,workFrom:'18:00',workTo:'22:00',edits:[]};
const gap=(inside=[],options={})=>records([[a,7],...inside,[b,7]],{...settings,...options},now);
test('No use-event gap alone produces a nap, idle record or prompt in any mode',()=>{
 for(const dayMode of ['work','nap','ask'])for(const min of [20,30,45,60,90]){
  for(const inside of [[],[[a,15]],[[a,16],[a+2*M,15]],[[a,17],[a+M,1],[a+5*M,1]],
    [[a,16],[a+20*M,15],[a+50*M,16]],[[a+99*M,16]],[[a+40*M,1],[a+50*M,1]]]){
   assert.deepEqual(gap(inside,{dayMode,min}),[]);
  }
 }
});
test('Preserve real sleep and retire unsupported unmodified old answers without deleting them',()=>{
 const x={a,b,origA:a,origB:b,fixed:true,kind:'standby',reason:'light'};
 const p={...settings,edits:[x]};
 const rows=records([...sleep,[a,7],[b,7]],p,now);
 assert.equal(summary(rows,now).total,451);
 assert.deepEqual(rows.map(r=>[r.a,r.b]),[[t(1,16),t(8,47)]]);
 assert.equal(p.edits[0],x);
 for(const props of [{manual:true},{explicit:true},{kind:'sleep'},{origA:a-1}]){
  assert.equal(gap([],{edits:[{...x,...props}]}).length,1);
 }
 assert.equal(gap([[a,16]],p).length,1);
 assert.deepEqual(gap([[a,16]],{edits:[{...x,kind:'active'}]}),[]);
});
test('Lock evidence is sufficient, screen-on ends support and late lock trims the start',()=>{
 assert.equal(gap([[a+25*M,16]])[0].a,a+25*M);
 assert.equal(gap([[a,16],[b-5000,15]],{dayMode:'nap'})[0].kind,'sleep');
 assert.equal(gap([[a,17]],{dayMode:'work'})[0].kind,'standby');
 assert.deepEqual(gap([[a,16],[a+M,15]]),[]);
});
test('A paired brief restart does not truncate overnight sleep, unpaired or long gaps do',()=>{
 const reboot=(ends,k=18)=>records([...sleep.slice(0,2),[t(2,36),26],...ends,[t(8,47),k]],settings,now);
 assert.equal(summary(reboot([[t(2,36),27]]),now).total,451);
 assert.equal(reboot([[t(2,38),27]])[0].kind,'ask');
 assert.equal(reboot([[t(2,36),27]],7)[0].kind,'ask');
 assert.deepEqual(reboot([]),[]);
 assert.deepEqual(reboot([[t(4),27]]),[]);
});
