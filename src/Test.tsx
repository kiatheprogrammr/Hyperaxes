import {useEffect,useMemo,useRef,useState} from 'react';
import {scoreAxes,confidence} from './engine';
import {QS,Mode,loadAns,saveAns} from './store';
import {Results} from './Results';
import {Spectrum} from './Bars';
import {AXES} from './data';
import {Gloss} from './Gloss';
const L=[['Strongly disagree',-1],['Disagree',-.5],['Neutral / nuanced',0],['Agree',.5],['Strongly agree',1]] as const;
const DOMS=['Governance','Economy','Culture','Geopolitics'];
const flag=(k:string,d:boolean)=>{try{const v=localStorage.getItem(k);return v===null?d:v==='1'}catch{return d}};
const setFlag=(k:string,v:boolean)=>{try{localStorage.setItem(k,v?'1':'0')}catch{}};
export function Test({mode,setMode,review}:{mode:Mode;setMode:(m:Mode)=>void;review?:boolean}){
  const qs=useMemo(()=>QS(mode),[mode]);
  const[ans,setAns]=useState(loadAns);
  const[slider,setSlider]=useState(()=>flag('hs',false));const[adv,setAdv]=useState(()=>flag('hv',true));
  const first=(a:Record<string,number>)=>{if(review)return 0;const k=qs.findIndex(q=>a[q.id]===undefined);return k<0?qs.length:k};
  const[i,setI]=useState(()=>first(ans));
  useEffect(()=>setI(first(loadAns())),[mode]);// eslint-disable-line react-hooks/exhaustive-deps
  const rec=(v:number)=>{const n={...ans,[qs[i].id]:v};setAns(n);saveAns(n)};
  const pick=(v:number)=>{if(i>=qs.length)return;rec(v);if(adv)setI(Math.min(i+1,qs.length))};
  const nav=(d:number)=>setI(x=>Math.max(0,Math.min(qs.length,x+d)));
  useEffect(()=>{const h=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.tagName==='INPUT')return;if(e.key>='1'&&e.key<='5')pick(L[+e.key-1][1]);if(e.key==='ArrowLeft')nav(-1);if(e.key==='ArrowRight')nav(1)};addEventListener('keydown',h);return()=>removeEventListener('keydown',h)});
  const sc=scoreAxes(qs,ans),cf=confidence(qs,ans),done=qs.filter(q=>ans[q.id]!==undefined).length,tx=useRef(0);
  const reset=()=>{setAns({});saveAns({});setI(0)};
  const q=qs[i],cur=q?ans[q.id]:undefined;
  const seg=DOMS.map(d=>{const g=qs.filter(x=>AXES[x.axis].domain===d);return{d,n:g.length,a:g.filter(x=>ans[x.id]!==undefined).length,on:!!q&&AXES[q.axis].domain===d}});
  return <div>
    <p className="chips">{(['short','long'] as const).map(m=><button key={m} className="chip" aria-pressed={m===mode} onClick={()=>setMode(m)}>{m==='short'?'Rapid · 48 questions':'Deep · 128 questions'}</button>)}
      <button className="chip" onClick={reset}>Restart</button></p>
    <div className="between mono"><span>Question {Math.min(i+1,qs.length)} of {qs.length}</span><span>{Math.round(done/qs.length*100)}% complete</span></div>
    <div className="segs" role="progressbar" aria-valuenow={done} aria-valuemax={qs.length}>{seg.map(s=><span key={s.d} className={'seg'+(s.on?' on':'')} style={{flexGrow:s.n}} title={s.d}><i style={{width:`${s.n?s.a/s.n*100:0}%`}}/></span>)}</div>
    {q?<div onTouchStart={e=>{tx.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-tx.current;if(Math.abs(d)>70)nav(d<0?1:-1)}}>
      <p className="tags"><span className="tag">{AXES[q.axis].domain}</span><span className="tag alt">{AXES[q.axis].name}</span></p>
      <h2 className="q"><Gloss text={q.text}/></h2>
      {slider?<div className="slide"><input type="range" min={-1} max={1} step={.5} value={cur??0} onChange={e=>rec(+e.target.value)} aria-label="Level of agreement"/>
        <div className="between mono"><span>Disagree</span><b>{cur===undefined?'Not set':L.find(x=>x[1]===cur)![0]}</b><span>Agree</span></div></div>
      :<div className="answers">{L.map(([t,v],k)=><button key={t} className={'ans'+(cur===v?' on':'')} onClick={()=>pick(v)}><b className="mono">{k+1}</b> {t}</button>)}</div>}
      <div className="ctrl"><button className="chip" onClick={()=>nav(-1)} disabled={i===0}>← Back</button>
        <span className="seg2"><button className="chip" aria-pressed={!slider} onClick={()=>{setSlider(false);setFlag('hs',false)}}>Buttons</button><button className="chip" aria-pressed={slider} onClick={()=>{setSlider(true);setFlag('hs',true)}}>Slider</button></span>
        <button className="chip" aria-pressed={adv} onClick={()=>{setAdv(!adv);setFlag('hv',!adv)}}>Advance on answer</button>
        <button className="chip" onClick={()=>nav(1)}>Skip</button><button className="btn solid" onClick={()=>nav(1)} disabled={cur===undefined}>Next →</button></div>
      <p className="mono hint">← → navigate · 1–5 answer · swipe on touch</p></div>
    :<><p><button className="chip" onClick={()=>nav(-1)}>← Review last answer</button></p><Results scores={sc} conf={cf}/></>}
    <details className="drawer"><summary className="mono">Live axis preview · confidence {(cf.reduce((a,b)=>a+b,0)/16*100).toFixed(0)}%</summary><Spectrum v={sc} conf={cf}/></details>
  </div>;
}
