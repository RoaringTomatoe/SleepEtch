const assert=require('node:assert/strict');
const test=require('node:test');
const {M,H,D,local,date,detect,summary,records,typical}=require('../app/src/main/assets/engine');
const p={from:'23:00',to:'08:00',min:45,edits:[]};
const base=new Date(2026,10,23,0,0).getTime(),now=base+18*H;
const t=(h,m=0)=>base+h*H+m*M, use=h=>[t(h),7],lock=h=>[t(h),16],unlock=h=>[t(h),18];
const night=(a,b)=>[use(a),lock(a),unlock(b)];
const get=(ev,settings=p)=>records(ev,settings,now);
test('早睡早起，醒来当天立即出结果',()=>{
 const r=records(night(-3,5),p,t(5));assert.equal(r[0].kind,'sleep');assert.equal(summary(r,base).total,480);
});
test('通宵持续使用不虚构睡眠，缺失日不算零',()=>{
 const r=get(Array.from({length:60},(_,i)=>use(-3+i/4)));
 assert.equal(r.length,0);assert.equal(summary(r,base).total,null)
});
test('彻夜亮屏、无交互仍有候选，单独亮屏不会切段',()=>{
 const r=get([use(0),[t(2),15],[t(5),15],use(8)]);
 assert.equal(r.length,1);assert.equal(r[0].kind,'ask');assert.equal(r[0].reason,'light');
});
test('起床超过常规时段也能生成完整区间',()=>{
 const [r]=get(night(2,11));assert.equal(r.b,t(11));assert.equal(r.kind,'sleep')
});
test('通宵后白天睡觉需要确认',()=>assert.equal(get(night(8,16))[0].kind,'ask'));
test('非睡眠时段午睡不自动计入',()=>assert.equal(summary(get(night(13,14)),base).total,null));
test('短暂查看后合并，连续使用分开',()=>{
 const merged=get([...night(0,3),[t(3,4),16],unlock(7)]);
 assert.equal(merged.length,1);assert.equal(merged[0].checks,1);
 assert.equal(get([...night(0,3),use(3.5),lock(3.5),unlock(7)]).length,2)
});
test('重启不算休息',()=>assert.deepEqual(get([use(0),[t(2),26],[t(5),27],use(7)]),[]));
test('无边界时不从午夜或现在凭空截取',()=>{assert.deepEqual(get([use(0),lock(0)]),[]);assert.deepEqual(get([unlock(7)]),[])});
test('锁屏通知唤醒不切段',()=>{
 let r=get([use(0),[t(0),17],[t(3),15],[t(3),1],lock(3),unlock(8)]);assert.equal(r.length,1);assert.equal(r[0].kind,'sleep')
});
test('作息变动和重复同步保留手动结论，待机不累计',()=>{
 const ev=[...night(-1,7),...night(13,14),use(9),use(11)];
 const confirmed={a:t(13),b:t(14),fixed:true,kind:'standby'};
 const cfg={...p,from:'22:30',edits:[confirmed]};
 const r=get(ev.concat(ev),cfg);
 assert.equal(summary(r,base).total,480);
 confirmed.kind='sleep';assert.equal(summary(get(ev,cfg),base).total,540)
});
test('主睡眠按醒来日归属',()=>{
 const r=get(night(-2,6));assert.equal(summary(r,t(-1)).total,null);assert.equal(summary(r,t(6)).total,480);
});
test('白班和夜班作息均可跨日期计算',()=>{
 const nightWorker={...p,from:'09:00',to:'17:00'};assert.equal(get(night(9,16),nightWorker)[0].kind,'sleep');
 assert.equal(typical(t(-2),t(8),p),9*H);
});
test('极短、超长、未来的间隔均不自动算睡眠',()=>{
 assert.equal(get(night(0,0.5)).length,0);assert.equal(get(night(-3,17)).length,0);assert.equal(get(night(12,20)).length,0)
});
test('调整时间后抑制原来的推测项',()=>{
 const r=get(night(0,8),{...p,edits:[{origA:t(0),origB:t(8),a:t(1),b:t(7),kind:'sleep',fixed:true}]});
 assert.equal(r.length,1);assert.equal(summary(r,base).total,360)
});
test('先出现应用前台、后解锁时仍能确认结束',()=>{
 const [r]=get([use(0),lock(0),[t(7),15],[t(7),1],[t(7)+5000,18]]);
 assert.equal(r.kind,'sleep')
});
test('已选为待机的时段不吞掉之后的睡眠',()=>{
 const ev=[...night(-3,0),[t(0,2),16],unlock(7)];
 const rows=get(ev,{...p,edits:[{a:t(-3),b:t(0),kind:'standby',fixed:true}]});
 assert.equal(rows.length,2);assert.equal(summary(rows,base).total,418)
});
const {nightQuestion,decode}=require('../app/src/main/assets/engine');
const active=Array.from({length:31},(_,i)=>use(-1+i/3));
test('持续有交互才问通宵，作息结束前和结束后一小时内不问',()=>{
 assert.equal(nightQuestion(active,p,[],t(8,55)),null);
 assert.equal(nightQuestion(active,p,[],t(9)).end,t(8));
 assert.equal(nightQuestion(active,p,[],t(19)),null)
});
test('没有记录、只有亮屏、关机、设备长时间没有操作都不问',()=>{
 for(const ev of [[],active.map(([t])=>[t,15]),active.filter(([u])=>u<t(4)||u>t(6)),[...active,[t(5),27]]])
   assert.equal(nightQuestion(ev,p,[],t(10)),null)
});
test('有睡眠、待确认或当天已经问过，都不重复问',()=>{
 for(const kind of ['ask','sleep'])assert.equal(nightQuestion(active,p,[{a:t(1),b:t(3),kind}],t(10)),null);
 for(const state of ['asked','awake','fixed'])assert.equal(nightQuestion(active,{...p,nights:{[date(base)]:state}},[],t(10)),null);
});
test('夜班白天作息不问昨晚',()=>assert.equal(nightQuestion(active,{...p,from:'08:00',to:'16:00'},[],t(17)),null));
test('增量编码可还原同一秒发生的多种事件',()=>{
 const original=[[t(-2),7],[t(-2),16],[t(7),18]];
 const expanded=decode([t(-2)/1000,7,0,16,9*3600,18]);
 assert.deepEqual(expanded,original);assert.deepEqual(get(expanded),get(original))
});

const shift={...p,dayMode:'work',workFrom:'09:00',workTo:'18:00'};
const naps={...p,dayMode:'nap'};
test('完整工作间隔含首尾，默认待机且无待确认',()=>{
 const r=get(night(9,18),shift);assert.equal(r[0].kind,'standby');
 assert.equal(summary(r,base).total,null);
 assert.equal(get(night(8,12),shift)[0].kind,'ask');
});
test('跨午夜工作，正常睡眠仍可计算',()=>{
 const w={...shift,workFrom:'20:00',workTo:'04:00'};
 assert.equal(get(night(-2,3),w)[0].kind,'standby');
 assert.equal(get(night(0,8),shift)[0].kind,'sleep')
});
test('午睡遵循最短时长、息屏及强交互，不将被动前台切换当作醒来',()=>{
 assert.equal(get(night(13,14),naps)[0].kind,'sleep');
 assert.equal(get([use(13),use(14)],naps)[0].kind,'ask');
 assert.equal(get([use(13),lock(13),[t(14),15],[t(14)+1000,1]],naps)[0].kind,'ask');
 assert.equal(get(night(13,13.5),naps).length,0);
 assert.equal(get(night(13,13.5),{...naps,min:30})[0].kind,'sleep');
 assert.equal(get(night(0,1),naps)[0].kind,'ask')
});
test('工作与午睡的改选都优先于自动记录',()=>{
 for(const [mode,kind] of [[shift,'sleep'],[naps,'standby']]){
  const rows=get(night(12,13),{...mode,edits:[{a:t(12),b:t(13),kind,fixed:true}]});
  assert.equal(rows.length,1);assert.equal(rows[0].kind,kind)
 }
});
test('上班前的睡眠与紧接着的工作待机不合并',()=>{
 const r=get([...night(0,9),[t(9,2),16],unlock(13)],shift);
 assert.deepEqual(r.map(x=>x.kind),['standby','sleep']);
 assert.equal(summary(r,base).total,540)
});
