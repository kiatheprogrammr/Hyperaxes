import fs from 'fs';import {rank} from '../src/engine.ts';
const E=JSON.parse(fs.readFileSync('data/entities.json')),I=JSON.parse(fs.readFileSync('data/ideologies.json'));
console.log('entities',E.length,'ids unique',new Set(E.map(e=>e.id)).size===E.length,'| missing wiki/iso',E.filter(e=>!e.wiki&&!e.iso).length);
for(const n of ['marxism-leninism','anarcho-capitalism','nordic-social-democracy','fascism']){const r=rank(I.find(i=>i.id===n).vector,E).slice(0,3).map(x=>x.it.name);console.log(n,'->',r.join(', '))}
const rms=(a,b)=>Math.sqrt(a.reduce((t,x,i)=>t+(x-b[i])**2,0)/16),near=[];
for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++)if(rms(I[i].vector,I[j].vector)<4)near.push(I[i].name+' ~ '+I[j].name);
console.log('near-duplicate ideologies (RMS<4):',near.length?near.join('; '):'none');
const gc={};I.forEach(i=>gc[i.group]=(gc[i.group]||0)+1);console.log('per group',JSON.stringify(gc));
const tc={};E.forEach(e=>{const k=e.type+'/'+e.era[0];tc[k]=(tc[k]||0)+1});console.log('entities',JSON.stringify(tc));
