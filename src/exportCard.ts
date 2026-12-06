import qrcode from 'qrcode-generator';
import {GROUPS} from './groups';
import {AXES} from './data';
export type CardData={scores:number[];name:string;group:string;pct:number;figure?:string;nation?:string;party?:string;url:string};
const SERIF='"Fraunces",Georgia,serif',MONO='"JetBrains Mono",ui-monospace,monospace',SANS='Inter,system-ui,sans-serif';
/** HyperAxes Dossier Card: 1200x675 drawn at 2x, themed by the ideology group's palette. */
export async function renderCard(o:CardData){
  try{await document.fonts?.ready}catch{}
  const W=1200,H=675,S=2,cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;
  const x=cv.getContext('2d')!;x.scale(S,S);const g=GROUPS[o.group];
  x.fillStyle=g.tint;x.fillRect(0,0,W,H);
  x.fillStyle=g.c;x.fillRect(0,0,W,10);x.fillRect(0,0,18,H);
  if(o.group==='Anarchism'){x.fillStyle='#E11D48';x.fillRect(0,0,18,H/2);x.fillRect(W/2,0,W/2,10)}
  x.textBaseline='alphabetic';x.fillStyle='#0E0F12';
  x.font=`500 14px ${MONO}`;x.fillText('HYPERAXES · DOSSIER',60,64);
  x.fillStyle=g.c;x.fillText(g.label.toUpperCase(),60,92);
  let fs=68;x.font=`400 ${fs}px ${SERIF}`;while(x.measureText(o.name).width>560&&fs>28){fs-=2;x.font=`400 ${fs}px ${SERIF}`}
  x.fillStyle=g.c;x.fillText(o.name,60,200);
  x.fillStyle='#0E0F12';x.font=`500 30px ${MONO}`;x.fillText(`${o.pct.toFixed(1)}% compatibility`,60,252);
  x.font=`500 13px ${MONO}`;x.fillStyle='#55534d';
  const rows:[string,string|undefined][]=[['CLOSEST FIGURE',o.figure],['CLOSEST NATION / REGIME',o.nation],['CLOSEST PARTY',o.party]];
  rows.forEach(([k,v],i)=>{const y=300+i*64;x.fillStyle='#55534d';x.font=`500 13px ${MONO}`;x.fillText(k,60,y);x.fillStyle='#0E0F12';x.font=`400 26px ${SERIF}`;x.fillText(v??'—',60,y+32)});
  // 16 spectrum bars
  const bx=700,bw=400;
  AXES.forEach((a,i)=>{const y=96+i*31;x.fillStyle='#0E0F12';x.font=`500 11px ${MONO}`;x.fillText(a.name.toUpperCase(),bx,y);
    x.textAlign='right';x.fillText(`${o.scores[i].toFixed(0)}%`,bx+bw,y);x.textAlign='left';
    x.fillStyle='rgba(14,15,18,.25)';x.fillRect(bx,y+7,bw,1);x.fillStyle='rgba(14,15,18,.5)';x.fillRect(bx+bw/2-.5,y+3,1,9);
    x.fillStyle=g.c;x.fillRect(bx+Math.min(bw-4,Math.max(0,o.scores[i]/100*bw-2)),y+2,4,11)});
  // QR + share url
  const q=qrcode(0,'M');q.addData(o.url);q.make();const n=q.getModuleCount(),qs=96,m=qs/n,qx=60,qy=H-48-qs;
  x.fillStyle='#fff';x.fillRect(qx-8,qy-8,qs+16,qs+16);x.fillStyle='#0E0F12';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(qx+c*m,qy+r*m,m+.3,m+.3);
  x.font=`500 12px ${MONO}`;x.fillStyle='#0E0F12';x.fillText('Scan to see this exact score vector',qx+qs+24,qy+qs/2-4);
  x.fillStyle='#55534d';x.fillText(o.url.length>56?o.url.slice(0,53)+'…':o.url,qx+qs+24,qy+qs/2+16);
  return cv;
}
export const toBlob=(c:HTMLCanvasElement)=>new Promise<Blob>((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/png'));
export async function downloadCard(c:HTMLCanvasElement,name:string){const b=await toBlob(c),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`hyperaxes-${name}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
export async function copyCard(c:HTMLCanvasElement){await navigator.clipboard.write([new ClipboardItem({'image/png':toBlob(c)})])}
