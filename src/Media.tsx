import {useEffect,useState} from 'react';
import {Any,isEnt,colorOf} from './data';
type Cr=Record<string,{file:string}>;
let P:Promise<Cr>|null=null;
const load=()=>(P??=fetch(import.meta.env.BASE_URL+'credits.json').then(r=>r.ok?r.json():{}).catch(()=>({})));
const initials=(n:string)=>n.replace(/\(.*?\)/g,'').split(/[\s\-/]+/).filter(w=>/^[A-Za-zÀ-ÿ]/.test(w)).map(w=>w[0]).join('').slice(0,2).toUpperCase();
/** Real portrait / flag / logo when the media pipeline fetched one; otherwise a typographic monogram or geometric crest. */
export function Media({e,size=40}:{e:Any;size?:number}){
  const[cr,setCr]=useState<Cr|null>(null);const[bad,setBad]=useState(false);
  useEffect(()=>{let ok=true;load().then(c=>ok&&setCr(c));return()=>{ok=false}},[]);
  const f=cr?.[e.id]?.file,col=colorOf(e),t=isEnt(e)?e.type:'ideology';
  if(f&&!bad)return <img className="media" width={size} height={size} loading="lazy" alt="" src={import.meta.env.BASE_URL+f.replace(/^\//,'')} onError={()=>setBad(true)} style={{objectFit:t==='figure'?'cover':'contain',borderRadius:t==='figure'?'50%':2}}/>;
  const ini=initials(e.name);
  if(t==='party')return <svg className="media" width={size} height={size} viewBox="0 0 40 40" aria-hidden><path d="M6 4h28v18c0 8-8 13-14 15C14 35 6 30 6 22z" style={{fill:col}}/><text x="20" y="22" textAnchor="middle" dominantBaseline="middle" style={{fill:'#fff',font:'600 12px Inter,sans-serif'}}>{ini}</text></svg>;
  if(t==='nation'||t==='house'||t==='body')return <svg className="media" width={size} height={size*.7} viewBox="0 0 40 28" aria-hidden><rect width="40" height="28" style={{fill:'none',stroke:col,strokeWidth:2}}/><rect y="9" width="40" height="10" style={{fill:col}}/><text x="20" y="14.5" textAnchor="middle" dominantBaseline="middle" style={{fill:'#fff',font:'600 8px Inter,sans-serif'}}>{ini}</text></svg>;
  return <span className="media mono" style={{width:size,height:size,borderRadius:t==='figure'?'50%':2,border:`1.5px solid ${col}`,color:col,display:'inline-grid',placeItems:'center',fontFamily:'Fraunces,serif',fontSize:size*.4,flex:'none'}}>{ini}</span>;
}
