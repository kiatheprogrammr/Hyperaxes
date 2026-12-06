import {useEffect,useMemo,useRef,useState} from 'react';
import {GROUPS} from './groups';
import {IDE,CUBE,CUBE_AXES,clamp} from './data';
const SEG=Object.keys(GROUPS);
type V3=[number,number,number];
export function Cube3D({user}:{user:number[]|null}){
  const cv=useRef<HTMLCanvasElement>(null),box=useRef<HTMLDivElement>(null),drag=useRef<{x:number;y:number;yaw:number;pitch:number}|null>(null);
  const[rot,setRot]=useState({yaw:-.7,pitch:.45});const[zoom,setZoom]=useState(1);const[sz,setSz]=useState({w:640,h:520});
  const[all,setAll]=useState(false);const[ax,setAx]=useState(0);const[lo,setLo]=useState(0);const[hi,setHi]=useState(100);
  const[tip,setTip]=useState<{x:number;y:number;t:string}|null>(null);const hitRef=useRef<{x:number;y:number;r:number;t:string}[]>([]);
  useEffect(()=>{const el=box.current!;const f=()=>setSz({w:el.clientWidth,h:Math.max(380,Math.min(el.clientWidth*.9,640))});f();const ro=new ResizeObserver(f);ro.observe(el);return()=>ro.disconnect()},[]);
  useEffect(()=>{const c=cv.current!;const w=(e:WheelEvent)=>{e.preventDefault();setZoom(z=>clamp(z*Math.exp(-e.deltaY*.0012),.5,3))};c.addEventListener('wheel',w,{passive:false});return()=>c.removeEventListener('wheel',w)},[]);
  const pts=useMemo(()=>IDE.map(i=>({i,p:CUBE(i.vector)})).filter(({p})=>p[ax]>=lo&&p[ax]<=hi),[ax,lo,hi]);
  const clusters=useMemo(()=>SEG.map(g=>{const m=pts.filter(x=>x.i.group===g);if(!m.length)return null;
    const c=[0,1,2].map(a=>m.reduce((t,x)=>t+x.p[a],0)/m.length) as V3,sp=Math.sqrt(m.reduce((t,x)=>t+(x.p[0]-c[0])**2+(x.p[1]-c[1])**2+(x.p[2]-c[2])**2,0)/m.length);
    return{g,c,r:clamp(sp*.32,5,15),n:m.length}}).filter(Boolean) as {g:string;c:V3;r:number;n:number}[],[pts]);
  useEffect(()=>{const c=cv.current!,d=devicePixelRatio||1;c.width=sz.w*d;c.height=sz.h*d;const x=c.getContext('2d')!;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,sz.w,sz.h);
    const cs=getComputedStyle(document.documentElement),ink=cs.getPropertyValue('--ink').trim()||'#0E0F12',hair=cs.getPropertyValue('--hair').trim()||'rgba(14,15,18,.22)';
    const S=Math.min(sz.w,sz.h)*.3*zoom,cy=Math.cos(rot.yaw),sy=Math.sin(rot.yaw),cp=Math.cos(rot.pitch),sp=Math.sin(rot.pitch);
    // data 0..100 -> unit cube [-1,1]; x right, y (authority) up, z (progressive) depth
    const pr=(p:V3)=>{const a=(p[0]-50)/50,b=(p[1]-50)/50,z0=(p[2]-50)/50;const x1=a*cy+z0*sy,z1=-a*sy+z0*cy,y2=b*cp-z1*sp,z2=b*sp+z1*cp,f=1/(1-z2*.18);return{x:sz.w/2+x1*S*f,y:sz.h/2-y2*S*f,z:z2,f}};
    const L=(a:V3,b:V3,s:string,w=1,dash:number[]=[])=>{const A=pr(a),B=pr(b);x.strokeStyle=s;x.lineWidth=w;x.setLineDash(dash);x.beginPath();x.moveTo(A.x,A.y);x.lineTo(B.x,B.y);x.stroke();x.setLineDash([])};
    const V:V3[]=[];for(let i=0;i<8;i++)V.push([i&1?100:0,i&2?100:0,i&4?100:0]);
    [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>L(V[a],V[b],hair,1));
    const labs:[V3,string][]=[[[0,0,0],'Planned economy'],[[100,0,0],'Laissez-faire'],[[0,100,0],'Authoritarian'],[[0,0,100],'Progressive'],[[0,0,0],'']];
    x.font='11px "JetBrains Mono",monospace';x.fillStyle=ink;
    ([[[0,0,0],[100,0,0],'Planned',' Laissez-faire'],[[0,0,0],[0,100,0],'Libertarian','Authoritarian'],[[0,0,0],[0,0,100],'Traditionalist','Progressive']] as [V3,V3,string,string][]).forEach(([a,b,l,r],k)=>{L(a,b,ink,1.6);const ext=(t:V3,o:V3):V3=>[t[0]+(t[0]-o[0])*.12,t[1]+(t[1]-o[1])*.12,t[2]+(t[2]-o[2])*.12],A=pr(ext(a,b)),B=pr(ext(b,a));x.textAlign='center';x.fillText(l,A.x,A.y+4+(k===1?10:0));x.fillText(r,B.x,B.y-2)});void labs;
    const items:{z:number;f:()=>void}[]=[];hitRef.current=[];
    if(all)pts.forEach(({i,p})=>{const q=pr(p);items.push({z:q.z,f:()=>{x.globalAlpha=.55;x.fillStyle=GROUPS[i.group].c;x.beginPath();x.arc(q.x,q.y,2.6*q.f,0,7);x.fill();x.globalAlpha=1;hitRef.current.push({x:q.x,y:q.y,r:7,t:`${i.name} · ${GROUPS[i.group].label}`})}})});
    clusters.forEach(k=>{const q=pr(k.c),R=k.r/50*S*q.f;items.push({z:q.z,f:()=>{const gr=x.createRadialGradient(q.x-R*.3,q.y-R*.3,R*.1,q.x,q.y,R);gr.addColorStop(0,GROUPS[k.g].c);gr.addColorStop(1,GROUPS[k.g].c);x.globalAlpha=.8;x.fillStyle=GROUPS[k.g].c;x.beginPath();x.arc(q.x,q.y,R,0,7);x.fill();x.globalAlpha=1;x.strokeStyle=ink;x.lineWidth=.8;x.stroke();
      if(k.g==='Anarchism'){x.fillStyle='#E11D48';x.globalAlpha=.8;x.beginPath();x.arc(q.x,q.y,R,Math.PI*.5,Math.PI*1.5);x.fill();x.globalAlpha=1}
      x.fillStyle=ink;x.textAlign='center';x.font='11px Inter,sans-serif';x.fillText(GROUPS[k.g].label,q.x,q.y-R-5);hitRef.current.push({x:q.x,y:q.y,r:Math.max(R,8),t:`${GROUPS[k.g].label} · ${k.n} ideologies`})}})});
    items.sort((a,b)=>a.z-b.z).forEach(i=>i.f());
    if(user){const u=CUBE(user),q=pr(u);([[[0,u[1],u[2]],'Planned'],[[u[0],0,u[2]],'floor'],[[u[0],u[1],0],'back']] as [V3,string][]).forEach(([e])=>{L(u,e,ink,1,[4,3]);const E=pr(e);x.fillStyle=ink;x.beginPath();x.arc(E.x,E.y,2.5,0,7);x.fill()});
      x.shadowColor='#E11D48';x.shadowBlur=14;x.fillStyle='#E11D48';x.beginPath();x.arc(q.x,q.y,7,0,7);x.fill();x.shadowBlur=0;x.strokeStyle=ink;x.lineWidth=2;x.stroke();x.fillStyle=ink;x.font='600 12px Inter,sans-serif';x.textAlign='left';x.fillText('You',q.x+11,q.y-9);
      hitRef.current.push({x:q.x,y:q.y,r:10,t:`You · econ ${u[0].toFixed(0)} · authority ${u[1].toFixed(0)} · progressive ${u[2].toFixed(0)}`})}
  });
  const names=['Economy (X)','Authority (Y)','Progressive (Z)'];
  const pt=(e:React.PointerEvent)=>{const b=cv.current!.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  return <div>
    <p className="chips"><button className="chip" aria-pressed={all} onClick={()=>setAll(!all)}>Show every ideology</button>
      <button className="chip" onClick={()=>{setRot({yaw:-.7,pitch:.45});setZoom(1)}}>Reset view</button>
      <label className="mono">Slice <select value={ax} onChange={e=>setAx(+e.target.value)}>{names.map((n,i)=><option key={n} value={i}>{n}</option>)}</select></label>
      <label className="mono">from {lo}<input type="range" min={0} max={100} value={lo} onChange={e=>setLo(Math.min(+e.target.value,hi))}/></label>
      <label className="mono">to {hi}<input type="range" min={0} max={100} value={hi} onChange={e=>setHi(Math.max(+e.target.value,lo))}/></label></p>
    <div ref={box} className="canvasbox" style={{position:'relative'}}><canvas ref={cv} aria-label={`3D ideology cube: ${CUBE_AXES.join(', ')}`} style={{width:sz.w,height:sz.h,touchAction:'none',cursor:'grab'}}
      onPointerDown={e=>{cv.current!.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,yaw:rot.yaw,pitch:rot.pitch}}}
      onPointerMove={e=>{const d=drag.current;if(d){setTip(null);setRot({yaw:d.yaw+(e.clientX-d.x)*.008,pitch:clamp(d.pitch+(e.clientY-d.y)*.008,-1.4,1.4)})}else{const[mx,my]=pt(e);const h=hitRef.current.filter(k=>Math.hypot(k.x-mx,k.y-my)<=k.r).sort((a,b)=>Math.hypot(a.x-mx,a.y-my)-Math.hypot(b.x-mx,b.y-my))[0];setTip(h?{x:mx,y:my,t:h.t}:null)}}}
      onPointerUp={()=>{drag.current=null}} onPointerLeave={()=>setTip(null)}/>
      {tip&&<div className="tip mono" style={{left:Math.min(tip.x+12,sz.w-190),top:tip.y+12}}>{tip.t}</div>}</div>
    <p className="mono hint">Drag to orbit · scroll to zoom. X: planned economy ↔ laissez-faire. Y: libertarian ↔ authoritarian (mean of legitimacy, coercion, rule of law). Z: traditionalist ↔ progressive. Spheres are group centroids; dashed lines drop from your point to the three walls.{!user&&<> <a href="#/test">Take the test</a> to see yourself.</>}</p>
  </div>;
}
