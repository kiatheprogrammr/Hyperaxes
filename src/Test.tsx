import {useEffect,useMemo,useRef,useState} from 'react';
import {scoreAxes,confidence} from './engine';
import {QS,Mode,loadAns,saveAns} from './store';
import {Results} from './Results';
import {Spectrum} from './Bars';
const L=[['Strongly disagree',-1],['Disagree',-.5],['Neutral / nuanced',0],['Agree',.5],['Strongly agree',1]] as const;
export function Test({mode,setMode}:{mode:Mode;setMode:(m:Mode)=>void}){
  const qs=useMemo(()=>QS(mode),[mode]);
  const[ans,setAns]=useState(loadAns);
  const first=(a:Record<string,number>)=>{const k=qs.findIndex(q=>a[q.id]===undefined);return k<0?qs.length:k};
  const[i,setI]=useState(()=>first(ans));
  useEffect(()=>setI(first(loadAns())),[mode]);// eslint-disable-line react-hooks/exhaustive-deps
  const pick=(v:number)=>{if(i>=qs.length)return;const n={...ans,[qs[i].id]:v};setAns(n);saveAns(n);setI(Math.min(i+1,qs.length))};
  const nav=(d:number)=>setI(x=>Math.max(0,Math.min(qs.length,x+d)));
  useEffect(()=>{const h=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.tagName==='INPUT')return;if(e.key>='1'&&e.key<='5')pick(L[+e.key-1][1]);if(e.key==='ArrowLeft')nav(-1);if(e.key==='ArrowRight')nav(1)};addEventListener('keydown',h);return()=>removeEventListener('keydown',h)});
  const sc=scoreAxes(qs,ans),cf=confidence(qs,ans),done=qs.filter(q=>ans[q.id]!==undefined).length,tx=useRef(0);
  const reset=()=>{setAns({});saveAns({});setI(0)};
  return <div>
    <p className="chips">{(['short','long'] as const).map(m=><button key={m} className="chip" aria-pressed={m===mode} onClick={()=>setMode(m)}>{m==='short'?'Rapid · 48 questions':'Deep · 128 questions'}</button>)}
      <button className="chip" onClick={reset}>Restart</button></p>
    <div className="progress"><i style={{width:`${done/qs.length*100}%`}}/></div>
    {i<qs.length?<div onTouchStart={e=>{tx.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-tx.current;if(Math.abs(d)>70)nav(d<0?1:-1)}}>
      <p className="mono">{i+1} / {qs.length} · answered {done}</p>
      <h2 className="q">{qs[i].text}</h2>
      <div className="answers">{L.map(([t,v],k)=><button key={t} className={'ans'+(ans[qs[i].id]===v?' on':'')} onClick={()=>pick(v)}><b className="mono">{k+1}</b> {t}</button>)}</div>
      <p className="mono hint">← → navigate · 1–5 answer · swipe on touch</p></div>
    :<><p><button className="chip" onClick={()=>nav(-1)}>← Review last answer</button></p><Results scores={sc}/></>}
    <details className="drawer"><summary className="mono">Live axis preview · confidence {(cf.reduce((a,b)=>a+b,0)/16*100).toFixed(0)}%</summary><Spectrum v={sc} conf={cf}/></details>
  </div>;
}
