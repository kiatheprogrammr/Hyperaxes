import fs from 'fs';const q=JSON.parse(fs.readFileSync('data/questions.json'));
const sc=(qs,f)=>Array.from({length:16},(_,a)=>{const x=qs.filter(z=>z.axis===a);return 50+50*x.reduce((t,z)=>t+f(z)*z.key*z.w,0)/x.reduce((t,z)=>t+z.w,0)});
for(const [n,qs] of [['short',q.filter(z=>z.core)],['long',q]]){const a=sc(qs,()=>1);console.log(n,qs.length,'all-agree range',Math.min(...a).toFixed(1),Math.max(...a).toFixed(1),'| consistent-right',sc(qs,z=>z.key)[0])}
const I=JSON.parse(fs.readFileSync('data/ideologies.json'));console.log('ideologies',I.length,'ids unique',new Set(I.map(i=>i.id)).size===I.length)
