import {Any,isEnt} from './data';
export type Cr=Record<string,{file:string}>;
let P:Promise<Cr>|null=null;
export const credits=():Promise<Cr>=>(P??=fetch(import.meta.env.BASE_URL+'credits.json').then(r=>(r.ok?r.json():{}) as Cr).catch(()=>({} as Cr)));
export const initials=(n:string)=>n.replace(/\(.*?\)/g,'').split(/[\s\-/]+/).filter(w=>/^[A-Za-zÀ-ÿ]/.test(w)).map(w=>w[0]).join('').slice(0,2).toUpperCase();
export const kind=(e:Any)=>isEnt(e)?e.type:'ideology';
export const code=(e:Any)=>isEnt(e)?((e as {iso?:string}).iso||e.cc||initials(e.name)):initials(e.name);
export const srcOf=(f:string)=>import.meta.env.BASE_URL+f.replace(/^\//,'');
const IM=new Map<string,Promise<HTMLImageElement|null>>();
/** Loads the real portrait, flag or logo for canvas drawing; resolves null when none exists. */
export function loadImg(e:Any):Promise<HTMLImageElement|null>{
  if(!IM.has(e.id))IM.set(e.id,credits().then(c=>{const f=c[e.id]?.file;if(!f)return null;
    return new Promise<HTMLImageElement|null>(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=srcOf(f)})}));
  return IM.get(e.id)!;
}
