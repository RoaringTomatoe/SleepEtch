const assert=require('node:assert/strict'), test=require('node:test');
const {axis}=require('../app/src/main/assets/engine.js');
test('day counts do not set scale',()=>{
  assert.equal(axis([null,null]),null);
  assert.deepEqual(axis([372,null,467]),{low:360,high:480,step:30,ticks:[360,390,420,450,480]});
  assert.equal(axis([240,600]).step,90);
  assert.equal(axis([360,480]).step,30);
  assert.equal(axis([480,540]).step,15);
  assert.equal(axis([480,481]).step,5);
  assert.deepEqual(axis([490,490]),axis([490,...Array(29).fill(null)]));
});
test('aligned major ticks, headroom and positive span',()=>{
  for(let min=1;min<=1440;min+=5)for(let max=min;max<=1440;max+=7){
    const {ticks,step,low,high}=axis([min,max,null]);
    assert.ok(ticks.length>=5 && ticks.length<=7 && low>=0 && low<min && high>max);
    assert.equal(low%step,0);assert.equal(high%step,0);
  }
});
