import qrcode from 'qrcode-generator';
import {GROUPS} from './groups';
import {AXES,Any,colorOf} from './data';
import {loadImg,initials,code,kind} from './mediaCache';
export type Match={it:Any;s:number};
export type CardData={scores:number[];name:string;group:string;pct:number;url:string;
  anti?:{name:string;s:number};ideologies?:Match[];
  /** top matches per entity type: figure, nation, party, house, body */
  groups:Record<string,Match[]>};
const SANS='"IBM Plex Sans",system-ui,sans-serif',MONO='"IBM Plex Mono",ui-monospace,monospace';
const INK='#f4f1e8',DIM='#aab7ae',MINT='#a9d1b7',CORAL='#ef7787',BG='#101b17',PANEL='#15231e';
const ROWS:[string,string][]=[['figure','Figures'],['nation','Nations & regimes'],['party','Parties'],['house','Houses'],['body','Bodies']];
const rr=(x:CanvasRenderingContext2D,a:number,b:number,w:number,h:number,r:number)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
function lines(x:CanvasRenderingContext2D,t:string,w:number,max:number){const ws=t.split(/\s+/),out:string[]=[];let cur='';
  for(const s of ws){const n=cur?cur+' '+s:s;if(x.measureText(n).width>w&&cur){out.push(cur);cur=s}else cur=n}
  if(cur)out.push(cur);if(out.length>max){out.length=max;let l=out[max-1];while(x.measureText(l+'…').width>w&&l.length>1)l=l.slice(0,-1);out[max-1]=l+'…'}return out}
const ell=(x:CanvasRenderingContext2D,t:string,w:number)=>{if(x.measureText(t).width<=w)return t;while(t.length>1&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'};
/** Picture (or typographic fallback) for one entity inside the box px,py,w,h. */
function pic(x:CanvasRenderingContext2D,e:Any,im:HTMLImageElement|null,px:number,py:number,w:number,h:number){
  const col=colorOf(e),t=kind(e);x.save();
  if(im){
    if(t==='figure'){x.beginPath();x.arc(px+w/2,py+h/2,Math.min(w,h)/2,0,Math.PI*2);x.clip();
      const iw=im.naturalWidth||w,ih=im.naturalHeight||h,s=Math.max(w/iw,h/ih);x.drawImage(im,px+(w-iw*s)/2,py+(h-ih*s)/2,iw*s,ih*s)}
    else{if(t==='party'){x.fillStyle='#f4f1e8';rr(x,px,py,w,h,10);x.fill();}
      const pad=t==='party'?8:0,iw=im.naturalWidth||w,ih=im.naturalHeight||h,s=Math.min((w-pad*2)/iw,(h-pad*2)/ih),dw=iw*s,dh=ih*s;
      x.drawImage(im,px+(w-dw)/2,py+(h-dh)/2,dw,dh);
      if(t==='nation'){x.strokeStyle='rgba(244,241,232,.25)';x.lineWidth=1;x.strokeRect(px+(w-dw)/2+.5,py+(h-dh)/2+.5,dw-1,dh-1)}}
    x.restore();return}
  x.fillStyle=col+'24';x.strokeStyle=col;x.lineWidth=2;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col+'24';
  const cx=px+w/2,cy=py+h/2,lab=t==='nation'?code(e).slice(0,3):initials(e.name);
  if(t==='figure'){x.beginPath();x.arc(cx,cy,Math.min(w,h)/2-1,0,Math.PI*2);x.fill();x.stroke();x.fillStyle=col+'99';x.beginPath();x.arc(cx,cy-h*.12,h*.15,0,Math.PI*2);x.fill();
    x.beginPath();x.ellipse(cx,cy+h*.3,h*.27,h*.2,0,Math.PI,Math.PI*2);x.fill()}
  else if(t==='body'){x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.moveTo(px+4,py+h*.38);x.lineTo(cx,py+h*.12);x.lineTo(px+w-4,py+h*.38);x.closePath();x.stroke();
    x.lineWidth=5;for(let i=0;i<4;i++){const lx=px+w*(.2+i*.2);x.beginPath();x.moveTo(lx,py+h*.46);x.lineTo(lx,py+h*.8);x.stroke()}x.lineWidth=2;x.beginPath();x.moveTo(px+4,py+h*.88);x.lineTo(px+w-4,py+h*.88);x.stroke()}
  else if(t==='house'){x.beginPath();x.moveTo(px+w*.15,py+h*.3);x.lineTo(px+w*.85,py+h*.3);x.lineTo(px+w*.85,py+h*.62);x.quadraticCurveTo(px+w*.85,py+h*.88,cx,py+h*.96);x.quadraticCurveTo(px+w*.15,py+h*.88,px+w*.15,py+h*.62);x.closePath();x.fill();x.stroke();
    x.fillStyle=col+'cc';x.beginPath();x.moveTo(px+w*.28,py+h*.26);x.lineTo(px+w*.36,py+h*.06);x.lineTo(cx,py+h*.18);x.lineTo(px+w*.64,py+h*.06);x.lineTo(px+w*.72,py+h*.26);x.closePath();x.fill();
    x.fillStyle=col;x.font=`600 ${h*.26}px ${SANS}`;x.fillText(lab,cx,py+h*.62)}
  else{rr(x,px+1,py+1,w-2,h-2,t==='nation'?6:12);x.fill();x.stroke();x.fillStyle=col;x.font=`600 ${h*(t==='nation'?.3:.36)}px ${t==='nation'?MONO:SANS}`;x.fillText(lab,cx,cy+1)}
  x.restore();
}
/** HyperAxes dossier card, 1200x1620 drawn at 1.5x: result, matches with pictures, 16-axis profile, QR. */
export async function renderCard(o:CardData){
  try{await Promise.all([document.fonts.load(`600 40px ${SANS}`),document.fonts.load(`400 16px ${SANS}`),document.fonts.load(`500 12px ${MONO}`)])}catch{}
  const ents=ROWS.flatMap(([k])=>(o.groups[k]||[]).slice(0,3).map(m=>m.it));
  const imgs=new Map<string,HTMLImageElement|null>(await Promise.all(ents.map(async e=>[e.id,await loadImg(e).catch(()=>null)] as [string,HTMLImageElement|null])));
  const W=1200,H=1620,S=1.5,cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;
  const x=cv.getContext('2d')!;x.scale(S,S);const g=GROUPS[o.group],M=56;
  x.fillStyle=BG;x.fillRect(0,0,W,H);
  const gr=x.createLinearGradient(0,0,0,560);gr.addColorStop(0,g.tint);gr.addColorStop(1,BG);x.fillStyle=gr;x.fillRect(0,0,W,560);
  x.fillStyle=g.c;x.fillRect(0,0,W,8);
  x.textBaseline='alphabetic';x.textAlign='left';
  // masthead
  x.fillStyle=MINT;x.beginPath();x.arc(M+18,62,18,0,Math.PI*2);x.fill();x.fillStyle='#0b1511';x.font=`600 14px ${SANS}`;x.textAlign='center';x.fillText('HA',M+18,67);x.textAlign='left';
  x.fillStyle=INK;x.font=`600 22px ${SANS}`;x.fillText('HyperAxes',M+46,69);
  x.fillStyle=DIM;x.font=`500 12px ${MONO}`;x.textAlign='right';x.fillText('POLITICAL ATLAS · DOSSIER',W-M,67);x.textAlign='left';
  // headline
  x.fillStyle=g.c;x.font=`500 13px ${MONO}`;x.fillText(('PRIMARY MATCH · '+g.label).toUpperCase(),M,140);
  let fs=84;x.font=`600 ${fs}px ${SANS}`;while(x.measureText(o.name).width>W-2*M-260&&fs>34){fs-=2;x.font=`600 ${fs}px ${SANS}`}
  x.fillStyle=INK;x.fillText(o.name,M,140+fs);
  x.textAlign='right';x.fillStyle=g.c;x.font=`500 56px ${MONO}`;x.fillText(o.pct.toFixed(1)+'%',W-M,140+fs);x.textAlign='left';
  x.fillStyle=DIM;x.font=`500 13px ${MONO}`;x.textAlign='right';x.fillText('COMPATIBILITY',W-M,140+fs+26);x.textAlign='left';
  let y=140+fs+34;
  if(o.ideologies?.length){x.font=`500 14px ${MONO}`;let cx=M;
    for(const m of o.ideologies.slice(0,3)){const t=`${m.it.name}  ${m.s.toFixed(0)}%`,tw=x.measureText(t).width+28;if(cx+tw>W-M)break;
      x.fillStyle='rgba(244,241,232,.07)';rr(x,cx,y,tw,32,16);x.fill();x.strokeStyle='rgba(244,241,232,.18)';x.lineWidth=1;x.stroke();x.fillStyle=INK;x.fillText(t,cx+14,y+21);cx+=tw+10}y+=50}
  if(o.anti){x.fillStyle=DIM;x.font=`500 13px ${MONO}`;x.fillText('ANTIPODE',M,y+16);x.fillStyle=CORAL;x.fillText(`${o.anti.name} · ${o.anti.s.toFixed(1)}%`,M+100,y+16);y+=34}
  // matches
  y=Math.max(y+26,372);x.fillStyle=MINT;x.font=`500 12px ${MONO}`;x.fillText('CLOSEST MATCHES',M,y);x.fillStyle='rgba(169,209,183,.25)';x.fillRect(M+150,y-4,W-2*M-150,1);y+=18;
  const LW=170,SW=(W-2*M-LW)/3,RH=112,PS=80;
  ROWS.forEach(([k,lab],r)=>{const ry=y+r*RH,list=(o.groups[k]||[]).slice(0,3);
    x.fillStyle=r%2?'rgba(0,0,0,0)':'rgba(169,209,183,.04)';rr(x,M-14,ry,W-2*M+28,RH-8,14);x.fill();
    x.fillStyle=DIM;x.font=`500 12px ${MONO}`;lines(x,lab.toUpperCase(),LW-24,2).forEach((l,i)=>x.fillText(l,M,ry+RH/2-10+i*16));
    if(!list.length){x.fillStyle=DIM;x.font=`400 15px ${SANS}`;x.fillText('No data',M+LW,ry+RH/2);return}
    list.forEach((m,i)=>{const sx=M+LW+i*SW,top=i===0,ph=top?PS:64,pw=kind(m.it)==='nation'?ph*1.4:ph,py=ry+(RH-8-ph)/2;
      pic(x,m.it,imgs.get(m.it.id)??null,sx,py,pw,ph);
      const tx=sx+pw+14,tw=SW-pw-28;x.fillStyle=top?INK:'rgba(244,241,232,.78)';x.font=`${top?600:500} ${top?19:16}px ${SANS}`;
      const ls=lines(x,m.it.name,tw,2),ty=ry+(RH-8)/2-(ls.length-1)*10+(top?-4:-2);ls.forEach((l,j)=>x.fillText(l,tx,ty+j*22));
      x.fillStyle=top?g.c:DIM;x.font=`500 ${top?16:14}px ${MONO}`;x.fillText(m.s.toFixed(0)+'%',tx,ty+ls.length*22+4)});
  });
  y+=ROWS.length*RH+18;
  // profile
  x.fillStyle=MINT;x.font=`500 12px ${MONO}`;x.fillText('16-AXIS PROFILE',M,y);x.fillStyle='rgba(169,209,183,.25)';x.fillRect(M+140,y-4,W-2*M-140,1);y+=22;
  const CW=(W-2*M-48)/2,AH=52;
  AXES.forEach((a,i)=>{const col=i<8?0:1,row=i%8,bx=M+col*(CW+48),by=y+row*AH,v=o.scores[i];
    x.fillStyle=INK;x.font=`500 12px ${MONO}`;x.fillText(a.name.toUpperCase(),bx,by+10);x.textAlign='right';x.fillStyle=g.c;x.fillText(v.toFixed(0)+'%',bx+CW,by+10);x.textAlign='left';
    x.fillStyle='rgba(244,241,232,.14)';rr(x,bx,by+18,CW,6,3);x.fill();x.fillStyle=g.c+'55';rr(x,bx,by+18,Math.max(6,CW*v/100),6,3);x.fill();
    x.fillStyle=INK;x.beginPath();x.arc(bx+Math.min(CW-6,Math.max(6,CW*v/100)),by+21,6,0,Math.PI*2);x.fill();x.strokeStyle=BG;x.lineWidth=2;x.stroke();
    x.fillStyle=DIM;x.font=`400 11px ${SANS}`;x.fillText(ell(x,a.left,CW/2-8),bx,by+40);x.textAlign='right';x.fillText(ell(x,a.right,CW/2-8),bx+CW,by+40);x.textAlign='left'});
  // footer
  const q=qrcode(0,'M');q.addData(o.url);q.make();const n=q.getModuleCount(),qs=104,m=qs/n,qx=M,qy=H-M-qs;
  x.fillStyle='#f4f1e8';rr(x,qx-8,qy-8,qs+16,qs+16,10);x.fill();x.fillStyle='#0b1511';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(qx+c*m,qy+r*m,m+.3,m+.3);
  x.fillStyle=INK;x.font=`600 18px ${SANS}`;x.fillText('Open this exact result',qx+qs+28,qy+qs/2-8);
  x.fillStyle=DIM;x.font=`400 13px ${MONO}`;x.fillText(ell(x,o.url.replace(/^https?:\/\//,''),W-2*M-qs-40),qx+qs+28,qy+qs/2+16);
  x.textAlign='right';x.fillStyle=DIM;x.font=`400 12px ${SANS}`;x.fillText('Vectors are editorial estimates, not measurements.',W-M,H-M);x.textAlign='left';
  return cv;
}
export const toBlob=(c:HTMLCanvasElement)=>new Promise<Blob>((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/png'));
export async function downloadCard(c:HTMLCanvasElement,name:string){const b=await toBlob(c),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`hyperaxes-${name}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
export async function copyCard(c:HTMLCanvasElement){await navigator.clipboard.write([new ClipboardItem({'image/png':toBlob(c)})])}
