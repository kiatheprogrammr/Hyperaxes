import {useEffect,useMemo,useRef,useState} from 'react';
import {rank,similarity} from './engine';
import {GROUPS} from './groups';
import {IDE,PROJ,EDGES,P2,clamp,Ide} from './data';
import {Delta,Blurb} from './Bars';
const SEG=Object.keys(GROUPS);
export function Map2D({user}:{user:number[]|null}){
  const cv=useRef<HTMLCanvasElement>(null),box=useRef<HTMLDivElement>(null),drag=useRef<{x:number;y:number;vx:number;vy:number;m:boolean}|null>(null);
  const[view,setView]=useState({x:0,y:0,k:1});const[on,setOn]=useState(()=>new Set(SEG));
  const[sel,setSel]=useState<Ide|null>(null);const[hov,setHov]=useState<Ide|null>(null);const[sz,setSz]=useState({w:640,h:520});
  const sc=Math.min(sz.w,sz.h)/2*.9,up=useMemo(()=>user?P2(user):null,[user]);
  const scr=(p:[number,number])=>[sz.w/2+view.x+p[0]*sc*view.k,sz.h/2+view.y+p[1]*sc*view.k] as [number,number];
  useEffect(()=>{const el=box.current!;const f=()=>setSz({w:el.clientWidth,h:Math.max(380,Math.min(el.clientWidth*.85,640))});f();const ro=new ResizeObserver(f);ro.observe(el);return()=>ro.disconnect()},[]);
  useEffect(()=>{const c=cv.current!;const w=(e:WheelEvent)=>{e.preventDefault();const b=c.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top,f=Math.exp(-e.deltaY*.0015);
    setView(v=>{const k=clamp(v.k*f,.6,14),r=k/v.k;return{k,x:mx-sz.w/2-(mx-sz.w/2-v.x)*r,y:my-sz.h/2-(my-sz.h/2-v.y)*r}})};c.addEventListener('wheel',w,{passive:false});return()=>c.removeEventListener('wheel',w)},[sz]);
  useEffect(()=>{const c=cv.current!,d=devicePixelRatio||1;c.width=sz.w*d;c.height=sz.h*d;const x=c.getContext('2d')!;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,sz.w,sz.h);
    const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#0E0F12';
    const pos=IDE.map(i=>scr(PROJ[i.id]));x.lineWidth=.8;
    EDGES.forEach(([a,b])=>{if(!on.has(IDE[a].group)||!on.has(IDE[b].group))return;x.strokeStyle=GROUPS[IDE[a].group].c;x.globalAlpha=.22;x.beginPath();x.moveTo(...pos[a]);x.lineTo(...pos[b]);x.stroke()});
    x.globalAlpha=1;
    IDE.forEach((i,n)=>{if(!on.has(i.group))return;const[px,py]=pos[n],act=sel?.id===i.id||hov?.id===i.id;x.fillStyle=GROUPS[i.group].c;x.beginPath();x.arc(px,py,act?6:3.6,0,7);x.fill();
      if(i.group==='Anarchism'){x.fillStyle='#E11D48';x.beginPath();x.arc(px,py,act?6:3.6,Math.PI*.5,Math.PI*1.5);x.fill()}
      if(act){x.strokeStyle=ink;x.lineWidth=1.5;x.stroke();x.lineWidth=.8}});
    const lab=(t:string,p:[number,number])=>{x.font='12px Inter,sans-serif';const w=x.measureText(t).width;x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#F8F7F4';x.globalAlpha=.88;x.fillRect(p[0]+9,p[1]-18,w+8,18);x.globalAlpha=1;x.fillStyle=ink;x.fillText(t,p[0]+13,p[1]-5)};
    if(view.k>2.2)IDE.forEach((i,n)=>{if(on.has(i.group)&&pos[n][0]>0&&pos[n][0]<sz.w&&pos[n][1]>0&&pos[n][1]<sz.h&&view.k>3.5)lab(i.name,pos[n])});
    if(hov)lab(hov.name,scr(PROJ[hov.id]));
    if(up){const[ux,uy]=scr(up);x.fillStyle=ink;x.beginPath();x.moveTo(ux,uy-11);x.lineTo(ux+9,uy);x.lineTo(ux,uy+11);x.lineTo(ux-9,uy);x.closePath();x.fill();x.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#fff';x.lineWidth=2;x.stroke();x.lineWidth=.8;lab('You',[ux,uy])}
  });
  const hit=(mx:number,my:number)=>{let b:Ide|null=null,bd=11;IDE.forEach(i=>{if(!on.has(i.group))return;const p=scr(PROJ[i.id]),d=Math.hypot(p[0]-mx,p[1]-my);if(d<bd){bd=d;b=i}});return b};
  const pt=(e:React.PointerEvent)=>{const b=cv.current!.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  const ranked=useMemo(()=>sel&&user?similarity(user,sel):null,[sel,user]);
  const near=useMemo(()=>sel?(rank(sel.vector,IDE.filter(i=>i.id!==sel.id)) as {it:Ide;s:number}[]).slice(0,5):[],[sel]);
  const tog=(g:string)=>setOn(s=>{const n=new Set(s);n.has(g)?n.delete(g):n.add(g);return n});
  return <div>
    <p className="chips">{SEG.map(g=><button key={g} className="chip g" style={{['--g' as string]:GROUPS[g].c}} aria-pressed={on.has(g)} onClick={()=>tog(g)}><i className="dot" style={{background:GROUPS[g].c}}/>{GROUPS[g].label}</button>)}
      <button className="chip" onClick={()=>setOn(new Set(SEG))}>All</button><button className="chip" onClick={()=>setOn(new Set())}>None</button>
      <button className="chip" onClick={()=>setView(v=>({...v,k:clamp(v.k*1.5,.6,14)}))}>＋</button><button className="chip" onClick={()=>setView(v=>({...v,k:clamp(v.k/1.5,.6,14)}))}>－</button><button className="chip" onClick={()=>setView({x:0,y:0,k:1})}>Reset</button></p>
    <div className="two map">
      <div ref={box} className="canvasbox"><canvas ref={cv} style={{width:sz.w,height:sz.h,touchAction:'none',cursor:hov?'pointer':'grab'}}
        onPointerDown={e=>{cv.current!.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,m:false}}}
        onPointerMove={e=>{const d=drag.current;if(d){const dx=e.clientX-d.x,dy=e.clientY-d.y;if(d.m||Math.hypot(dx,dy)>4){d.m=true;setView(v=>({...v,x:d.vx+dx,y:d.vy+dy}))}}else{const[mx,my]=pt(e);setHov(hit(mx,my))}}}
        onPointerUp={e=>{const d=drag.current;drag.current=null;if(d&&!d.m){const[mx,my]=pt(e);setSel(hit(mx,my))}}}/></div>
      <aside className="panel">{sel?<div className="g" style={{['--g' as string]:GROUPS[sel.group].c}}>
        <p className="mono eyebrow">{GROUPS[sel.group].label.toUpperCase()} · {sel.era.toUpperCase()}</p><h3 className="gt">{sel.name}</h3>
        <Blurb summary={sel.summary} tenets={sel.keyTenets}/>{ranked!==null&&<p className="mono">Compatibility with you: {ranked.toFixed(1)}%</p>}
        <p className="mono eyebrow">NEAREST IDEOLOGIES</p>{near.map(n=><button key={n.it.id} className="row" onClick={()=>setSel(n.it)}><span>{n.it.name}</span><span className="mono">{n.s.toFixed(0)}%</span></button>)}
        <p><a className="btn" href={`#/compare/${user?'you,':''}${sel.id}`}>Open in Compare Lab</a></p>
        {user&&<Delta a={user} b={sel.vector} color={GROUPS[sel.group].c}/>}</div>
        :<p className="mono hint">Click a point to inspect it. Drag to pan, scroll or use ＋／－ to zoom. Lines join each ideology to its closest neighbours (similarity above 82%). The map is a 2D projection of the 16 axes (principal components), so distances are approximate.{!user&&<> <a href="#/test">Take the test</a> to see your pin.</>}</p>}</aside>
    </div></div>;
}
