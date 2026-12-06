import {useMemo,useState} from 'react';
import {similarity,decode} from './engine';
import {Any,IDE,ENT,find,colorOf,AXES} from './data';
import {Radar,Legend,Series} from './Radar';
import {Media} from './Media';
import {visibleSecrets} from './secret';
type T={id:string;name:string;v:number[];color:string;ent?:Any};
const PAL=['var(--ink)','#DC2626','#1D4ED8'];
const REG:Any[]=[...IDE,...ENT];
export function Compare({user,arg}:{user:number[]|null;arg:string}){
  const ids=arg?arg.split(',').filter(Boolean).slice(0,3):[];const[q,setQ]=useState('');
  const ts:T[]=ids.flatMap((id,k)=>{
    if(id==='you')return user?[{id,name:'You',v:user,color:PAL[k]}]:[];
    if(id.startsWith('r:')){try{return[{id,name:'Friend',v:decode(id.slice(2)),color:PAL[k]}]}catch{return[]}}
    const e=find(id);return e?[{id,name:e.name,v:e.vector,color:PAL[k],ent:e}]:[]});
  const go=(l:string[])=>{location.hash='#/compare/'+l.join(',')};
  const res=useMemo(()=>{const ALL=[...REG,...(visibleSecrets() as Any[])];const s=q.trim().toLowerCase();if(!s)return[];return[...(user&&'you'.includes(s)?[{id:'you',name:'You'} as {id:string;name:string}]:[]),...ALL.filter(x=>x.name.toLowerCase().includes(s))].slice(0,8)},[q,user]);
  const series:Series[]=ts.map(t=>({label:t.name,v:t.v,color:t.color==='var(--ink)'?'var(--ink)':t.ent?colorOf(t.ent):t.color,dash:t.id!=='you'&&ts[0]?.id==='you'}));
  const base=ts[0];
  const calls=(a:T,b:T)=>{const d=AXES.map((x,i)=>({x,d:a.v[i]-b.v[i]})).sort((p,r)=>Math.abs(p.d)-Math.abs(r.d));return{agree:d.slice(0,3),dis:d.slice(-3).reverse()}};
  return <div>
    <p className="mono eyebrow">COMPARE LAB · 2 OR 3 TARGETS</p>
    <p className="chips">{ts.map(t=><button key={t.id} className="chip" aria-pressed onClick={()=>go(ids.filter(i=>i!==t.id))}>{t.ent&&<Media e={t.ent} size={18}/>}{t.name} ✕</button>)}
      {!user&&<span className="mono"><a href="#/test">Take the test</a> to add “You”. </span>}
      {user&&!ids.includes('you')&&<button className="chip" onClick={()=>go(['you',...ids])}>＋ You</button>}</p>
    {ids.length<3&&<div className="picker"><input placeholder="Add an ideology, figure, nation, party…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search targets"/>
      {res.map(r=><button key={r.id} className="row" onClick={()=>{setQ('');go([...ids,r.id])}}><span>{r.name}</span><span className="mono">{r.id==='you'?'you':'type' in r&&(r as Any as {type:string}).type?(r as Any as {type:string}).type:'ideology'}</span></button>)}</div>}
    <p className="mono hint">Friend links: paste a shared result as <code>r:&lt;code&gt;</code> after the last slash, where the code is what follows <code>#r=</code> in their link.</p>
    {ts.length<2?<p>Pick at least two targets.</p>:<div className="two">
      <div><Radar series={series}/><Legend series={series}/></div>
      <div>{ts.slice(1).map(t=>{const c=calls(base,t),s=similarity(base.v,{id:'',name:'',vector:t.v});
        return <div key={t.id} className="callout"><h3>{base.name} vs {t.name} <span className="mono">{s.toFixed(1)}%</span></h3>
          <p className="mono eyebrow">BIGGEST AGREEMENT</p>{c.agree.map(r=><p key={r.x.id} className="mono between"><span>{r.x.name}</span><span>Δ {Math.abs(r.d).toFixed(0)}</span></p>)}
          <p className="mono eyebrow">BIGGEST DISAGREEMENT</p>{c.dis.map(r=><p key={r.x.id} className="mono between"><span>{r.x.name} ({r.d>0?r.x.right:r.x.left} ← {base.name})</span><span>Δ {Math.abs(r.d).toFixed(0)}</span></p>)}</div>})}
        {ts.length===3&&<p className="mono">{ts[1].name} vs {ts[2].name}: {similarity(ts[1].v,{id:'',name:'',vector:ts[2].v}).toFixed(1)}%</p>}</div></div>}
  </div>;
}
