import {useMemo,useState} from 'react';
import {rank,encode,similarity} from './engine';
import {GROUPS} from './groups';
import {Any,Ent,Ide,IDE,ENT,colorOf,groupOf,TYPE_LABEL} from './data';
import {Media} from './Media';
import {Radar,Legend} from './Radar';
import {Delta,Blurb} from './Bars';
import {Why} from './Insights';
import {band,gap} from './engine';
import {alignedSecrets,Secret} from './secret';
import {renderCard,downloadCard,copyCard} from './exportCard';
import {AxisPanel,Distinct,CompassPanel,Convictions,MatchPanel,Reading,WorldMap} from './Insights';
type R<T>={it:T;s:number};
const KINDS=['figure','nation','party','house','body'];
const PARTY_TABS:[string,(e:Ent)=>boolean][]=[['Active',e=>e.era==='Contemporary'],['Historical',e=>e.era==='Historical']];
const BODY_TABS:[string,(e:Ent)=>boolean][]=[['Houses',e=>e.type==='house'],['Bodies',e=>e.type==='body']];
export function Results({scores,shared,conf}:{scores:number[];shared?:boolean;conf?:number[]}){
  const r=useMemo(()=>rank(scores,IDE,conf) as R<Ide>[],[scores,conf]);
  const er=useMemo(()=>rank(scores,ENT,conf) as R<Ent>[],[scores,conf]);
  const[sel,setSel]=useState<Any|null>(null);const[era,setEra]=useState('All');const[more,setMore]=useState(false);const[msg,setMsg]=useState('');
  const bestFig=er.find(x=>x.it.type==='figure')?.s??0;
  const sec=useMemo(()=>alignedSecrets(scores,r[0].s,bestFig,!shared),[scores,shared]);// eslint-disable-line react-hooks/exhaustive-deps
  const top=r[0],anti=r[r.length-1],t:Any=sel??top.it,g=GROUPS[top.it.group],tc=colorOf(t);
  const url=location.origin+location.pathname+'#r='+encode(scores);
  const flash=(m:string)=>{setMsg(m);setTimeout(()=>setMsg(''),2200)};
  const groupsOf=()=>Object.fromEntries(KINDS.map(k=>[k,er.filter(x=>x.it.type===k).slice(0,3)]));
  const mk=(name:string,group:string,pct:number)=>renderCard({scores,name,group,pct,url,anti:{name:anti.it.name,s:anti.s},ideologies:r.slice(0,3),groups:groupsOf()});
  const card=()=>mk(top.it.name,top.it.group,top.s);
  const[prev,setPrev]=useState('');
  const series=[{label:'You',v:scores,color:'var(--ink)'},{label:t.name,v:t.vector,color:tc,dash:true}];
  return <section className="result g" style={{['--g' as string]:g.c}}>
    {shared&&<p className="note">Viewing a shared score vector. <a href="#/test">Take the test yourself →</a></p>}
    <p className="mono eyebrow">PRIMARY MATCH · {g.label.toUpperCase()}</p>
    <h2 className="big">{top.it.name} <span className="mono">{top.s.toFixed(1)}%</span></h2>
    <p className="mono">IDEOLOGICAL ANTIPODE · <button className="link" onClick={()=>setSel(anti.it)}>{anti.it.name}</button> {anti.s.toFixed(1)}%</p>
    {sec.length>0&&<div className="secret g" style={{['--g' as string]:GROUPS.ThirdPosition.c}}><p className="mono eyebrow">SECRET UNLOCKED</p>
      {sec.map(s=><div key={s.id}><h3 className="gt"><button className="link" onClick={()=>setSel(s)}>{s.name}</button> <span className="mono">{similarity(scores,s).toFixed(1)}%</span></h3><Blurb summary={s.summary} tenets={s.keyTenets}/></div>)}
      <button className="btn" onClick={async()=>{const s=sec.find(x=>!('type' in x))??sec[0];await downloadCard(await mk(s.name,'ThirdPosition',similarity(scores,s)),'secret')}}>Download secret dossier</button></div>}
    <p className="hint" title="Compatibility is 100 minus the typical per-axis gap, in points. It is a distance measure, not a probability.">{band(top.s)} match · typical gap {gap(top.s)} points per axis</p>
    <Why scores={scores} it={top.it} conf={conf}/>
    <Blurb summary={top.it.summary} tenets={top.it.keyTenets}/>
    <AxisPanel scores={scores}/><Distinct scores={scores}/><CompassPanel scores={scores} group={g.label}/><Convictions scores={scores}/>
    <MatchPanel title="Figures closest to you" scores={scores} items={er.filter(x=>x.it.type==='figure')}/>
    <MatchPanel title="Parties closest to you" scores={scores} items={er.filter(x=>x.it.type==='party')} tabs={PARTY_TABS}/>
    <MatchPanel title="Houses and bodies" scores={scores} items={er.filter(x=>x.it.type==='house'||x.it.type==='body')} tabs={BODY_TABS}/>
    <WorldMap er={er}/><Reading er={er}/>
    <h3>Closest to you</h3>
    <div className="pick">{KINDS.map(k=>{const m=er.find(x=>x.it.type===k);return m&&<button key={k} className={'tile2'+(t.id===m.it.id?' on':'')} onClick={()=>setSel(m.it)}><span className="k">{TYPE_LABEL[k]}</span><Media e={m.it} size={64}/><b>{m.it.name}</b><span className="mono">{m.s.toFixed(0)}%</span></button>})}</div>
    <div className="two">
      <div>
        <h3>Closest five ideologies</h3>
        {r.slice(0,5).map(x=><button key={x.it.id} className={'row'+(t.id===x.it.id?' on':'')} style={{borderColor:GROUPS[x.it.group].c}} onClick={()=>setSel(x.it)}><span>{x.it.name}</span><span className="mono">{x.s.toFixed(1)}%</span></button>)}
        <h3>Closest figures, nations, parties</h3>
        <p className="chips">{['All','Historical','Contemporary'].map(e=><button key={e} className="chip" aria-pressed={e===era} onClick={()=>setEra(e)}>{e}</button>)}
          <button className="chip" aria-pressed={more} onClick={()=>setMore(!more)}>{more?'Top 10':'Top 3'}</button></p>
        {KINDS.map(k=><div key={k}><p className="mono eyebrow">{TYPE_LABEL[k].toUpperCase()}S</p>
          {er.filter(x=>x.it.type===k&&(era==='All'||x.it.era===era)).slice(0,more?10:3).map(x=><button key={x.it.id} className={'row'+(t.id===x.it.id?' on':'')} onClick={()=>setSel(x.it)}><span className="inl"><Media e={x.it} size={32}/>{x.it.name}</span><span className="mono">{x.s.toFixed(0)}%</span></button>)}</div>)}
      </div>
      <div>
        <h3>You vs {t.name}</h3>
        {sel&&(sel as Secret).summary&&<Blurb summary={(sel as Secret).summary} tenets={(sel as Secret).keyTenets}/>}
        <Radar series={series}/><Legend series={series}/>
        <p><a className="btn" href={`#/compare/you,${t.id}`}>Open in Compare Lab</a></p>
        <Delta a={scores} b={t.vector} color={tc}/>
      </div>
    </div>
    <h3 className="noprint">Dossier card</h3>
    <p className="chips noprint"><button className="btn" onClick={async()=>{await downloadCard(await card(),groupOf(top.it).toLowerCase());flash('Downloaded')}}>Download PNG</button>
      <button className="btn" onClick={async()=>{try{await copyCard(await card());flash('Image copied')}catch{flash('Clipboard blocked: use Download')}}}>Copy image</button>
      <button className="btn" onClick={()=>{navigator.clipboard?.writeText(url);flash('Link copied')}}>Copy share link</button>
      <button className="btn" onClick={async()=>{try{if(navigator.share)await navigator.share({title:'My HyperAxes profile',url});else{await navigator.clipboard.writeText(url);flash('Link copied')}}catch{}}}>Share</button>
      <button className="btn" onClick={()=>window.print()}>Save as PDF</button>
      <button className="btn" onClick={async()=>{if(prev){setPrev('');return}try{setPrev((await card()).toDataURL('image/png'))}catch{flash('Preview failed')}}}>{prev?'Hide preview':'Preview'}</button><span className="mono">{msg}</span></p>
    {prev&&<img className="cardimg" src={prev} alt="Dossier card preview"/>}
  </section>;
}
