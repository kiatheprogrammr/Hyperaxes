import {AXES,IDE,Any,Ent} from './data';
import {GROUPS} from './groups';
import {Item} from './engine';
export type Why={axis:string;you:string;them:string;gap:number};
/** Axes where you and an item agree on a real stance, and the axes where you differ most. */
export function explain(u:number[],it:Item,conf?:number[]){
  const rows=AXES.map((a,k)=>({k,a,d:u[k]-it.vector[k],ok:!conf||conf[k]>0})).filter(r=>r.ok&&Number.isFinite(r.d));
  const lab=(k:number,x:number)=>Math.abs(x-50)<=NEAR?'Balanced':x<50?AXES[k].left:AXES[k].right;
  const mk=(r:typeof rows[number]):Why=>({axis:r.a.name,you:lab(r.k,u[r.k]),them:lab(r.k,it.vector[r.k]),gap:Math.round(Math.abs(r.d))});
  const agree=rows.filter(r=>Math.abs(u[r.k]-50)>20&&Math.abs(r.d)<=12&&(u[r.k]-50)*(it.vector[r.k]-50)>0).sort((x,y)=>Math.abs(u[y.k]-50)-Math.abs(u[x.k]-50)).slice(0,3).map(mk);
  const differ=[...rows].sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).filter(r=>Math.abs(r.d)>=20).slice(0,3).map(mk);
  return{agree,differ};
}
const NEAR=8;
export type Pole={k:number;side:-1|0|1;label:string;pct:number;dev:number};
/** Where you stand on one axis: pole label, how far toward it (50..100) and distance from centre. */
export function pole(v:number[],k:number):Pole{
  const dev=Math.abs(v[k]-50),side=dev<=NEAR?0:v[k]<50?-1:1;
  const label=side<0?AXES[k].left:side>0?AXES[k].right:'Balanced';
  return{k,side,label,pct:Math.round(50+dev),dev};
}
export const strength=(dev:number)=>dev>=35?'Strong':dev>=20?'Clear':dev>NEAR?'Mild':'Balanced';
const col=(k:number)=>IDE.map(i=>i.vector[k]).sort((a,b)=>a-b);
const MED=AXES.map((_,k)=>{const c=col(k);return c[Math.floor(c.length/2)]});
export const median=(k:number)=>MED[k];
/** Share of catalogue ideologies that sit less far toward your side of the axis than you do (0..1). */
export function lessExtreme(v:number[],k:number){
  const c=col(k),dir=v[k]>=50?1:-1;
  return c.filter(x=>dir>0?x<v[k]:x>v[k]).length/c.length;
}
export type Spread={k:number;share:number;side:-1|0|1};
export function spread(v:number[]){
  const all=AXES.map((_,k)=>({k,share:lessExtreme(v,k),side:pole(v,k).side}));
  const unusual=[...all].sort((a,b)=>Math.abs(b.share-.5)-Math.abs(a.share-.5))[0];
  const typical=[...all].sort((a,b)=>Math.abs(a.share-.5)-Math.abs(b.share-.5))[0];
  return{unusual,typical};
}
const mean=(v:number[],ix:number[])=>ix.reduce((t,i)=>t+v[i],0)/ix.length;
export const DIMS:[string,number[]][]=[['Governance',[0,1,2,3]],['Economy',[4,5,6,7]],['Culture',[8,9,10,11]],['Geopolitics',[12,13,14,15]]];
export function compass(v:number[]){
  const econ=mean(v,[4,5,6]),auth=mean(v,[1,2,3]),soc=mean(v,[8,9,10]);
  const e=econ<30?'Left':econ<44?'Centre-left':econ>70?'Right':econ>56?'Centre-right':'Centrist';
  const s=soc<30?'Progressive':soc<44?'Leaning progressive':soc>70?'Traditionalist':soc>56?'Leaning traditional':'Moderate';
  const a=auth<30?'Libertarian':auth<44?'Leaning libertarian':auth>70?'Authoritarian':auth>56?'Leaning authoritarian':'Mixed';
  return{x:econ,y:auth,soc,econLabel:e,socLabel:s,authLabel:a};
}
export const overallLabel=(topGroup:string)=>GROUPS[topGroup]?.label??'Centrism';
/** Similarity using only a subset of axes. */
export function simOn(u:number[],it:Item,ix:number[]){
  let s=0,w=0;for(const i of ix){const wi=it.weights?.[i]??1;s+=wi*(u[i]-it.vector[i])**2;w+=wi}
  return Math.max(0,100-Math.sqrt(s/w));
}
/** Top match plus the best different entity on three dimensions, and the three furthest. */
export function closestBy<T extends Item>(u:number[],list:{it:T;s:number}[]){
  if(!list.length)return null;
  const best=list[0],used=new Set([best.it.id]),by:{dim:string;it:T;s:number}[]=[];
  for(const [dim,ix] of DIMS.slice(0,3)){
    const c=list.filter(x=>!used.has(x.it.id)).map(x=>({it:x.it,s:simOn(u,x.it,ix)})).sort((a,b)=>b.s-a.s)[0];
    if(c){used.add(c.it.id);by.push({dim,...c})}
  }
  return{best,by,far:list.slice(-3).reverse()};
}
export const nationsWithIso=(er:{it:Any;s:number}[])=>er.filter(x=>(x.it as Ent).type==='nation'&&(x.it as Ent&{iso?:string}).iso&&x.it.era==='Contemporary');
/** The eight axes you feel most strongly about, as named stances. */
export function convictions(v:number[]){
  return AXES.map((_,k)=>pole(v,k)).filter(p=>p.side!==0).sort((a,b)=>b.dev-a.dev).slice(0,8)
    .map(p=>({k:p.k,axis:AXES[p.k].name,stance:p.label,domain:AXES[p.k].domain,level:strength(p.dev)}));
}
