import {Item,similarity} from './engine';
import {GROUPS} from './groups';
import ide from '../data/ideologies.json';
import ent from '../data/entities.json';
import axes from '../data/axes.json';
export type Ide=Item&{group:string;era:string;summary?:string;keyTenets?:string[]};
export type Ent=Item&{type:string;era:string;base:string;cc?:string};
export type Any=Ide|Ent;
export const IDE=ide as Ide[];
export const ENT=ent as unknown as Ent[];
export const AXES=axes as {id:number;name:string;left:string;right:string;domain:string}[];
const BY:Record<string,Any>={};[...IDE,...ENT].forEach(x=>{BY[x.id]=x});
export const find=(id:string)=>BY[id];
export const register=(x:Any)=>{BY[x.id]=x};
export const isEnt=(x:Any):x is Ent=>'type' in x;
export const groupOf=(x:Any)=>isEnt(x)?((BY[x.base] as Ide|undefined)?.group??'Centrism'):x.group;
export const colorOf=(x:Any)=>GROUPS[groupOf(x)].c;
export const TYPE_LABEL:Record<string,string>={figure:'Figure',nation:'Nation / regime',party:'Party',house:'House',body:'Body'};
export const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));

// ---- 2D map: PCA of the 16-D ideology vectors (no dependencies) ----
const X=IDE.map(i=>i.vector),n=X.length;
export const MEAN=Array.from({length:16},(_,j)=>X.reduce((t,v)=>t+v[j],0)/n);
const C=X.map(v=>v.map((x,j)=>x-MEAN[j]));
const cov=Array.from({length:16},(_,a)=>Array.from({length:16},(_,b)=>C.reduce((t,v)=>t+v[a]*v[b],0)/n));
function power(M:number[][]){let v=Array.from({length:16},(_,i)=>1+i%3);for(let it=0;it<200;it++){const w=M.map(r=>r.reduce((t,x,j)=>t+x*v[j],0));const m=Math.hypot(...w)||1;v=w.map(x=>x/m)}
 const lam=M.map(r=>r.reduce((t,x,j)=>t+x*v[j],0)).reduce((t,x,i)=>t+x*v[i],0);return{v,lam}}
const p1=power(cov);const cov2=cov.map((r,a)=>r.map((x,b)=>x-p1.lam*p1.v[a]*p1.v[b]));const p2=power(cov2);
const raw=(v:number[]):[number,number]=>{const c=v.map((x,j)=>x-MEAN[j]);return[c.reduce((t,x,j)=>t+x*p1.v[j],0),c.reduce((t,x,j)=>t+x*p2.v[j],0)]};
const SC=Math.max(...IDE.flatMap(i=>raw(i.vector).map(Math.abs)))||1;
export const P2=(v:number[]):[number,number]=>{const[a,b]=raw(v);return[a/SC,b/SC]};
export const PROJ:Record<string,[number,number]>=Object.fromEntries(IDE.map(i=>[i.id,P2(i.vector)]));
/** lineage/proximity edges: each ideology to its 3 nearest neighbours with similarity > 82% */
export const EDGES:[number,number][]=(()=>{const s=new Set<string>(),out:[number,number][]=[];
 IDE.forEach((a,i)=>{IDE.map((b,j)=>({j,s:i===j?0:similarity(a.vector,b)})).filter(x=>x.s>82).sort((p,q)=>q.s-p.s).slice(0,3).forEach(({j})=>{const k=i<j?i+','+j:j+','+i;if(!s.has(k)){s.add(k);out.push([i,j])}})});return out})();

// ---- 3D cube: X planned->laissez-faire, Y libertarian->authoritarian, Z traditionalist->progressive (0..100) ----
export const CUBE=(v:number[]):[number,number,number]=>[v[5],(v[1]+v[2]+v[3])/3,100-v[8]];
export const CUBE_AXES=['Planned ↔ Laissez-faire','Libertarian ↔ Authoritarian','Traditionalist ↔ Progressive'];
