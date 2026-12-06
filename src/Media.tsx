import {useEffect,useState} from 'react';
import {Any,colorOf} from './data';
import {Cr,credits,srcOf,initials,kind,code} from './mediaCache';
/** Real portrait / flag / logo when the media pipeline fetched one; otherwise a consistent typographic tile per entity type. */
export function Media({e,size=40}:{e:Any;size?:number}){
  const[cr,setCr]=useState<Cr|null>(null);const[bad,setBad]=useState(false);
  useEffect(()=>{let ok=true;credits().then(c=>ok&&setCr(c));return()=>{ok=false}},[]);
  const f=cr?.[e.id]?.file,col=colorOf(e),t=kind(e);
  const w=t==='nation'?Math.round(size*1.4):size;
  if(f&&!bad)return <img className="media" width={w} height={t==='nation'?size:size} loading="lazy" decoding="async" alt="" src={srcOf(f)} onError={()=>setBad(true)} style={{objectFit:t==='figure'?'cover':'contain',borderRadius:t==='figure'?'50%':t==='nation'?3:4,background:t==='party'?'rgba(244,241,232,.92)':undefined,padding:t==='party'?Math.round(size*.08):0,boxSizing:'border-box'}}/>;
  const ini=initials(e.name),tx={fill:col,font:'600 13px "IBM Plex Sans",sans-serif'},line={fill:'none',stroke:col,strokeWidth:1.6};
  const wrap=(vw:number,vh:number,k:React.ReactNode,ww=size,hh=size)=><svg className="media" width={ww} height={hh} viewBox={`0 0 ${vw} ${vh}`} aria-hidden>{k}</svg>;
  if(t==='figure')return wrap(40,40,<><circle cx="20" cy="20" r="19" style={{fill:col,fillOpacity:.14,stroke:col,strokeWidth:1.4}}/><circle cx="20" cy="15" r="5.2" style={{fill:col,fillOpacity:.5}}/><path d="M9.5 33c1.6-6 5.6-8.4 10.5-8.4s8.9 2.4 10.5 8.4a19 19 0 0 1-21 0z" style={{fill:col,fillOpacity:.5}}/></>);
  if(t==='party')return wrap(40,40,<><rect x="1.5" y="1.5" width="37" height="37" rx="9" style={{fill:col,fillOpacity:.14,stroke:col,strokeWidth:1.4}}/><text x="20" y="21" textAnchor="middle" dominantBaseline="middle" style={tx}>{ini}</text></>);
  if(t==='nation')return wrap(56,40,<><rect x="1.5" y="1.5" width="53" height="37" rx="4" style={{fill:col,fillOpacity:.12,stroke:col,strokeWidth:1.4}}/><path d="M1.5 20h53M28 1.5v37" style={{...line,strokeOpacity:.35}}/><text x="28" y="20.5" textAnchor="middle" dominantBaseline="middle" style={{...tx,fontSize:12,letterSpacing:1}}>{code(e).slice(0,3)}</text></>,w,size);
  if(t==='body')return wrap(40,40,<><path d="M4 15 20 5l16 10z M7 33h26 M4 36h32" style={line}/><path d="M10 18v13M17 18v13M23 18v13M30 18v13" style={{...line,strokeWidth:2.4}}/></>);
  if(t==='house')return wrap(40,40,<><path d="M6 12h28v14c0 7-8 11-14 13C14 37 6 33 6 26z" style={{fill:col,fillOpacity:.14,stroke:col,strokeWidth:1.5}}/><path d="M12 10l3-5 5 4 5-4 3 5z" style={{fill:col,fillOpacity:.7}}/><text x="20" y="25" textAnchor="middle" dominantBaseline="middle" style={{...tx,fontSize:11}}>{ini}</text></>);
  return <span className="media mono" style={{width:size,height:size,borderRadius:6,border:`1.5px solid ${col}`,color:col,display:'inline-grid',placeItems:'center',fontSize:size*.36,flex:'none'}}>{ini}</span>;
}
