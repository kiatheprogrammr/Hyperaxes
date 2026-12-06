import {useMemo,useState} from 'react';
import {AXES,Ent,Any} from './data';
import {Media} from './Media';
import {BOOKS,bookLink} from './books';
import {pole,strength,median,spread,compass,closestBy,convictions,nationsWithIso,explain} from './profile';
import {Item,band,gap} from './engine';
import paths from './worldPaths.json';
import regions from './worldRegions.json';
type R<T>={it:T;s:number};
const DOM:Record<string,string>={Governance:'#6aa8ff',Economy:'#f2c14e',Culture:'#ef7787',Geopolitics:'#5fd0b8'};
const dc=(k:number)=>DOM[AXES[k].domain];
const Ring=({v,size=64}:{v:number;size?:number})=><span className="ring" style={{width:size,height:size,background:`conic-gradient(var(--brand) ${v*3.6}deg,var(--surface-2) 0)`}}><b>{v.toFixed(0)}%</b></span>;

/** Plain-language reasons for a match: where you agree on a real stance, and where you differ most. */
export function Why({scores,it,conf}:{scores:number[];it:Item;conf?:number[]}){
  const w=useMemo(()=>explain(scores,it,conf),[scores,it,conf]);
  if(!w.agree.length&&!w.differ.length)return null;
  return <div className="why"><div><span className="mono eyebrow">Why it fits</span>{w.agree.length?<ul>{w.agree.map(x=><li key={x.axis}><b>{x.axis}</b>: you both lean {x.you}</li>)}</ul>:<p className="hint">No strong shared stance; the match comes from many small overlaps.</p>}</div>
    <div><span className="mono eyebrow">Where you differ</span>{w.differ.length?<ul>{w.differ.map(x=><li key={x.axis}><b>{x.axis}</b>: you {x.you}, it {x.them} ({x.gap} pts)</li>)}</ul>:<p className="hint">No axis differs by 20 points or more.</p>}</div></div>;
}

/** All sixteen axes: fill runs from the centre to your position, the active pole is lit. */
export function AxisPanel({scores}:{scores:number[]}){
  return <section className="card"><div className="between"><h3>Your sixteen axes</h3><a className="link" href="#/test/review">Edit answers</a></div>
    <div className="axgrid">{AXES.map((a,k)=>{const p=pole(scores,k),v=scores[k],lo=Math.min(50,v),w=Math.abs(v-50);
      return <div key={a.id} className="axrow"><div className="between"><b>{a.name}</b><span className="mono" style={{color:p.side?dc(k):'var(--text-dim)'}}>{p.side?`${strength(p.dev)} · ${p.label}`:'Balanced'}</span></div>
        <div className="axbar" role="img" aria-label={`${a.name}: ${p.side?`${p.pct}% ${p.label}`:'balanced'}`}><i className="mid"/><i className="fill" style={{left:`${lo}%`,width:`${w}%`,background:dc(k)}}/><i className="pin" style={{left:`${v}%`,borderColor:dc(k)}}/></div>
        <div className="between poles"><span className={p.side<0?'on':''}>{a.left}</span><span className={p.side>0?'on':''}>{a.right}</span></div></div>})}</div></section>;
}

/** Most unusual and most typical axis relative to the whole ideology catalogue. */
export function Distinct({scores}:{scores:number[]}){
  const{unusual:u,typical:t}=useMemo(()=>spread(scores),[scores]);
  const card=(kind:string,x:{k:number;share:number;side:number})=>{const p=pole(scores,x.k),pct=Math.round(x.share*100);
    const txt=x.side===0?`You sit near the middle here, as most of the catalogue does.`:x.share>=.5?`${pct}% of ideologies lean less toward ${p.label} than you.`:`Only ${100-pct}% of ideologies lean further toward ${p.label} than you.`;
    return <div className="stat"><span className="mono eyebrow">{kind}</span><h4>{AXES[x.k].name}</h4><p>{txt}</p>
      <div className="axbar"><i className="tick" style={{left:`${median(x.k)}%`}}/><i className="pin" style={{left:`${scores[x.k]}%`,borderColor:dc(x.k)}}/></div>
      <div className="between poles"><span>{AXES[x.k].left}</span><span>{AXES[x.k].right}</span></div></div>};
  return <section className="card"><h3>Where you stand out</h3><p className="hint">The tick marks the median ideology in the atlas.</p><div className="two2">{card('Most unusual',u)}{card('Most typical',t)}</div></section>;
}

export function CompassPanel({scores,group}:{scores:number[];group:string}){
  const c=compass(scores),S=240,px=(x:number)=>12+x/100*(S-24),py=(y:number)=>12+(100-y)/100*(S-24);
  return <section className="card"><h3>Political compass</h3><div className="compass">
    <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label="Economic and authority compass">
      <rect x="12" y="12" width={(S-24)/2} height={(S-24)/2} fill="#e5484d" opacity=".16"/><rect x={S/2} y="12" width={(S-24)/2} height={(S-24)/2} fill="#6aa8ff" opacity=".16"/>
      <rect x="12" y={S/2} width={(S-24)/2} height={(S-24)/2} fill="#5fd0b8" opacity=".16"/><rect x={S/2} y={S/2} width={(S-24)/2} height={(S-24)/2} fill="#f2c14e" opacity=".16"/>
      <path d={`M${S/2} 12V${S-12}M12 ${S/2}H${S-12}`} stroke="var(--hair)"/>
      <text x={S/2} y="9" textAnchor="middle" className="rl">AUTHORITY</text><text x={S/2} y={S-1} textAnchor="middle" className="rl">LIBERTY</text>
      <text x="2" y={S/2+3} className="rl">PLAN</text><text x={S-2} y={S/2+3} textAnchor="end" className="rl">MARKET</text>
      <circle cx={px(c.x)} cy={py(c.y)} r="7" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2"/></svg>
    <div className="reads"><div><span className="mono eyebrow">Overall</span><b>{group}</b></div><div><span className="mono eyebrow">Economy</span><b>{c.econLabel}</b></div>
      <div><span className="mono eyebrow">Authority</span><b>{c.authLabel}</b></div><div><span className="mono eyebrow">Culture</span><b>{c.socLabel}</b></div></div></div></section>;
}

export function Convictions({scores}:{scores:number[]}){
  const cv=useMemo(()=>convictions(scores),[scores]);
  if(!cv.length)return null;
  return <section className="card"><h3>Your strongest convictions</h3><div className="cvgrid">{cv.map(c=><div key={c.k} className="cv" style={{borderLeftColor:DOM[c.domain]}}>
    <span className="mono eyebrow">{c.axis}</span><b>{c.stance}</b><span className="hint">{c.level}</span></div>)}</div></section>;
}

const ties=(l:R<Ent>[],s:number)=>{const n=l.filter(x=>x.s>=s-.05).length-1;return n>0?` · tied with ${n} other${n>1?'s':''} that share the same estimated profile, so their order is not meaningful`:''};
const sub=(e:Ent)=>{const x=e as Ent&{inParliament?:boolean};return[e.type==='party'||e.type==='nation'?e.cc||(e as Ent&{iso?:string}).iso:'',e.era,x.inParliament?'in parliament':''].filter(Boolean).join(' · ')};
/** Best match, best match per dimension, and the furthest three, with optional tabs to filter the list. */
export function MatchPanel({title,scores,items,tabs}:{title:string;scores:number[];items:R<Ent>[];tabs?:[string,(e:Ent)=>boolean][]}){
  const[t,setT]=useState(0);
  const list=useMemo(()=>tabs?items.filter(x=>tabs[t][1](x.it)):items,[items,t,tabs]);
  const c=useMemo(()=>closestBy(scores,list),[scores,list]);
  return <section className="card"><h3>{title}</h3>
    {tabs&&<p className="chips">{tabs.map(([l],i)=><button key={l} className="chip" aria-pressed={i===t} onClick={()=>setT(i)}>{l}</button>)}</p>}
    {!c?<p className="hint">Nothing in this group yet.</p>:<>
      <div className="top1"><Media e={c.best.it as Any} size={72}/><div><b>{c.best.it.name}</b><p className="hint">{sub(c.best.it)}</p></div><Ring v={c.best.s}/></div>
      <p className="hint">{band(c.best.s)} · typical gap {gap(c.best.s)} points per axis{ties(list,c.best.s)}</p><Why scores={scores} it={c.best.it}/>
      <p className="mono eyebrow">Also close, by dimension</p>
      <div className="by3">{c.by.map(x=><div key={x.dim} className="by"><Media e={x.it as Any} size={36}/><span className="mono">{x.dim}</span><b>{x.it.name}</b><span className="mono">{x.s.toFixed(0)}%</span></div>)}</div>
      <p className="mono eyebrow">Furthest from you</p><p className="chips">{c.far.map(x=><span key={x.it.id} className="chip">{x.it.name}</span>)}</p></>}</section>;
}

export function Reading({er}:{er:R<Ent>[]}){
  const picks=er.filter(x=>x.it.type==='figure'&&BOOKS[x.it.id]).slice(0,3);
  if(!picks.length)return null;
  return <section className="card"><h3>Further reading</h3><p className="hint">One work by each of the figures nearest to your profile.</p>
    <div className="by3">{picks.map(({it,s},i)=>{const[title,yr]=BOOKS[it.id];return <a key={it.id} className="book" href={bookLink(title,it.name)} target="_blank" rel="noopener noreferrer">
      <span className="mono">{String(i+1).padStart(2,'0')} · {s.toFixed(0)}%</span><b>{title}</b><span className="hint">{it.name}, {yr<0?`${-yr} BCE`:yr}</span></a>})}</div></section>;
}

const REG=Object.keys(regions.vb) as (keyof typeof regions.vb)[];
const ISO=regions.r as Record<string,string>;
const PATHS=paths as Record<string,string>;
/** Offline choropleth of present-day nations, shaded by compatibility; regional tabs zoom the viewBox. */
export function WorldMap({er}:{er:R<Any>[]}){
  const[reg,setReg]=useState<string>('World');const[pick,setPick]=useState('');
  const nat=useMemo(()=>nationsWithIso(er) as R<Ent&{iso:string}>[],[er]);
  const view=useMemo(()=>nat.filter(n=>reg==='World'||ISO[n.it.iso]===reg),[nat,reg]);
  const by=useMemo(()=>Object.fromEntries(view.map(n=>[n.it.iso,n])),[view]);
  const lo=Math.min(...view.map(n=>n.s)),hi=Math.max(...view.map(n=>n.s)),bucket=(s:number)=>hi===lo?4:Math.min(4,Math.floor((s-lo)/(hi-lo)*5));
  const sel=by[pick]??null,top=view[0];
  return <section className="card"><h3>Compatibility map</h3>
    <p className="chips">{REG.map(r=><button key={r} className="chip" aria-pressed={r===reg} onClick={()=>{setReg(r);setPick('')}}>{r}</button>)}</p>
    {top?<p className="hint">{reg==='World'?'Worldwide':'In '+reg}, the present-day country closest to you is <b>{top.it.name}</b> at {top.s.toFixed(0)}%.</p>:<p className="hint">No country data for this region.</p>}
    <svg className="worldmap" viewBox={regions.vb[reg as keyof typeof regions.vb].join(' ')} role="img" aria-label="Compatibility map">
      {Object.entries(PATHS).map(([c,d])=>{const n=by[c];return <path key={c} d={d} onClick={()=>n&&setPick(c)} className={n?'land has':'land'} style={n?{fill:`color-mix(in srgb,var(--brand) ${20+bucket(n.s)*17}%,var(--surface-2))`,stroke:c===pick?'var(--accent)':undefined,strokeWidth:c===pick?2:undefined}:undefined}/>})}</svg>
    <p className="legend"><span className="mono">Less</span>{[0,1,2,3,4].map(b=><i key={b} style={{width:26,height:8,background:`color-mix(in srgb,var(--brand) ${20+b*17}%,var(--surface-2))`}}/>)}<span className="mono">More compatible</span></p>
    {sel&&<p className="note"><b>{sel.it.name}</b> · {sel.s.toFixed(0)}% compatible</p>}
    <div className="rank">{view.slice(0,5).map((n,i)=><button key={n.it.id} className={'row'+(n.it.iso===pick?' on':'')} onClick={()=>setPick(n.it.iso)}><span className="inl"><span className="mono">{String(i+1).padStart(2,'0')}</span><Media e={n.it as Any} size={24}/>{n.it.name}</span><span className="mono">{n.s.toFixed(0)}%</span></button>)}</div></section>;
}
