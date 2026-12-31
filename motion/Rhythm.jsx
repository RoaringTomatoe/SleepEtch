import React,{useState,useRef,useEffect} from 'react'
import {motion} from 'motion/react'
import {ZoomIn,ZoomOut} from 'lucide-react'
const minutes=t=>new Date(t).getHours()*60+new Date(t).getMinutes()
export function isNap(item){
 return Trace.date(item.a)===Trace.date(item.b)&&minutes(item.a)>=480&&minutes(item.b)>=660&&minutes(item.b)<1200&&(item.b-item.a)<4*Trace.H
}
// Each row spans 18:00 on the previous day to midnight on the wake date.
// Extend it for unusually long intervals without ever splitting the record.
export function Rhythm({stats,days,count,select,selected,open,reduced}){
 const [scale,setScale]=useState(1),[peek,setPeek]=useState(null)
 const box=useRef(),gesture=useRef({}),press=useRef()
 const items=stats.slice(-count).map(({asleep},i)=>({i:30-count+i,marks:asleep.map(r=>{
   const d=days[30-count+i],from=minutes(r.a)+(Trace.date(r.a)<Trace.date(d)?-1440:0)
   return {r,from,to:minutes(r.b)}
 })}))
 const start=Math.min(-360,...items.flatMap(x=>x.marks.map(m=>360*Math.floor(m.from/360))))
 const width=1440-start
 const at=t=>(t-start)*100/width+'%'
 const ticks=Array.from({length:width/360+1},(_,i)=>start+360*i)
 useEffect(()=>{setPeek(null);return ()=>clearTimeout(press.current)},[count,selected])
 useEffect(()=>{
  const node=box.current
  const length=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  function startPinch(e){
    if(e.touches.length!==2)return
    clearTimeout(press.current)
    const center=(e.touches[0].clientX+e.touches[1].clientX)/2-node.getBoundingClientRect().left
    gesture.current={center,anchor:(node.scrollLeft+center)/node.scrollWidth,w:Math.max(1,length(e.touches)),scale}
  }
  function pinch(e){
   if(e.touches.length!==2||!gesture.current.w)return
   if(e.cancelable)e.preventDefault()
   const {anchor,center,w,scale:z}=gesture.current
   const value=Math.max(1,Math.min(3,z*length(e.touches)/w))
   setScale(value)
   requestAnimationFrame(()=>{node.scrollLeft=anchor*node.scrollWidth-center})
  }
  node.addEventListener('touchstart',startPinch,{passive:true})
  node.addEventListener('touchmove',pinch,{passive:false})
  return ()=>{node.removeEventListener('touchstart',startPinch);node.removeEventListener('touchmove',pinch)}
 },[scale])
 const detail=peek??selected
 return <section className="panel rhythm">
  <div className="heading"><h2>{tr('rhythm')}</h2><div><button disabled={scale<=1} aria-label="−" onClick={()=>setScale(Math.max(1,scale-.5))}><ZoomOut size={19}/></button>
   <button disabled={scale>=3} aria-label="+" onClick={()=>setScale(Math.min(3,scale+.5))}><ZoomIn size={19}/></button></div></div>
  <div className="rlegend"><span>{tr('main')}</span><span>{tr('nap')}</span></div>
  <div className="readout" aria-live="polite">{monthDay(days[detail])} · {stats[detail].asleep.length?stats[detail].asleep.map(r=><button key={r.a} onClick={()=>open(r)}>{Trace.hhmm(r.a)} – {Trace.hhmm(r.b)}</button>):tr('none')}</div>
  <div className="rgrid">
   <div className="rdays">{items.map(({i})=><button key={i} onClick={()=>select(i)} className={i===detail?'mint':''}>{new Date(days[i]).getMonth()+1}/{new Date(days[i]).getDate()}</button>)}</div>
   <div className="rwindow" ref={box}>
    <div style={{width:scale*100+'%'}}>
     <div className="rticks">{ticks.map(t=><small key={t}>{String((24+t/60)%24|| (t===1440?24:0)).padStart(2,'0')}</small>)}</div>
     {items.map(({i,marks})=><button className={'rline '+(i===detail?'highlight':'')} key={i} aria-label={monthDay(days[i])+' '+marks.map(({r})=>Trace.hhmm(r.a)+'–'+Trace.hhmm(r.b)).join(', ')}
       onClick={()=>select(i)} onPointerDown={()=>{clearTimeout(press.current);press.current=setTimeout(()=>setPeek(i),360)}}
       onPointerCancel={()=>clearTimeout(press.current)} onPointerUp={()=>{clearTimeout(press.current);setPeek(null)}} onContextMenu={e=>e.preventDefault()}>
       {ticks.map(t=><i key={t} style={{left:at(t)}}/>)}
       {marks.map(({r,from,to})=><motion.b key={r.a} className={isNap(r)?'nap':''} initial={{scaleX:reduced?1:0}} animate={{scaleX:1}} transition={{duration:reduced?0:.42,delay:reduced?0:(i%7)*.027}} style={{left:at(from),width:at(Math.max(1,to-from))}}/>)}
     </button>)}
    </div>
   </div>
  </div>
  <small>{tr('zoom')}</small>
 </section>
}
