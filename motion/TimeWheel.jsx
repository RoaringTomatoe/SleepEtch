import React, {useLayoutEffect, useRef} from 'react'
import {animate} from 'motion/react'

const wrap = (num, size) => ((num % size) + size) % size
const pad = n => String(n).padStart(2,'0')
const offsets = [-3,-2,-1,0,1,2,3]
const nearest = (from,to,size) => from + wrap(to-from+size/2,size) - size/2
const clamp = (v,max) => Math.max(-max,Math.min(max,v))

// Positions are unbounded, in rows. Only seven DOM slots move on the cylinder.
export function TimeWheel({label,unit,range,value,field,update,reduced,spring,curve}) {
 const el=useRef(null), latest=useRef(), control=useRef()
 useLayoutEffect(()=>{ latest.current={value,update,reduced} })
 useLayoutEffect(()=>{
   const column=el.current
   const slots=Array.from(column.children)
   let pos=value, sent=value, target=value, animation, pointer=null, step=44
   const measure=()=>{step=column.clientHeight/5||44}
   function draw(p,notify=true){
     pos=p
     const center=Math.round(p), current=wrap(center,range)
     for(let i=0;i<slots.length;i++){
       const slot=slots[i], index=center+offsets[i], delta=index-p
       const angle=delta*.465, depth=Math.abs(delta)
       const str=pad(wrap(index,range))
       if(slot.textContent!==str)slot.textContent=str
       slot.style.transform='translate3d(0,'+(Math.sin(angle)/Math.sin(.465)*step).toFixed(2)+'px,0) scale('+ (1-.075*depth).toFixed(3)+','+Math.max(.07,Math.cos(angle)).toFixed(3)+')'
       slot.style.opacity=String(Math.max(0,1-.34*depth))
       slot.classList.toggle('centered',depth<.5)
     }
     if(notify && sent!==current){ sent=current; window.wheelTick?.(); latest.current.update(current) }
   }
   // Motion may flush its last sample during stop(). Invalidate callbacks
   // before changing endpoints so a bedtime sample cannot modify wake time.
   let generation=0
   function stop(){generation++;animation?.stop();animation=null}
   function settle(to,velocity=0,notify=true){
     stop()
     target=Math.round(to)
     const distance=Math.abs(target-pos)
     if(latest.current.reduced||distance<.001){draw(target,notify);return}
     // Fast swipes ease out over a longer distance. Fine adjustments use the sheet's spring.
     const motion=distance>1.45
       ? {duration:Math.min(.69,.24+distance*.034),ease:curve}
       : {...spring,velocity:clamp(velocity,6)}
     const ticket=generation
     animation=animate(pos,target,{...motion,
       onUpdate:p=>{if(ticket===generation)draw(p,notify)},
       onComplete:()=>{if(ticket===generation){draw(target,notify);animation=null}}
     })
   }
   function reset(v){
     if(pointer&&column.hasPointerCapture(pointer.id))column.releasePointerCapture(pointer.id)
     pointer=null;column.classList.remove('turning')
     sent=v
     settle(nearest(pos,v,range),0,false)
   }
   function start(e){
     if(pointer||e.button!==0)return
     measure()
     stop()
     column.focus({preventScroll:true})
     column.setPointerCapture(e.pointerId)
     pointer={id:e.pointerId,startY:e.clientY,y:e.clientY,time:e.timeStamp,origin:pos,v:0,moved:false}
     column.classList.add('turning')
   }
   function move(e){
      const p=pointer
      if(!p||p.id!==e.pointerId)return
      let dy=p.startY-e.clientY
      if(!p.moved && Math.abs(dy)<4)return
      let dt=e.timeStamp-p.time
      if(dt>0){
        const speed=clamp((p.y-e.clientY)/step*1000/Math.max(dt,6),40)
        p.v=!p.moved||dt>85?speed:p.v*.55+speed*.45
        p.time=e.timeStamp;p.y=e.clientY
      }
      p.moved=true
      draw(p.origin+dy/step)
   }
   function finish(e){
     const p=pointer
     if(!p||p.id!==e.pointerId)return
     pointer=null;column.classList.remove('turning')
     if(e.type!=='pointerup'){settle(pos);return}
     if(!p.moved){
       const box=column.getBoundingClientRect()
       const offset=(e.clientY-box.top-box.height/2)/step
       const rows=Math.asin(clamp(offset*Math.sin(.465),.945))/.465
       settle(pos+clamp(rows,2))
       return
     }
     let v=e.timeStamp-p.time>75||latest.current.reduced?0:p.v
     if(Math.abs(v)<3)v=0
     settle(pos+clamp(v*.169,range===24?7:12),v)
   }
   function nudge(n){
     if(!pointer)settle((animation?target:Math.round(pos))+n)
   }
   function key(e){
     const steps={ArrowDown:1,ArrowUp:-1,PageDown:5,PageUp:-5,Home:-wrap(target,range),End:range-1-wrap(target,range)}
     if(!Object.prototype.hasOwnProperty.call(steps,e.key))return
     e.preventDefault();nudge(steps[e.key])
   }
   let sum=0,last=0
   function wheel(e){
     if(e.ctrlKey||!e.deltaY)return
     e.preventDefault()
     if(e.timeStamp-last>140||e.deltaY*sum<0)sum=0
     last=e.timeStamp
     sum+=e.deltaMode?e.deltaY*40:e.deltaY
     if(Math.abs(sum)>=32){nudge(Math.sign(sum)*Math.min(3,Math.max(1,Math.trunc(Math.abs(sum)/85))));sum=0}
   }
   const handlers={pointerdown:start,pointermove:move,pointerup:finish,pointercancel:finish,lostpointercapture:finish,wheel,keydown:key}
   for(const [event,fn] of Object.entries(handlers))column.addEventListener(event,fn,{passive:false})
   const observer=new ResizeObserver(()=>{measure();draw(pos,false)})
   observer.observe(column)
   measure();draw(value,false)
   control.current={reset}
   return ()=>{
     stop();observer.disconnect()
     for(const [event,fn] of Object.entries(handlers))column.removeEventListener(event,fn)
   }
 },[range])
 useLayoutEffect(()=>{control.current.reset(value)},[field])
 return <div className="drum" ref={el} role="spinbutton" aria-label={label} aria-valuemin={0} aria-valuemax={range-1} aria-valuenow={value} aria-valuetext={pad(value)+unit} tabIndex={0}>
   {offsets.map(n=><span key={n} aria-hidden="true"/>)}
 </div>
}
