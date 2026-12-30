// Adapted from the SleepEtch landscape. Layers are rasterized only when the viewport changes.
import ease from "bezier-easing"
const fall=ease(.21,.65,.32,1)
export function paint(c,w,h,day){
 const d=Math.min(window.devicePixelRatio||1.5,2), small=w<650
 c.width=Math.round(w*d); c.height=Math.round(h*d)
 const g=c.getContext("2d"); g.scale(d,d)
 let seed=1873
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 function rect(x,y,a,b,f){g.fillStyle=f;g.fillRect(x,y,a,b)}
 function grad(y,z,...cs){const l=g.createLinearGradient(0,y,0,z);cs.forEach((s,i)=>l.addColorStop(i/(cs.length-1),s));return l}
 function glow(x,y,r,f){const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,f);l.addColorStop(1,f.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,l)}
 function poly(p,f){g.fillStyle=f;g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
 function disk(x,y,r,f){g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const horiz=h*.64, mx=w*(small?.786:.713), my=h*(small?.305:.295)
 rect(0,0,w,h,day?grad(0,horiz,'#7ebfeb','#addeee','#dcf1f2','#fff0c4'):grad(0,horiz,'#040e23','#071c39','#133459','#395786','#b49abd'))
 g.globalCompositeOperation='screen'
 glow(w*.74,h*.49,h*.45,day?'#ffcc7755':'#3992bb67')
 if(!day){
   for(let i=0;i<w*1.1;i++){
     let x=rnd()*w,y=rnd()*h*.51,r=rnd()**6*1+.24
     g.globalAlpha=rnd()*.76+.2;disk(x,y,r,'#cef0ff')
     if(r>1.18){glow(x,y,6,'#88ebff99');rect(x-.3,y-3.3,.6,6.6,'white');rect(x-3.3,y-.3,6.6,.6,'white')}
   }
   g.globalAlpha=1
   function arc(shift,tint,strength,phase){
    for(let i=0;i<w*2;i++){
     const x=i*.5,f=small?(x/w*.67+.30):x/w
     const y=h*(shift+.30-f*.16+.093*Math.sin(7*f+phase)-.063*Math.sin(13*f+.4+phase)+.025*Math.cos(23*f+phase))
     const len=h*(.38+.07*Math.sin(x*.031)+.024*Math.cos(x*.25)+rnd()*.055)
     const l=grad(y-len,y+h*.095,tint+'00',tint+'14',tint+'4e',tint+'9d',tint+'00')
     g.globalAlpha=Math.max(0,Math.min(1,(f-.24)*3))*strength*(.63+.37*rnd())
     poly([[x,y+h*.095],[x+.78,y+h*.095],[x+len*.27+.78,y-len],[x+len*.27,y-len]],l)
    }
   }
   arc(.046,'#54a1fd',.45,.18);arc(.003,'#2df8b6',.61,0);arc(-.046,'#37f8cc',.37,-.15);arc(.025,'#8d79ff',.27,.65)
   g.globalAlpha=1
 }else{
   for(let i=0;i<11;i++){let x=rnd()*w,y=h*(.08+rnd()*.36);for(let j=0;j<30;j++){let s=rnd();g.beginPath();g.ellipse(x+s*170,y+Math.sin(s*5)*6,12+rnd()*36,rnd()*8+1,0,0,6.29);g.fillStyle='#ffffff25';g.fill()}}
 }
 g.globalCompositeOperation='source-over'
 const R=h*(small?.043:.051)
 glow(mx,my,R*4.4,day?'#ffed9caa':'#fff5b85e');glow(mx,my,R*1.9,'#fff4bc56')
 if(day)disk(mx,my,R*1.12,'#ffffee')
 else{
  g.save();g.translate(mx,my);g.rotate(-.38);g.beginPath();g.arc(0,0,R,1.19,5.093);g.arc(.74*R,0,R,4.333,1.95,true);g.fillStyle='#fff6d0';g.fill();g.restore()
 }
 function ridge(profile,base,shade,shine,rough){
   let a=[], jitter=0, n=profile.length-1
   for(let x=0;x<=w;x++){
     const k=x/w*(small?.58:1)+(small?.38:0),t=k*n,i=Math.min(n-1,Math.floor(t))
     jitter=jitter*.83+(rnd()-.5)*rough
     let y=base+(profile[i]+(profile[i+1]-profile[i])*(t-i))*h*.01+jitter+Math.sin(x*.092)*1.3+2*Math.sin(x*.057)
     a.push([x,y])
   }
   poly([...a,[w,horiz+6],[0,horiz+6]],shade)
   if(shine)for(let i=4;i<a.length-1;i+=3){
     let [x,y]=a[i];let z=Math.max(0,a[i-4][1]-y)
     if(z>0){g.globalAlpha=.23+.58*rnd();const len=(horiz-y)*(.07+.34*rnd());poly([a[i-4],[x,y+.5],[x-len*.80,y+len],[x-7,y+6]],shine)}
   }
   g.globalAlpha=1;return a
 }
 ridge([0,1,-3,5,-1,2,3,4,-5,2,0,4,6,-3,3,2,-2,-8,-4,2,5,1,-4,0,2,-6,-3,0,-3,-1],h*.482,day?'#96bdd4':'#405780',day?'#fffdf9aa':'#b6bce497',3.9)
 ridge([2,3,-1,-3,3,1,5,0,2,-4,-2,1,4,5,4,0,2,4,0,3,-2,-8,-3,0,-3,1,2],h*.52,day?'#719db9':'#213c63',day?'#dcf2fc88':'#718ec088',3)
 ridge([-5,-3,2,-4,1,2,1,-2,1,5,3,-1,-3,2,3,4,1,3,2,-1,-3,1,-4,-6],h*.555,day?'#4d8da1':'#132f50',null,2)
 function pine(x,y,t,f){
   rect(x-t*.012,y-t,t*.024,t*1.02,f)
   for(let j=0;j<12;j++){
     let v=j/14,yy=y-t+t*v,r=t*(.041+v*.146)
     poly([[x,yy-t*.06],[x+r*(.5+.52*rnd()),yy+t*.21],[x,yy+t*.15],[x-r*(.52+.43*rnd()),yy+t*.23]],f)
   }
 }
 const far=day?'#316e7c':'#0b223d',bank=day?'#1e5264':'#051329'
 for(let x=0;x<w;x+=2){let y=horiz-(3+5*Math.sin(x*.022)+9*Math.sin(x*.011)+8)*(.14+2*Math.abs(x/w-.62));rect(x,y,2.1,horiz-y+1,far);pine(x,y,3+rnd()*h*.035,far)}
 // Reflect the skyline across the water, broken into thin ripples.
 for(let y=0;y<h-horiz;y+=1){
   const dx=(rnd()-.5)*(2+Math.min(60,y*.55))
   g.drawImage(c,0,(horiz-1-y*.88)*d,w*d,d,dx-2,horiz+y,w+4,1.4)
 }
 rect(0,horiz,w,h-horiz,day?grad(horiz,h,'#78c9dd90','#c0e3ed','#eaf5f9'):grad(horiz,h,'#24537880','#0a2642bb','#061325'))
 let hx=w*(small?.822:.796),hy=horiz+h*.016
 for(let x=0;x<w;x++){
  let k=x/w,t=Math.max(0,(k-(small?.695:.695))/.305)
  if(t<=0)continue
  let y=hy-2+Math.sin(x*.064)*1.8+Math.sin(x*.023)*2-t*4
  rect(x,y,1.1,t*h*.069+2,bank)
  if(rnd()<.33)pine(x,y+1,(.06+rnd()*.22)*h*Math.pow(t,.85),bank)
 }
 // Warm timber cabin on the near shore.
 g.save();g.translate(hx,hy);let u=h/(small?610:495);g.scale(u,u)
 const lit=day?'#fae4b1':'#ffcf75'
 rect(-28,-21,59,23,day?'#b47651':'#472932')
 poly([[-29,-19],[-12,-39],[5,-19],[5,2],[-29,2]],day?'#d59461':'#643836')
 rect(13,-43,5,16,bank)
 poly([[-13,-40],[18,-40],[38,-18],[3,-18]],day?'#8b4538':'#15192a')
 poly([[-34,-17],[-12,-42],[9,-17],[4,-17],[-12,-36],[-30,-17]],bank)
 for(let j=0;j<6;j++){let x=j<3?-25+j*8:9+(j-3)*7;rect(x,-14,5,11,lit);rect(x,-9,5,1,'#915034')}
 rect(-14,-26,5,6,lit)
 if(!day){glow(-14,-10,43,'#ff9f3f88');glow(20,-10,33,'#ff9f3f88')}
 rect(-36,1,75,4,bank);g.restore()
 for(let j=0;j<Math.floor(w*1.47);j++){
   let x=rnd()*w,y=horiz+rnd()*h*.31
   if(x/w>.698&&y<hy+(x/w-.695)*h*.23)continue
   rect(x,y,rnd()*w*.021+2,rnd()+.3,rnd()>.58?'#a4e1ff42':'#00173e35')
 }
 for(let j=0;j<145;j++){
  let v=rnd(),x=hx+(rnd()-.56)*(48+v*16)*u,y=hy+u*(11+v*79)
  g.globalAlpha=(1-fall(v))*.9;rect(x,y,1+rnd()*u*12,rnd()*1.7+.2,lit)
 }
 g.globalAlpha=1
 const shore=w*(small?.36:.47)
 poly([[0,horiz-2],[shore*.35,horiz+4],[shore*.71,horiz+9],[shore,horiz+15],[shore*.78,horiz+32],[shore*.69,horiz+48],[shore*.57,horiz+54],[shore*.28,h],[0,h]],bank)
 for(let j=0;j<270;j++){
   let t=rnd(),x=t*shore, y=horiz+15-12*(1-t)
   pine(x,y,h*(.025+rnd()*.31)*(1-t)+5,bank)
 }
 let m=g.createLinearGradient(0,0,w,0)
 m.addColorStop(0,day?'#bfe8faa8':'#051226f5');m.addColorStop(.24,day?'#c9edfd72':'#041126b8');m.addColorStop(.65,'#08142800')
 rect(0,0,w,h,m)
 rect(0,h*.69,w,h*.31,grad(h*.69,h,day?'#eaf5f900':'#06112300',day?'#edf6fbb0':'#06112394',day?'#edf6fb':'#061123'))
}

