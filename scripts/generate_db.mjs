// Builds data/axes.json, data/questions.json from data/statements.json; validates data/ideologies.json & data/entities.json.
import fs from 'fs';
const AX=[
['Structure','Federalism','Unitary Centralism','Governance'],['Legitimacy','Democracy','Autocracy/Elitism','Governance'],
['Coercion','Civil Liberty','State Security','Governance'],['Rule of Law','Constitutionalism','Executive Discretion','Governance'],
['Ownership','Collective Ownership','Private Property','Economy'],['Allocation','Planned Economy','Laissez-Faire','Economy'],
['Distribution','Egalitarian Redistribution','Meritocratic Hierarchy','Economy'],['Production','Productivism','Degrowth/Stewardship','Economy'],
['Tradition','Progressivism','Traditionalism','Culture'],['Secularism','State Secularism','Religious Governance','Culture'],
['Identity','Multicultural Pluralism','Assimilationism','Culture'],['Technology','Accelerationism','Bioconservatism','Culture'],
['Foreign Policy','Pacifism','Militarism','Geopolitics'],['World Order','Cosmopolitan Globalism','National Sovereignty','Geopolitics'],
['Trade','Free Trade','Protectionism','Geopolitics'],['Intervention','Non-Interventionism','Interventionism','Geopolitics']];
const axes=AX.map(([name,left,right,domain],i)=>({id:i,name,left,right,domain}));
fs.writeFileSync('data/axes.json',JSON.stringify(axes,null,1));
// statements.json: [{axis:0..15, key:1|-1, text:"...", core?:true}]  (key +1: agreeing => toward RIGHT pole)
const S=JSON.parse(fs.readFileSync('data/statements.json','utf8')); const err=[];
const qs=S.map((s,n)=>({id:'q'+n,axis:s.axis,key:s.key,w:s.w??1,core:!!s.core,text:s.text}));
for(let a=0;a<16;a++){const x=qs.filter(q=>q.axis===a),c=x.filter(q=>q.core);
  if(x.length!==8)err.push(`axis ${a}: ${x.length}/8 questions`);
  if(c.length!==3)err.push(`axis ${a}: ${c.length}/3 core questions`);
  const wb=l=>Math.abs(l.reduce((t,q)=>t+q.key*q.w,0))>1e-9; if(wb(x))err.push(`axis ${a}: weighted keys unbalanced`); if(wb(c))err.push(`axis ${a}: core keys unbalanced`);}
const dup=new Set(); qs.forEach(q=>{if(dup.has(q.text))err.push('dup '+q.text);dup.add(q.text)});
for(const f of ['ideologies','entities']){ if(!fs.existsSync(`data/${f}.json`))continue;
  for(const e of JSON.parse(fs.readFileSync(`data/${f}.json`,'utf8')))
    if(!Array.isArray(e.vector)||e.vector.length!==16||e.vector.some(v=>!(v>=0&&v<=100)))err.push(`${f}: bad vector ${e.id}`);}
{const I=JSON.parse(fs.readFileSync('data/ideologies.json','utf8'));const r=(a,b)=>Math.sqrt(a.reduce((t,x,i)=>t+(x-b[i])**2,0)/16);for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++)if(r(I[i].vector,I[j].vector)<4)err.push(`near-duplicate ideologies: ${I[i].name} ~ ${I[j].name}`)}
if(err.length){console.error(err.join('\n'));process.exit(1)}
fs.writeFileSync('data/questions.json',JSON.stringify(qs));console.log('ok',qs.length,'questions');
