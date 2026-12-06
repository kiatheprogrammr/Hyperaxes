import {useMemo,useState} from 'react';
import {rank,similarity} from './engine';
import {GROUPS} from './groups';
import {Any,Ide,IDE,ENT,find,colorOf,groupOf,isEnt,AXES,TYPE_LABEL} from './data';
import {Media} from './Media';
import {Spectrum,Blurb} from './Bars';
import {visibleSecrets} from './secret';
const TABS:[string,string][]=[['ideologies','Ideologies'],['figures','Figures'],['nations','Nations & regimes'],['parties','Parties'],['other','Houses & bodies']];
const typeOf:Record<string,string[]>={figures:['figure'],nations:['nation'],parties:['party'],other:['house','body']};
const CCS=[...new Set(ENT.filter(e=>e.type==='party'&&e.cc).map(e=>e.cc!))].sort();
export function Browse({tab,user,pick}:{tab:string;user:number[]|null;pick?:string}){
  const t=TABS.some(x=>x[0]===tab)?tab:'ideologies';
  const[q,setQ]=useState('');const[era,setEra]=useState('All');const[grp,setGrp]=useState('All');const[cc,setCc]=useState('All');const[lim,setLim]=useState(60);const[sel,setSel]=useState<Any|null>(pick?find(pick)??null:null);
  const list=useMemo(()=>{const s=q.trim().toLowerCase();const sv=visibleSecrets() as Any[],base:Any[]=t==='ideologies'?[...IDE,...sv.filter(x=>!isEnt(x))]:[...ENT,...sv.filter(isEnt)].filter(e=>isEnt(e)&&typeOf[t].includes(e.type));
    return base.filter(x=>(era==='All'||x.era===era)&&(!s||x.name.toLowerCase().includes(s))&&(t!=='ideologies'||grp==='All'||(x as Ide).group===grp)&&(t!=='parties'||cc==='All'||(isEnt(x)&&x.cc===cc))).sort((a,b)=>a.name.localeCompare(b.name))},[t,q,era,grp,cc]);
  const near=useMemo(()=>sel?(rank(sel.vector,IDE.filter(i=>i.id!==sel.id)) as {it:Ide;s:number}[]).slice(0,5):[],[sel]);
  const ext=sel?AXES.map((a,i)=>({a,d:sel.vector[i]-50})).sort((p,r)=>Math.abs(r.d)-Math.abs(p.d)).slice(0,3):[];
  const col=sel?colorOf(sel):'var(--ink)';
  return <div>
    <p className="chips">{TABS.map(([k,l])=><a key={k} className="chip" aria-pressed={k===t} href={`#/browse/${k}`} onClick={()=>{setSel(null);setLim(60)}}>{l}</a>)}</p>
    <p className="chips"><input placeholder="Search…" value={q} onChange={e=>{setQ(e.target.value);setLim(60)}} aria-label="Search"/>
      <select value={era} onChange={e=>setEra(e.target.value)} aria-label="Era">{['All','Historical','Contemporary','Classical'].map(e=><option key={e}>{e}</option>)}</select>
      {t==='ideologies'&&<select value={grp} onChange={e=>setGrp(e.target.value)} aria-label="Group"><option>All</option>{Object.keys(GROUPS).map(g=><option key={g} value={g}>{GROUPS[g].label}</option>)}</select>}
      {t==='parties'&&<select value={cc} onChange={e=>setCc(e.target.value)} aria-label="Country"><option>All</option>{CCS.map(c=><option key={c}>{c}</option>)}</select>}
      <span className="mono">{list.length} entries</span></p>
    <div className="two map"><div>{list.slice(0,lim).map(x=><button key={x.id} className={'row'+(sel?.id===x.id?' on':'')} onClick={()=>setSel(x)}><span className="inl"><Media e={x} size={26}/>{x.name}</span><span className="mono">{isEnt(x)?(x.cc??x.era.slice(0,4)):GROUPS[(x as Ide).group].label}</span></button>)}
      {list.length>lim&&<button className="btn" onClick={()=>setLim(lim+60)}>Show more</button>}</div>
      <aside className="panel">{sel?<div className="g" style={{['--g' as string]:col}}>
        <div className="inl"><Media e={sel} size={56}/><div><p className="mono eyebrow">{(isEnt(sel)?TYPE_LABEL[sel.type]:'Ideology').toUpperCase()} · {sel.era.toUpperCase()}</p><h3 className="gt">{sel.name}</h3></div></div>
        <p className="mono">Group: {GROUPS[groupOf(sel)].label}{isEnt(sel)&&<> · modelled on <button className="link" onClick={()=>{const b=find(sel.base);if(b){location.hash='#/browse/ideologies';setSel(b)}}}>{find(sel.base)?.name??sel.base}</button></>}{isEnt(sel)&&sel.cc?` · ${sel.cc}`:''}</p>
        <Blurb summary={(sel as Ide).summary} tenets={(sel as Ide).keyTenets}/>
        {user&&<p className="mono">Compatibility with you: {similarity(user,sel).toFixed(1)}%</p>}
        <p className="mono eyebrow">DEFINING AXES</p>{ext.map(e=><p key={e.a.id} className="mono">{e.a.name}: {e.d>0?e.a.right:e.a.left} ({sel.vector[e.a.id].toFixed(0)}%)</p>)}
        <p className="mono eyebrow">CLOSEST IDEOLOGIES</p>{near.map(n=><button key={n.it.id} className="row" onClick={()=>setSel(n.it)}><span>{n.it.name}</span><span className="mono">{n.s.toFixed(0)}%</span></button>)}
        <p><a className="btn" href={`#/compare/${user?'you,':''}${sel.id}`}>Open in Compare Lab</a></p>
        <Spectrum v={sel.vector} color={col}/></div>:<p className="mono hint">Select an entry to see its 16-axis profile, nearest ideologies and how you compare. Vectors are editorial estimates.</p>}</aside></div>
  </div>;
}
