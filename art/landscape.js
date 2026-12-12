// Original procedural landscape. The sky is rendered once at 2.5x, shared across screens.
function landscape() {
  const c=document.createElement('canvas'); c.width=1200; c.height=840;
  const g=c.getContext('2d');g.scale(3,3);
  let seed=1873;
  function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
  function grad(y1,y2,stops){
    const v=g.createLinearGradient(0,y1,0,y2);
    stops.forEach((s,i)=>v.addColorStop(i/(stops.length-1),s));
    return v;
  }
  function box(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
  function glow(x,y,r,color) {
    const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,color);v.addColorStop(1,'transparent');
    box(x-r,y-r,2*r,2*r,v)
  }
  function poly(points,fill) {
    g.fillStyle=fill;g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()
  }
  box(0,0,400,280,grad(0,201,['#0a1325','#11203d','#1d3156','#495484','#db97ac']));
  g.globalCompositeOperation='screen';
  glow(323,137,123,'#498fbe60');
  glow(154,177,95,'#fe90803e');
  function aurora(y0,amp,offset,width,color,alpha) {
    for(let i=0;i<1500;i++){
      const x=i/3-50,f=x/400;
      const a=y0-f*69+amp*Math.sin(f*6+offset)+10*Math.sin(f*12+offset);
      const len=width*(0.86+0.12*Math.sin(x/7)+0.18*rnd());
      g.globalAlpha=alpha*(0.64+rnd()*.36)*Math.max(0,Math.min(1,f*1.8-.25));
      const v=g.createLinearGradient(x,a-len,x,a+18);
      v.addColorStop(0,'transparent'); v.addColorStop(.67,color+'65');v.addColorStop(.85,color+'a0');v.addColorStop(1,'transparent');
      g.fillStyle=v;g.beginPath();g.moveTo(x,a+18);g.lineTo(x+0.74,a+18);g.lineTo(x+len*.24+.74,a-len);g.lineTo(x+len*.24,a-len);g.fill()
    }
    g.globalAlpha=1;
  }
  aurora(143,29,.1,81,'#28cdc2',.49);
  aurora(125,32,.42,91,'#35eda3',.31);
  aurora(141,31,.62,77,'#9182fa',.25);
  for(let i=0;i<560;i++) {
    let x=rnd()*400,y=rnd()*166,s=rnd()**5*.82+.23;
    g.globalAlpha=rnd()*.8+.15;box(x,y,s,s,'#d5ecff');
    if(s>.97) {glow(x,y,4,'#c7faff66');box(x+.35,y-1.3,.35,3.6,'white');box(x-1.3,y+.35,3.6,.35,'white')}
  }
  g.globalAlpha=1;glow(298,85,35,'#e1f4fc45');
  g.globalCompositeOperation='source-over';
  g.beginPath();g.arc(298,85,13,.581,4.299);g.arc(303.1,80.7,12.8,3.779,1.102,true);g.fillStyle='#fff7d8';g.fill();
  function ridge(base,heights,col,jitter) {
    const path=[[0,208]];let n=0;
    for(let i=0;i<heights.length-1;i++)for(let j=0;j<100;j++){
      const x=(i+j/100)*400/(heights.length-1);
      n=n*.89+(rnd()-.5)*jitter;
      const y=base+heights[i]*(1-j/100)+heights[i+1]*j/100+n+Math.sin(x*.6)*.54;
      path.push([x,y]);
    }
    poly([...path,[400,209]],col);
  }
  ridge(161,[8,-2,3,-12,0,7,-5,-19,-4,-10,-3,8,-2,-13,-21,-11,-28,-7,-13,-19,-4],'#434778',1.4);
  ridge(169,[-19,-8,-13,-3,-17,-8,2,-4,4,-3,1,-3,-13,-5,-13,-20,-7,-18,-21],'#303b60',1.1);
  ridge(179,[-25,-18,-22,-11,-14,-4,4,-3,5,2,-3,-7,-11,-9,-17,-24,-29],'#1c304e',.73);
  function pine(x,y,h,col){
    box(x-h*.014,y-h,h*.028,h,col);
    for(let i=0;i<18;i++){
      const l=h*i/23,w=h*(.032+i*.009)*(.7+rnd()*.5);
      poly([[x,y-h+l],[x-w,y-h+l+h*(.19+rnd()*.05)],[x,y-h+l+h*.18],[x+w,y-h+l+h*(.2+rnd()*.04)]],col);
    }
  }
  for(let i=0;i<500;i++){
    const x=rnd()*400;pine(x,195,(Math.abs(x-188)/200)**2*28+rnd()*8+4,'#12253e')
  }
  box(0,192,400,88,grad(192,270,['#7383a5','#304d70','#13213e','#0a1325']));
  const left=x=>195+6*Math.sin(x/50)+6*(1-x/156);
  const right=x=>195+(x-242)*.08;
  for(let x=0;x<400;x+=.5){
    if(x<157||x>242) {
      const y=x<157?left(x):right(x);box(x,189,.7,y-189,'#0b192e');
      if(rnd()>.53) pine(x,y-3,(Math.abs(x-189)/210)**4*(30+rnd()*35)+rnd()*8+3,'#0b192e');
    }
  }
  box(284,179,24,14,'#181e31');
  poly([[281,180],[290,172],[305,173],[311,181]],'#11192e');
  glow(296,187,25,'#fe964855');
  for(let i=0;i<4;i++)box(286+i*5.6,184,2.7,4.7,'#ffcc80');
  for(let i=0;i<520;i++){
    let x=rnd()*400,y=194+rnd()*68;
    if(x<157 && y<left(x) || x>242 && y<right(x)) continue;
    box(x,y,2+rnd()*16,.25+rnd()*.52,rnd()>.5?'#bbebfc48':'#0b132a73')
  }
  for(let i=0;i<45;i++)box(295+(rnd()-.5)*16,200+rnd()*23,rnd()*5+.6,rnd()*.7,'#ffc78391');
  for(let i=0;i<38;i++)pine(rnd()*85-15,247,17+rnd()*50,'#08152a');
  box(0,207,400,73,grad(207,279,['#0a132500','#0a132595','#0a1325']));
  return c.toDataURL('image/jpeg',.94);
}
