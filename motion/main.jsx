import {TimeWheel} from './TimeWheel.jsx'
import React,{useState as state,useEffect as effect,useLayoutEffect,useRef as ref,createContext,useContext} from 'react'
import {createRoot} from 'react-dom/client'
import {motion as m,AnimatePresence,MotionConfig,useReducedMotion} from 'motion/react'
import {DndContext,PointerSensor,KeyboardSensor,useSensor,useSensors,closestCenter} from '@dnd-kit/core'
import {useSortable,arrayMove,SortableContext,verticalListSortingStrategy,sortableKeyboardCoordinates} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import Flow,{NumberFlowGroup} from '@number-flow/react'
import {MoonStar,Sun,Sunrise,Settings2,CalendarDays,ChevronDown,ChartNoAxesCombined,LayoutGrid,Plus,Play,Square,Check,X,GripVertical,Moon,Target,Copy,List,ChevronRight,Info,Trash2,LoaderCircle} from 'lucide-react'
import ease from 'bezier-easing'
import {Rhythm,isNap} from './Rhythm.jsx'
import tide from '../app/src/main/res/drawable-nodpi/icon_tide.webp'
import dawn from '../app/src/main/res/drawable-nodpi/icon_dawn.webp'
import fox from '../app/src/main/res/drawable-nodpi/icon_fox.webp'
import orbit from '../app/src/main/res/drawable-nodpi/icon_orbit.webp'
import {paint,season} from './landscape.js'
import styles from './style.css'
import {RefreshCw, CircleHelp, Power} from 'lucide-react'
const T=Trace
let days=[]
const springs={type:'spring',stiffness:405,damping:33,mass:.9},curve=[.2,.78,.2,1],smooth=ease(...curve)
const dayName=i=>language<2?weekFormat.format(days[i]):shortFormat.format(days[i])
const date=i=>monthDay(days[i])
const length=n=>n==null?tr('none'):lengthText(n)||'0'+tr('min')
const ctx=createContext(false)
const Num=React.memo(function Num({v,pad=1}){
 const reduced=useContext(ctx)
 return <Flow animated={!reduced} respectMotionPreference={false} value={v} locales="en-US" format={{minimumIntegerDigits:pad}} transformTiming={{duration:590,easing:'cubic-bezier(.2,.78,.2,1)'}} />
})
function Duration({n,hero=false}){
 return <NumberFlowGroup><span className={hero?'duration hero-num':'duration'}><Num v={Math.floor(n/60)}/><span>{tr('hr')}</span><Num v={n%60} pad={2}/><span>{tr('min')}</span></span></NumberFlowGroup>
}
function Clock({t}){
 let d=new Date(t)
 return t?<NumberFlowGroup><span className="clock"><Num v={d.getHours()} pad={2}/>:<Num v={d.getMinutes()} pad={2}/></span></NumberFlowGroup>:<span>––:––</span>
}
function Sky({day,solar}){
 const box=ref(),[clock,setClock]=state(Date.now())
 const phase=solar?season(clock):day?1:4
 effect(()=>{
   let timer
   const wake=()=>{
     clearInterval(timer)
     if(!document.hidden){setClock(Date.now());timer=setInterval(()=>setClock(Date.now()),60000)}
     box.current?.classList.toggle('paused',document.hidden)
   }
   document.addEventListener('visibilitychange',wake);wake()
   return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',wake)}
 },[])
 useLayoutEffect(()=>{
   const el=box.current
   let old='',timer
   function draw(){
     let w=el.clientWidth,h=el.clientHeight
     if(!w||!h||old===w+'x'+h)return
     old=w+'x'+h
     const next=el.querySelectorAll('canvas'),i=el.dataset.front==='1'?0:1
     paint(next[i],w,h,day,phase,clock)
     const first=!el.dataset.front
     el.dataset.front=String(i)
     next[i].style.opacity=1
     next[1-i].style.opacity=0
     if(first)next[i].style.transition='none'
     requestAnimationFrame(()=>{next[i].style.transition=''})
   }
   draw()
   const ob=new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(draw,120)})
   ob.observe(el);return ()=>{ob.disconnect();clearTimeout(timer)}
 },[day,phase,Math.floor(clock/1800000)])
 return <div className={'sky band'+phase} ref={box} aria-hidden="true"><canvas/><canvas/>{phase<4?<div className="mist"/>:<><div className="haze"/><div className="stars">{Array.from({length:16},(_,j)=><i key={j} style={{left:(j*23.87%98)+'%',top:(5+(j*j*13.571+j*2.7)%37)+'%',animationDelay:-j*.66+'s'}}/>)}</div><div className="shoot"/></>}</div>
}
function usePageSwipe(selected,select,reduced){
 const start=ref(null)
 const end=e=>{
   const p=start.current
   if(!p||p.id!==e.pointerId)return
   start.current=null
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   const step=dx<0?1:-1
   const valid=e.type==='pointerup'&&Math.abs(dx)>46&&Math.abs(dx)>1.6*Math.abs(dy)&&selected+step>=0&&selected+step<=29
   const el=e.currentTarget
   el.style.transform=''
   if(!reduced)el.animate([{transform:'translateX('+(valid?step*18:Math.max(-28,Math.min(28,dx*.32)))+'px)',opacity:valid?.65:1},{transform:'translateX(0)',opacity:1}],{duration:330,easing:'cubic-bezier(.2,.78,.2,1)'})
   if(valid)select(selected+step)
 }
 return {onPointerDown:e=>{
   if(!e.isPrimary||e.target.closest('button'))return
   e.currentTarget.setPointerCapture(e.pointerId)
   start.current={x:e.clientX,y:e.clientY,id:e.pointerId}
 },onPointerMove:e=>{
   const p=start.current;if(p?.id!==e.pointerId||reduced)return
   const dx=e.clientX-p.x
   if(Math.abs(dx)>9)e.currentTarget.style.transform='translateX('+Math.max(-28,Math.min(28,dx*.32))+'px)'
 },onPointerCancel:end,onPointerUp:end}
}
function Select({items,current,choose,id}){
 const reduced=useContext(ctx)
 return <div className={'selector '+id}>{items.map(([v,s,I])=><button key={v} onClick={()=>choose(v)} aria-pressed={v===current}>
 {v===current&&<m.i layoutId={id} transition={reduced?{duration:0}:springs}/>} {I&&<I size={17}/>}<span>{s}</span></button>)}</div>
}
function Switch({on,toggle,label}){
 const reduced=useContext(ctx)
 return <button className="switch" role="switch" aria-label={label} aria-checked={on} onClick={toggle}><m.b animate={{x:on?20:0}} transition={reduced?{duration:0}:{type:'spring',stiffness:550,damping:22}}/></button>
}
const scaleX=(p,n)=>12+576*p/(n-1)
function Chart({stats,selected,select,count,setCount,large}){
 const reduced=useContext(ctx),data=stats.slice(-count),values=data.map(x=>x.total||0)
 const valid=values.filter(Boolean),avg=Math.round(valid.reduce((s,v)=>s+v,0)/(valid.length||1))
 const axis=T.axis(values)||{low:0,high:600,ticks:[0,120,240,360,480,600]}
 const {low,high,ticks}=axis
 const y=v=>v!=null?8+144*(high-v)/(high-low):152
 const pts=values.map((v,j)=>[scaleX(j,count),y(v||null)])
 const path=ref(),area=ref(),previous=ref(null),svg=ref(),[hover,setHover]=state(null)
 let idx=selected-(30-count),hit=hover??idx,marker=values[hit]?pts[hit]:null
 let hash=values.join(',')
 useLayoutEffect(()=>{
    const P=path.current,A=area.current
    const line=Array.from({length:175},(_,k)=>{
      const t=k/174*(count-1),i=Math.min(count-2,Math.floor(t)),s=t-i
      let y=pts[i][1],e=pts[i+1][1]
      function slope(j){
        const a=pts[j][1]-(pts[j-1]?.[1]??pts[j][1]),b=(pts[j+1]?.[1]??pts[j][1])-pts[j][1]
        return a*b<=0?0:2*a*b/(a+b)
      }
      return y+(e-y)*s*s*(3-2*s)+s*(1-s)*((1-s)*slope(i)-s*slope(i+1))
    })
    const start=previous.current||line.map(()=>152),t0=performance.now()
    let id
    function frame(now){
      const t=reduced?1:Math.min(1,(now-t0)/645),f=smooth(Math.max(0,t))
      const row=previous.current=line.map((n,k)=>start[k]+(n-start[k])*f)
      let d=row.map((v,j)=>(j?'L':'M')+(12+j*576/174).toFixed(2)+' '+v.toFixed(2)).join('')
      // A missing day interrupts the line and never counts as zero sleep.
      if(values.includes(0)){
        d=''
        values.forEach((v,j)=>{
          if(v)d+=(values[j-1]?'L':'M')+pts[j][0]+' '+row[Math.round(174*j/(count-1))]
        })
        A.setAttribute('d','')
      }else A.setAttribute('d',d+' L588 153H12Z')
      P.setAttribute('d',d)
      if(t<1)id=requestAnimationFrame(frame)
    }
    frame(t0);return ()=>cancelAnimationFrame(id)
 },[hash,reduced])
 function near(e){let b=svg.current.getBoundingClientRect();return Math.min(count-1,Math.max(0,Math.round(((e.clientX-b.left)*600/b.width-12)/576*(count-1))))}
 return <section className={'panel chart '+(large?'large':'')}>
   <div className="heading"><h2>{tr('trendTitle')}</h2><Select items={[[7,tr('days',7)],[30,tr('days',30)]]} current={count} choose={v=>{setHover(null);setCount(v)}} id="period"/></div>
   <div className="avg">{tr("average")} {valid.length?<Duration n={avg}/>:<span>{tr('none')}</span>}</div>
   <div className="plot">
     {ticks.map((tick,i)=><div key={tick} className="grid" style={{top:(y(tick)/1.6)+'%'}}><span>{+(tick/60).toFixed(2)+'h'}</span></div>)}
     <div ref={svg} className="curve" key="surface" onPointerMove={e=>{if(e.pointerType==='mouse'||e.buttons)setHover(near(e))}} onPointerDown={e=>setHover(near(e))} onPointerLeave={()=>setHover(null)} onPointerCancel={()=>setHover(null)} onPointerUp={e=>{select(30-count+near(e));setHover(null)}}>
      <svg preserveAspectRatio="none" viewBox="0 0 600 160" aria-hidden="true">
       <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--mint)" stopOpacity=".40"/><stop offset="1" stopColor="var(--mint)" stopOpacity="0"/></linearGradient></defs>
       <path ref={area} fill="url(#fill)"/><path ref={path} className="line" fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2.8" stroke="var(--mint)" strokeLinecap="round"/>
      </svg>
      {marker&&<div className="marker" style={{left:marker[0]/6+'%',top:marker[1]/1.6+'%'}}/>}
      {pts.map(([x,y],j)=><button key={30-count+j} tabIndex={0} aria-label={date(30-count+j)+' '+length(values[j]||null)} aria-pressed={idx===j} onClick={e=>{if(e.detail===0)select(30-count+j)}} className={'point '+(count===30?'tight ':'')+(values[j]?(hit===j?'chosen':''):'absent')} style={{left:x/6+'%',top:y/1.6+'%'}} onFocus={e=>{if(e.target.matches(':focus-visible'))setHover(j)}} onBlur={()=>setHover(null)}><i/></button>)}
      {hover!=null&&marker&&<div className="tip" style={{left:Math.max(19,Math.min(81,marker[0]/6))+'%',top:marker[1]/1.6+'%'}}>{date(30-count+hit)} · {length(values[hit])}</div>}
     </div>
     <div className="labels" key={count}>{pts.map(([x],i)=>count===7||[0,6,12,18,24,29].includes(i)?<button key={i} className={i===idx?'mint':''} style={{left:x/6+'%'}} onClick={()=>select(30-count+i)}>{count===7?(i===6?tr('today'):dayName(23+i)):(new Date(days[30-count+i]).getMonth()+1)+'/'+new Date(days[30-count+i]).getDate()}</button>:null)}</div>
   </div>
   {large&&<div className="stats">{[[tr('longest'),Math.max(0,...values)],[tr('shortest'),valid.length?Math.min(...valid):0],[tr('picked'),stats[selected].total||0]].map(([s,n])=><div key={s}>{s}<b>{length(n||null)}</b></div>)}</div>}
 </section>
}
function Row({item,edit}){
 const {attributes,listeners,setNodeRef,setActivatorNodeRef,transform,transition,isDragging}=useSortable({id:item.id})
 const nap=isNap(item)
 const pending=item.kind==='ask', idle=item.kind==='standby'
 const Icon=pending?CircleHelp:idle?Power:nap?Sun:MoonStar
 const title=pending?tr('pending'):idle?tr('idle'):nap?tr('nap'):tr('sleep')
 return <div ref={setNodeRef} style={{transform:CSS.Translate.toString(transform),transition,zIndex:isDragging?5:1}} className={'record '+(isDragging?'held':'')}>
 <button className="item" onClick={()=>edit(item)}><span className={'badge '+(pending||nap?'gold':'violet')}><Icon size={22}/></span><span className="meta"><b>{title}</b><small>{T.hhmm(item.a)} – {T.hhmm(item.b)}</small></span><strong>{length(Math.round((item.b-item.a)/T.M))}</strong></button>
 <button ref={setActivatorNodeRef} className="grip" {...attributes} {...listeners} aria-label={tr('drag')+' '+T.hhmm(item.a)}><GripVertical size={19}/></button></div>
}
function Sessions({list,open,reorder,selected}){
 const sensors=useSensors(useSensor(PointerSensor,{activationConstraint:{distance:5}}),useSensor(KeyboardSensor,{coordinateGetter:sortableKeyboardCoordinates}))
 return <section className="panel sessions"><div className="heading"><h2>{tr('sessions')}</h2><button className="add mint" onClick={()=>open('add')}><Plus size={17}/>{tr('add')}</button></div>
 <div className="minor">{date(selected)} · {list.length}</div>
 <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({active,over})=>{if(over&&active.id!==over.id)reorder(active.id,over.id)}}>
 <SortableContext items={list} strategy={verticalListSortingStrategy}>
 <div className="rows">{list.map(r=><Row key={r.id} item={r} edit={open}/>)}{!list.length&&<button className="empty" onClick={()=>open('add')}>{tr('none')} · {tr('add')}</button>}</div>
 </SortableContext></DndContext>
 </section>
}
function CopyButton({text}){
 const [v,set]=state(0)
 async function copy(){
  set(1)
  try{await navigator.clipboard.writeText(text);set(2)}catch{set(3)}
  setTimeout(()=>set(0),2000)
 }
 const Icon=[Copy,LoaderCircle,Check,Info][v]
 return <><button onClick={copy} className="copy"><Icon size={17}/>{[tr('copy'),'…',tr('copied'),tr('holdCopy')][v]}</button>{v===3&&<p style={{userSelect:'text'}}>{text}</p>}</>
}

function Dashboard({data,act}){
 const {now,focus,rows,period,tab,day,goal,quiet,notice,night,review,demo}=data
 const reduced=useReducedMotion()||quiet
 days=Array.from({length:30},(_,i)=>T.local(now,i-29,'12:00'))
 const stats=days.map(t=>T.summary(rows,t))
 let selected=days.findIndex(t=>T.date(t)===T.date(focus))
 if(selected<0)selected=29
 const s=stats[selected],n=s.total,main=s.main,pct=n?Math.round(n*100/goal):0
 const count=selected<23?30:period
 const select=i=>act('focus:'+days[i])
 const jump=i=>act('tab:'+['day','trend','records'][i])
 const open=item=>act(item==='add'?'add':'record:'+item.index)
 const [order,setOrder]=state({})
 const key=T.date(days[selected]),ids=order[key]||[]
 const list=s.all.map(r=>({...r,id:r.a+'-'+r.b,index:rows.indexOf(r)})).sort((a,b)=>{
   const index=r=>ids.includes(r.id)?ids.indexOf(r.id):ids.length
   return index(a)-index(b)||a.a-b.a
 })
 function reorder(a,b){const v=list.map(r=>r.id);setOrder({...order,[key]:arrayMove(v,v.indexOf(a),v.indexOf(b))})}
 const [ready,Z]=state(false)
 effect(()=>{const id=setTimeout(()=>Z(true),150);return()=>clearTimeout(id)},[])
 const body=ref()
 const swipe=usePageSwipe(selected,select,reduced)
 const nav=<Select key={language} items={[[0,tr('overview'),LayoutGrid],[1,tr('trends'),ChartNoAxesCombined],[2,tr('records'),List]]} current={tab} choose={jump} id="nav"/>
 const chart=<Chart stats={stats} selected={selected} select={select} count={count} setCount={v=>act('period:'+v)} large={tab===1}/>
 const SunIcon=day?Moon:Sun
 return <ctx.Provider value={reduced}><MotionConfig reducedMotion={reduced?'always':'never'} transition={reduced?{duration:0}:springs}>
 <div className={'app '+(day?'day ':'')+(reduced?'quiet ':'')}>
 <Sky day={day} solar={data.solar}/>
 <main ref={body} className={(language>1?'intl ':'')+(data.solar?'sunclock':'')}>
 <header>
 <div className="brand"><MoonStar size={31} strokeWidth={2.15}/><b>{Array.from(tr('brand')).map((ch,i)=><m.span key={i} initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{delay:reduced?0:Math.min(.1,.29/tr("brand").length)*i,duration:reduced?0:.45,ease:curve}}>{ch}</m.span>)}</b>{language<2&&<span>SleepEtch</span>}</div>
 {nav}
 <div className="actions">
 {demo&&!data.native?<span className="play glass" style={{display:'grid',placeItems:'center'}}>{tr('demo')}</span>:demo?<button className="play glass" onClick={()=>act('leave')} aria-label={tr('return')}><X size={16}/>{tr('demo')}</button>:<button onClick={()=>act('sync')} aria-label={tr("refresh")} className="round glass"><RefreshCw key={data.revision} className={data.scanning?"scanning":data.revision?"refreshed":""} size={18}/></button>}
 <button className="round glass" onClick={()=>act('toggle')} aria-label={(language===0?'切换':'')+(day?tr('night'):tr('day'))}><m.span key={day?'d':'n'} initial={{scale:.7,rotate:-55}} animate={{scale:1,rotate:0}}><SunIcon size={20}/></m.span></button>
 <button className="round glass" onClick={()=>act('tab:settings')} aria-label={tr("settings")}><Settings2 size={19}/></button>
 </div></header>
 <section className="hero" {...swipe}>
 <button className="date" onClick={()=>act('date')}><CalendarDays size={17}/><span>{date(selected)}</span><em>·</em>{dayName(selected)}<ChevronDown size={15}/></button>
 <div className="headline">{n!=null?<Duration hero n={ready||reduced?n:0}/>:<span className="missing">{tr('none')}</span>}</div>
 <button className="goal" onClick={()=>act('goal')}>
 <span className="target"><Target size={16}/>{tr("goal")} {length(goal)}</span><span className="mint">{n==null?"—":<><Num v={ready||reduced?pct:0}/>%</>}</span>
 <span className="rail"><m.i initial={{scaleX:reduced?1:0}} animate={{scaleX:Math.min(n/goal,1)}} transition={{duration:reduced?0:.8,ease:curve}}/></span>
 </button>
 <div className="metrics glass">{[[Moon,tr('start'),main?.a,'violet'],[Sunrise,tr('wake'),main?.b,'gold']].map(([I,label,t,c])=><div key={label}><I className={c} size={24}/><div><small>{label}</small><Clock t={t}/></div></div>)}</div>
 </section>
 <div className="notices">
 {notice&&<button onClick={()=>act(notice.action)}>{notice.label}</button>}
 {review&&<button onClick={()=>act(review.action)}>{review.label}</button>}
 {night&&<button onClick={()=>act('night')}>{night}</button>}
 </div>
 <div className={'panels '+(tab?'wide':'')}>
 {tab!==2&&<m.div className="chart-wrap">{chart}{tab===1&&<Rhythm stats={stats} days={days} count={count} select={select} selected={selected} open={r=>open({...r,index:rows.indexOf(r)})} reduced={reduced}/>}</m.div>}
 <AnimatePresence initial={false} mode="popLayout">
 {tab===0&&<m.div key="sessions" className="session-wrap" initial={{opacity:0,x:15}} animate={{opacity:1,x:0}} exit={{opacity:0,x:15}} transition={{duration:.25}}><Sessions list={list} open={open} reorder={reorder} selected={selected}/></m.div>}
 {tab===2&&<m.section key="records" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}} className="panel history"><div className="heading"><h2>{tr('days',30)}</h2><CopyButton text={date(selected)+' '+tr('total')+' '+length(n)+(main?' · '+tr('main')+' '+T.hhmm(main.a)+' – '+T.hhmm(main.b):'')}/></div>{stats.map(({total,main,all},i)=><button key={i} className={i===selected?'current':''} onClick={()=>{act('openDate:'+days[i])}}><span>{date(i)} · {dayName(i)}</span><span>{main?T.hhmm(main.a)+' – '+T.hhmm(main.b):tr('none')}</span><b>{length(total)}</b><ChevronRight size={16}/></button>).reverse()}</m.section>}
 </AnimatePresence></div>

 <div className="more">
 {tab===1&&<button onClick={()=>act('year')}><MoonStar size={18}/>{tr('yearly')}<ChevronRight size={16}/></button>}
 {!demo&&<button onClick={()=>act('status')}><CircleHelp size={18}/>{tr('status')}<ChevronRight size={16}/></button>}
 </div>
 <footer>{demo?tr('samples'):tr('local')}</footer>
 </main></div></MotionConfig></ctx.Provider>
}

// Mount in a shadow tree. Keep Android's existing data bridge and sheet actions authoritative.
function Wheels({fields,values,units,change,overnight,day,quiet}){
 const [pair,setPair]=state(values)
 const [active,activate]=state(0)
 const reduced=useReducedMotion()||quiet
 const current=ref(values)
 function turn(part,value){
   const next=current.current.slice()
   const time=next[active].split(':')
   time[part]=String(value).padStart(2,'0')
   next[active]=time.join(':')
   current.current=next
   change(next)
   setPair(next)
 }
 return <div className={'app time-editor '+(day?'day ':'')+(reduced?'quiet':'')}>
  <div className="time-fields">
   {pair.map((v,i)=>{
     const Icon=i?Sunrise:MoonStar
     return <button key={i} type="button" aria-pressed={i===active} onClick={()=>activate(i)}>
       {i===active&&<m.i className="field-glow" layoutId="time-active" transition={reduced?{duration:0}:springs}/>}
       <span><Icon size={16} className={i?'gold':'violet'}/>{fields[i]}{!i&&pair[0]>pair[1]&&overnight&&<em>{overnight}</em>}</span><b>{v}</b>
     </button>
   })}
  </div>
  <div className="drums" role="group" aria-label={fields[active]}>
    <div className="band" aria-hidden="true"><i>:</i></div>
    {pair[active].split(':').map((v,i)=><TimeWheel key={i} range={i?60:24} field={active} value={+v}
      unit={units[i]} label={fields[active]+' '+units[i]} update={value=>turn(i,value)} reduced={reduced} curve={curve} spring={springs}/>)}
  </div>
 </div>
}
function Goals({day,goal,quiet,save}){
 const [n,set]=state(goal),[less,reduce]=state(quiet)
 return <ctx.Provider value={less}><div className={'app options '+(day?'day ':'')+(less?'quiet':'')}>
 <Select items={[360,420,480,540].map(n=>[n,length(n)])} current={n} choose={v=>{set(v);save(v,less)}} id="hours"/>
 <div className="option">{tr("quiet")}<Switch on={less} toggle={()=>{reduce(!less);save(n,!less)}} label={tr("quiet")}/></div>
 </div></ctx.Provider>
}
const roots=new Map()
function mount(host,element){
 let root=roots.get(host)
 if(!root){
   const shadow=host.attachShadow({mode:'open'})
   const css=document.createElement('style'),box=document.createElement('div')
   css.textContent=styles
   shadow.append(css,box)
   root=createRoot(box);roots.set(host,root)
 }
 root.render(element)
}
window.SleepMotion={
 icons:[null,tide,dawn,fox,orbit],paint,season,isNap,
 home:(host,data,act)=>mount(host,<Dashboard data={data} act={act}/>),
 wheels:(host,props)=>mount(host,<Wheels {...props}/>),
 goals:(host,props)=>mount(host,<Goals {...props}/>),
 clear(container){
   for(const [el,root] of roots)if(container.contains(el)){
     roots.delete(el)
     queueMicrotask(()=>root.unmount())
   }
 }
}
