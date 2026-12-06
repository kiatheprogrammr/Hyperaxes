import {AXES} from './data';
/** One row per axis: both positions on a hairline track plus the delta. a = you (ink), b = target (colour). */
export function Delta({a,b,color}:{a:number[];b:number[];color:string}){
  return <div>{AXES.map((x,k)=>{const d=a[k]-b[k];
    return <div key={x.id} className="drow"><div className="mono between"><span>{x.left} ↔ {x.right}</span><span>Δ {d>0?'+':''}{d.toFixed(0)}</span></div>
      <div className="track"><i style={{left:`${b[k]}%`,background:color}}/><i style={{left:`${a[k]}%`,background:'var(--ink)'}}/></div></div>})}</div>;
}
export function Spectrum({v,conf,color='var(--ink)'}:{v:number[];conf?:number[];color?:string}){
  return <div>{AXES.map((x,k)=><div key={x.id} className="drow"><div className="mono between"><span>{x.left} ↔ {x.right}</span><span>{v[k].toFixed(0)}%{conf?` · conf ${(conf[k]*100).toFixed(0)}%`:''}</span></div>
    <div className="track"><i style={{left:`${v[k]}%`,background:color}}/></div></div>)}</div>;
}
export function Blurb({summary,tenets}:{summary?:string;tenets?:string[]}){
  if(!summary&&!tenets?.length)return null;
  return <div>{summary&&<p>{summary}</p>}{tenets&&<><p className="mono eyebrow">KEY TENETS</p><ul className="tenets">{tenets.map(t=><li key={t}>{t}</li>)}</ul></>}</div>;
}
