// Adds summary + keyTenets to every ideology. Generated from the 16-axis vector (so it always agrees with the data);
// hand-written entries in scripts/data/ideology_text.json ({id:{summary,keyTenets}}) override the generated ones.
import fs from 'fs';
const I=JSON.parse(fs.readFileSync('data/ideologies.json','utf8')),A=JSON.parse(fs.readFileSync('data/axes.json','utf8'));
const O=JSON.parse(fs.readFileSync('scripts/data/ideology_text.json','utf8'));
const LABEL={FarLeft:'Far Left',ThirdPosition:'Third Position'};
const GL=g=>LABEL[g]||g;
const sim=(a,b)=>100-Math.sqrt(a.reduce((t,x,i)=>t+(x-b[i])**2,0)/16);
const pole=(v,k)=>v[k]>=50?[A[k].right,A[k].left]:[A[k].left,A[k].right];
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
for(const it of I){
  if(O[it.id]){Object.assign(it,O[it.id]);continue}
  const w=it.weights||[];
  const top=A.map((a,k)=>({k,d:Math.abs(it.vector[k]-50)*(w[k]||1)})).sort((x,y)=>y.d-x.d).slice(0,3);
  it.keyTenets=top.map(({k})=>{const d=Math.abs(it.vector[k]-50),[p,o]=pole(it.vector,k);
    return d<8?`Holds a near-neutral position on ${A[k].name.toLowerCase()} (${A[k].left} ↔ ${A[k].right})`:`${d>=38?'Strongly favors':d>=22?'Favors':'Leans toward'} ${p} over ${o}`});
  const rk=I.filter(o=>o.id!==it.id).map(o=>({o,s:sim(it.vector,o.vector)})).sort((a,b)=>b.s-a.s);
  const chief=top.map(({k})=>pole(it.vector,k)[0]);
  it.summary=`${it.name} is a ${it.era.toLowerCase()} ideology in the ${GL(it.group)} family, defined here chiefly by ${list(chief)}. Its nearest neighbours in the atlas are ${rk[0].o.name} and ${rk[1].o.name}; its sharpest opposite is ${rk[rk.length-1].o.name}.`;
}
fs.writeFileSync('data/ideologies.json',JSON.stringify(I));
console.log('text added to',I.length,'ideologies,',Object.keys(O).length,'hand-written overrides');
