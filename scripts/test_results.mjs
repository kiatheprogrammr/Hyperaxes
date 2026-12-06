import fs from 'fs';import {rank,encode,decode} from '../src/engine.ts';
const I=JSON.parse(fs.readFileSync('data/ideologies.json'));let bad=0;
for(const it of I){const r=rank(it.vector,I);if(r[0].it.id!==it.id||r[0].s<99.99)bad++}
console.log('self-match failures',bad,'/',I.length);
const u=I[0].vector,r=rank(u,I);console.log('antipode of',I[0].name,'=',r.at(-1).it.name,r.at(-1).s.toFixed(1));
const rt=decode(encode(u));console.log('share roundtrip max err',Math.max(...u.map((x,i)=>Math.abs(x-rt[i]))),'len',encode(u).length);
