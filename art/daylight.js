// Original procedural landscape. The sky is rendered once at 2.5x, shared across screens.
function daylight() {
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
  box(0,0,400,280,grad(0,193,['#c7ecfc','#a5def4','#bde6f1','#fff1cc','#ffe1ae']));
  g.globalCompositeOperation='screen';
  glow(301,95,76,'#ffb037be');
  glow(301,95,40,'#ffcc61cf');
  g.globalCompositeOperation='source-over';
  g.beginPath();g.arc(301,95,19,0,Math.PI*2);g.fillStyle='#fffdf0';g.fill();
  function cloud(x,y,w,h,alpha){
    g.globalAlpha=alpha;
    g.beginPath();g.moveTo(x,y);
    for(let i=0;i<16;i++) {
     const t=i/16,xx=x+w*t,yy=y-Math.pow(Math.sin(t*Math.PI),1.5)*h*(.5+rnd()*.5);
     g.quadraticCurveTo(xx+w/30,yy-1.3,xx+w/16,yy+1);
    }
    g.lineTo(x+w,y+1);g.lineTo(x-4,y+.3);
    g.fillStyle=grad(y-h,y+1,['#fffdf8','#fffef8','#fff9e5aa']);g.fill();
  }
  for(const [x,y,w,h] of [[-16,113,133,14],[116,93,87,7],[173,136,106,12],[319,114,132,23],[201,60,76,7],[-25,41,88,7]]){
    for(let j=0;j<4;j++)cloud(x+rnd()*13,y+j*1.3,w,h,.48);
  }
  g.globalAlpha=1;g.strokeStyle='#2b5c77';g.lineWidth=.95;
  for(const [x,y,r] of [[228,102,5],[242,94,3.4],[252,99,2.5]]) {
    g.beginPath();g.moveTo(x-r,y-1);g.quadraticCurveTo(x-2,y-1,x,y+1.6);g.quadraticCurveTo(x+2,y-2.6,x+r,y-2.5);g.stroke();
  }

  seed=1873;
  for(let i=0;i<4500+560*4;i++)rnd();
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
  ridge(161,[8,-2,3,-12,0,7,-5,-19,-4,-10,-3,8,-2,-13,-21,-11,-28,-7,-13,-19,-4],'#9fbacc',1.4);
  ridge(169,[-19,-8,-13,-3,-17,-8,2,-4,4,-3,1,-3,-13,-5,-13,-20,-7,-18,-21],'#789db4',1.1);
  ridge(179,[-25,-18,-22,-11,-14,-4,4,-3,5,2,-3,-7,-11,-9,-17,-24,-29],'#467e94',.73);
  function pine(x,y,h,col){
    box(x-h*.014,y-h,h*.028,h,col);
    for(let i=0;i<18;i++){
      const l=h*i/23,w=h*(.032+i*.009)*(.7+rnd()*.5);
      poly([[x,y-h+l],[x-w,y-h+l+h*(.19+rnd()*.05)],[x,y-h+l+h*.18],[x+w,y-h+l+h*(.2+rnd()*.04)]],col);
    }
  }
  for(let i=0;i<500;i++){
    const x=rnd()*400;pine(x,195,(Math.abs(x-188)/200)**2*28+rnd()*8+4,'#327473')
  }
  box(0,192,400,88,grad(192,270,['#88c8d4','#73bbcb','#a7dce0','#eaf5f6']));
  const left=x=>195+6*Math.sin(x/50)+6*(1-x/156);
  const right=x=>195+(x-242)*.08;
  for(let x=0;x<400;x+=.5){
    if(x<157||x>242) {
      const y=x<157?left(x):right(x);box(x,189,.7,y-189,'#20565e');
      if(rnd()>.53) pine(x,y-3,(Math.abs(x-189)/210)**4*(30+rnd()*35)+rnd()*8+3,'#20565e');
    }
  }
  box(284,179,24,14,'#ffe2ac');
  poly([[281,180],[290,172],[305,173],[311,181]],'#ae5743');
  glow(296,187,25,'#ffa23838');
  for(let i=0;i<4;i++)box(286+i*5.6,184,2.7,4.7,'#603f37');
  for(let i=0;i<520;i++){
    let x=rnd()*400,y=194+rnd()*68;
    if(x<157 && y<left(x) || x>242 && y<right(x)) continue;
    box(x,y,2+rnd()*16,.25+rnd()*.52,rnd()>.5?'#fdfdfba8':'#2d788344')
  }
  for(let i=0;i<145;i++)box(295+(rnd()-.5)*37,200+rnd()*44,rnd()*5+.6,rnd()*.7,'#fffeccc5');
  for(let i=0;i<38;i++)pine(rnd()*85-15,247,17+rnd()*50,'#164858');
  box(0,207,400,73,grad(207,279,['#eaf5f600','#eaf5f695','#eaf5f6']));
  return c.toDataURL('image/jpeg',.94);
}
