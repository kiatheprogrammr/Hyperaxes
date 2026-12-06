import {useState,Fragment} from 'react';
/** Short plain-language definitions for terms that show up in statements. Tap a dotted term to read it. */
const G:Record<string,string>={
 secular:'Keeping religious institutions and state institutions separate.',
 sovereignty:'The authority of a country to govern itself without outside control.',
 tariff:'A tax on imported goods.',
 protectionism:'Shielding domestic industry from foreign competition, often with tariffs or quotas.',
 constitution:'The basic legal framework that limits what governments may do.',
 accelerat:'Pushing technological or social change to happen faster.',
 intervention:'Using military, economic or diplomatic force in another country.',
 welfare:'Public programmes that support people in need, such as benefits and housing aid.'};
const SRC=`\\b(${Object.keys(G).join('|')})\\w*`;
export function Gloss({text}:{text:string}){
  const[open,setOpen]=useState(-1);
  const hits=[...text.matchAll(new RegExp(SRC,'gi'))];
  const out:JSX.Element[]=[];let last=0;
  for(const m of hits){const at=m.index??0,k=m[1].toLowerCase();
    out.push(<Fragment key={'t'+at}>{text.slice(last,at)}</Fragment>);
    out.push(<button key={'b'+at} type="button" className="term" aria-expanded={open===at} onClick={()=>setOpen(open===at?-1:at)}>{m[0]}</button>);
    if(open===at)out.push(<span key={'d'+at} className="termdef" role="note">{G[k]}</span>);
    last=at+m[0].length}
  out.push(<Fragment key="end">{text.slice(last)}</Fragment>);
  return <>{out}</>;
}
