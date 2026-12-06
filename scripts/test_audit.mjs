// Data invariants + engine behaviour. Imports the real src/engine.ts (run with --experimental-strip-types on Node < 24).
import fs from 'fs';
import {scoreAxes,confidence,similarity,rank,encode,decode,gap,band} from '../src/engine.ts';
const J=f=>JSON.parse(fs.readFileSync(new URL('../data/'+f+'.json',import.meta.url)));
const axes=J('axes'),qs=J('questions'),ide=J('ideologies'),ent=J('entities');
let n=0,bad=0;const t=(name,ok,info='')=>{n++;if(!ok){bad++;console.error('FAIL',name,info)}};
const rms=(a,b)=>Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])**2,0)/a.length);
const valid=v=>Array.isArray(v)&&v.length===16&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=100);
let seed=11;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/2**32;
const all=f=>Object.fromEntries(qs.map(q=>[q.id,f(q)]));
const near=(a,b,e=1e-9)=>Math.abs(a-b)<=e;

// axes
t('16 axes with sequential ids',axes.length===16&&axes.every((a,i)=>a.id===i));
t('axis names and poles distinct',new Set(axes.map(a=>a.name)).size===16&&axes.every(a=>a.left&&a.right&&a.left!==a.right));
// questions
t('128 questions',qs.length===128);
t('question ids unique',new Set(qs.map(q=>q.id)).size===qs.length);
t('question text unique',new Set(qs.map(q=>q.text.toLowerCase())).size===qs.length);
t('question fields valid',qs.every(q=>(q.key===1||q.key===-1)&&q.w>0&&Number.isInteger(q.axis)&&q.axis>=0&&q.axis<16&&q.text.length>10));
for(const a of axes){const x=qs.filter(q=>q.axis===a.id);
  t(`axis ${a.id} has 8 questions, 3 core`,x.length===8&&x.filter(q=>q.core).length===3);
  t(`axis ${a.id} keys balanced by weight`,near(x.filter(q=>q.key>0).reduce((s,q)=>s+q.w,0),x.filter(q=>q.key<0).reduce((s,q)=>s+q.w,0)));
  t(`axis ${a.id} has both poles represented`,x.some(q=>q.key>0)&&x.some(q=>q.key<0))}
const core=qs.filter(q=>q.core);
// scoring
for(const [label,Q] of [['long',qs],['short',core]]){
  const nz=(s,v)=>s.every(x=>near(x,v));
  t(`${label}: all agree -> 50 on every axis`,nz(scoreAxes(Q,all(()=>1)),50));
  t(`${label}: all disagree -> 50`,nz(scoreAxes(Q,all(()=>-1)),50));
  t(`${label}: neutral -> 50`,nz(scoreAxes(Q,all(()=>0)),50));
  t(`${label}: consistent right -> 100`,nz(scoreAxes(Q,all(q=>q.key)),100));
  t(`${label}: consistent left -> 0`,nz(scoreAxes(Q,all(q=>-q.key)),0));
  const a=all(()=>[-1,-.5,0,.5,1][Math.floor(rnd()*5)]),r=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,-v]));
  const s1=scoreAxes(Q,a),s2=scoreAxes(Q,r);
  t(`${label}: reversed answers mirror scores`,s1.every((x,i)=>near(x+s2[i],100)));
  t(`${label}: scores stay in 0..100`,s1.every(x=>x>=0&&x<=100));
  for(const ax of axes){const only=Object.fromEntries(Q.filter(q=>q.axis===ax.id).map(q=>[q.id,q.key]));const s=scoreAxes(Q,only);
    t(`${label}: answering only axis ${ax.id} moves only that axis`,s.every((x,i)=>i===ax.id?near(x,100):near(x,50)))}
}
t('no answers -> 50 and zero confidence',scoreAxes(qs,{}).every(x=>x===50)&&confidence(qs,{}).every(x=>x===0));
t('full answers -> confidence 1',confidence(qs,all(()=>0)).every(x=>near(x,1)));
const half=Object.fromEntries(qs.filter(q=>q.axis<8).map(q=>[q.id,0]));
t('half answered -> confidence 1/0 split',confidence(qs,half).every((x,i)=>i<8?near(x,1):x===0));
t('unknown answer ids are ignored',scoreAxes(qs,{zzz:1}).every(x=>x===50));
// ideologies
const GROUPS=['FarLeft','Socialism','Liberalism','Centrism','Conservatism','Reactionary','FarRight','ThirdPosition','Libertarianism','Anarchism'];
t('451 ideologies',ide.length===451);
t('ideology ids and names unique',new Set(ide.map(i=>i.id)).size===ide.length&&new Set(ide.map(i=>i.name.toLowerCase())).size===ide.length);
t('ideology vectors valid',ide.every(i=>valid(i.vector)),ide.filter(i=>!valid(i.vector)).map(i=>i.id).join());
t('ideology groups known',ide.every(i=>GROUPS.includes(i.group)));
t('ideology eras known',ide.every(i=>['Contemporary','Historical','Classical'].includes(i.era)));
t('ideology text present',ide.every(i=>i.summary?.length>40&&i.keyTenets?.length>0));
t('every group has members',GROUPS.every(g=>ide.some(i=>i.group===g)));
let close=[];for(let a=0;a<ide.length;a++)for(let b=a+1;b<ide.length;b++)if(rms(ide[a].vector,ide[b].vector)<4)close.push(ide[a].id+'~'+ide[b].id);
t('no ideology pair within 4 RMS',!close.length,close.join());
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],cen=Object.fromEntries(GROUPS.map(g=>{const m=ide.filter(i=>i.group===g);return[g,Array.from({length:16},(_,k)=>med(m.map(i=>i.vector[k])))]}));
const worst=Math.max(...ide.map(i=>rms(i.vector,cen[i.group])-Math.min(...GROUPS.map(g=>rms(i.vector,cen[g])))));
t('group label never sits >17 RMS further than the nearest group centre',worst<=17,worst.toFixed(1));
const dist=ide.find(i=>i.id==='distributism').vector;
t('Distributism does not inherit authoritarian-nationalist baseline',dist[1]<=50&&dist[2]<=50&&dist[3]<=50&&dist[13]<=60&&dist[14]<=60,dist.join());
// entities
t('entity ids unique',new Set(ent.map(e=>e.id)).size===ent.length);
t('entity vectors valid',ent.every(e=>valid(e.vector)),ent.filter(e=>!valid(e.vector)).map(e=>e.id).join());
t('entity types known',ent.every(e=>['figure','nation','party','house','body'].includes(e.type)));
t('entity eras known',ent.every(e=>['Contemporary','Historical','Classical'].includes(e.era)));
const iso=ent.filter(e=>e.type==='nation'&&e.iso&&e.era==='Contemporary').map(e=>e.iso);
t('contemporary nation iso codes unique',new Set(iso).size===iso.length);
for(const type of ['figure','nation','party','house','body']){const L=ent.filter(e=>e.type===type);
  const bad=L.filter(e=>{const r=rank(e.vector,L);return similarity(e.vector,e)!==100||r[0].s!==100||r.findIndex(x=>x.it.id===e.id)>=r.filter(x=>x.s===100).length});
  t(`${type}: every entity ties for its own best match`,!bad.length,bad.map(e=>e.id).join())}
// Known data weakness (see audit notes): many parties share an exact vector with others, so their order among ties is arbitrary.
// This ceiling only prevents it getting worse; lower it as vectors are individually researched.
const pv=ent.filter(e=>e.type==='party').map(e=>e.vector.join());
t('party vectors with an exact duplicate do not increase (ceiling 206)',pv.filter(v=>pv.indexOf(v)!==pv.lastIndexOf(v)).length<=206,String(pv.filter(v=>pv.indexOf(v)!==pv.lastIndexOf(v)).length));
// similarity
const A=ide[0].vector,B=ide[1].vector,I0={id:'a',name:'a',vector:A},I1={id:'b',name:'b',vector:B};
t('similarity(x,x)=100',near(similarity(A,I0),100));
t('similarity symmetric',near(similarity(A,I1),similarity(B,I0)));
t('similarity within 0..100',ide.every(i=>{const s=similarity(A,i);return s>=0&&s<=100}));
t('similarity is deterministic',similarity(A,I1)===similarity(A,I1)&&JSON.stringify(rank(A,ide).slice(0,20).map(x=>x.it.id))===JSON.stringify(rank(A,ide).slice(0,20).map(x=>x.it.id)));
const U=Array(16).fill(50);let prev=100,mono=true;for(const d of [0,10,25,50]){const s=similarity(U,{id:'m',name:'m',vector:U.map((x,i)=>i?x:x+d)});if(s>prev)mono=false;prev=s}
t('moving one axis away lowers similarity',mono);
t('one 100-point axis gap costs at most 25 points',100-similarity(Array(16).fill(0),{id:'x',name:'x',vector:[100,...Array(15).fill(0)]})<=25+1e-9);
t('NaN user axis is ignored, result finite',Number.isFinite(similarity(A.map((x,i)=>i===3?NaN:x),I0))&&near(similarity(A.map((x,i)=>i===3?NaN:x),I0),100));
t('NaN item axis is ignored',near(similarity(A,{id:'n',name:'n',vector:A.map((x,i)=>i===5?NaN:x)}),100));
t('all-invalid input scores 0 not NaN',similarity(Array(16).fill(NaN),I0)===0);
t('zero weights score 0 not NaN',similarity(A,{...I0,weights:Array(16).fill(0)})===0);
const conf=Array(16).fill(1).map((_,i)=>i<8?1:0);
t('unanswered axes (conf 0) are ignored',near(similarity(A.map((x,i)=>i<8?x:100-x),I0,conf),100));
const lone=U.map((x,i)=>i<8?50:0);t('neutral axes beat skipped axes only when answered',similarity(lone,{id:'c',name:'c',vector:Array(16).fill(50)},conf)===100&&similarity(lone,{id:'c',name:'c',vector:Array(16).fill(50)})<100);
t('weights shift emphasis',similarity(U.map((x,i)=>i?x:0),{id:'w',name:'w',vector:U,weights:[0,...Array(15).fill(1)]})===100);
// regressions on the shipped data
const top=(id)=>rank(ide.find(i=>i.id===id).vector,ide)[0].it.id;
for(const id of ['marxism-leninism','anarcho-capitalism','fascism','nordic-social-democracy','distributism'])t(`regression: ${id} matches itself first`,top(id)===id);
const nordic=rank(ide.find(i=>i.id==='nordic-social-democracy').vector,ent.filter(e=>e.type==='nation')).slice(0,5).map(x=>x.it.name);
t('regression: Nordic social democracy ranks Sweden among nations top 5',nordic.includes('Sweden'),nordic.join());
// share URL codec
let err=0;for(let i=0;i<200;i++){const v=Array.from({length:16},()=>Math.round(rnd()*100));const d=decode(encode(v));if(d.length!==16||d.some((x,k)=>Math.abs(x-v[k])>1))err++}
t('encode/decode round trip within 1 point',err===0,String(err));
t('decode never yields in-range 16-vector for garbage',(()=>{for(const g of ['','!!!','AAAA','x'.repeat(40)]){try{const d=decode(g);if(d.length===16&&d.every(x=>x>=0&&x<=100))return false}catch{}}return true})());
// presentation helpers
t('gap and band behave',gap(88)===12&&band(95)==='Very close'&&band(88)==='Close'&&band(82)==='Partial'&&band(60)==='Loose');
console.log(`audit tests: ${n-bad}/${n} passed`);process.exit(bad?1:0);
