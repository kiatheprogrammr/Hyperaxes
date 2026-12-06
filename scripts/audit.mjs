import fs from 'fs';
const J=f=>JSON.parse(fs.readFileSync('data/'+f+'.json'));
const ax=J('axes'),qs=J('questions'),ide=J('ideologies'),ent=J('entities');
const rms=(a,b)=>Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])**2,0)/a.length);
console.log('QUESTIONS',qs.length);
for(const a of ax){const q=qs.filter(x=>x.axis===a.id);const pos=q.filter(x=>x.key===1),neg=q.filter(x=>x.key===-1);
 const wp=pos.reduce((s,x)=>s+x.w,0),wn=neg.reduce((s,x)=>s+x.w,0);
 console.log(a.id,a.name.padEnd(12),'n',q.length,'+',pos.length,'-',neg.length,'w+',wp,'w-',wn,wp!==wn?'UNBAL':'');}
const t={};qs.forEach(q=>(t[q.text.toLowerCase()]=t[q.text.toLowerCase()]||[]).push(q.id));
console.log('dup q text',Object.values(t).filter(x=>x.length>1));
console.log('ids dup', qs.length-new Set(qs.map(q=>q.id)).size, 'ide ids dup',ide.length-new Set(ide.map(i=>i.id)).size,'ent dup',ent.length-new Set(ent.map(i=>i.id)).size);
const bad=ide.filter(i=>!Array.isArray(i.vector)||i.vector.length!==16||i.vector.some(v=>!(v>=0&&v<=100)));console.log('bad ide vec',bad.length);
const badE=ent.filter(i=>!Array.isArray(i.vector)||i.vector.length!==16||i.vector.some(v=>!(v>=0&&v<=100)));console.log('bad ent vec',badE.length);
// group centroids (median)
const groups=[...new Set(ide.map(i=>i.group))];
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
const cen={};for(const g of groups){const m=ide.filter(i=>i.group===g);cen[g]=Array.from({length:16},(_,k)=>med(m.map(i=>i.vector[k])))}
let mis=[];for(const i of ide){const d=groups.map(g=>[g,rms(i.vector,cen[g])]).sort((a,b)=>a[1]-b[1]);const own=rms(i.vector,cen[i.group]);
 if(d[0][0]!==i.group&&own-d[0][1]>6)mis.push([i.name,i.group,d[0][0],+(own-d[0][1]).toFixed(1)])}
mis.sort((a,b)=>b[3]-a[3]);console.log('group mismatches (own farther than nearest by >6):',mis.length);console.log(mis.slice(0,25).map(x=>x.join(' | ')).join('\n'));
// near duplicates
const pairs=[];for(let a=0;a<ide.length;a++)for(let b=a+1;b<ide.length;b++){const d=rms(ide[a].vector,ide[b].vector);if(d<5)pairs.push([ide[a].name,ide[b].name,+d.toFixed(1)])}
console.log('near-dup pairs RMS<5:',pairs.length);console.log(pairs.sort((a,b)=>a[2]-b[2]).slice(0,12).map(x=>x.join(' ~ ')).join('\n'));
// extremes: vector entries at exactly 0/100 or 50 counts
const cnt={};ide.forEach(i=>i.vector.forEach((v,k)=>{cnt[k]=cnt[k]||[];cnt[k].push(v)}));
console.log('axis mean/sd over ideologies');for(let k=0;k<16;k++){const a=cnt[k],m=a.reduce((s,x)=>s+x,0)/a.length,sd=Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length);console.log(k,ax[k].name.padEnd(12),m.toFixed(0),sd.toFixed(0))}
// text presence
console.log('missing summary',ide.filter(i=>!i.summary||i.summary.length<40).length,'missing tenets',ide.filter(i=>!i.keyTenets||!i.keyTenets.length).length);
const nm=ide.filter(i=>/^\s|\s$|  /.test(i.name)||/[a-z]-[a-z]/.test(i.name)&&false);console.log('whitespace names',nm.length);
console.log('entity types by field keys',[...new Set(ent.flatMap(e=>Object.keys(e)))].join(','));
console.log('ent weights present',ent.filter(e=>e.weights).length);
