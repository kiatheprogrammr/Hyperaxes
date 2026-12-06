// Merges scripts/data/ideologies_added.txt into data/ideologies.json (additive, idempotent; existing entries untouched).
// Vectors are editorial estimates: group base + name-keyword adjustments + deterministic jitter. Review before release.
import fs from 'fs';
const G={FarLeft:[50,40,45,60,5,8,8,45,25,10,30,45,45,45,55,50],Socialism:[45,30,35,35,25,25,20,45,35,25,40,45,35,40,50,40],Liberalism:[40,25,30,25,70,70,60,45,35,30,45,40,35,40,30,45],Centrism:[50,35,45,35,50,50,50,50,50,45,50,50,45,50,50,50],Conservatism:[50,45,55,45,65,60,65,55,70,60,60,60,60,65,50,55],Reactionary:[60,70,60,65,60,60,70,60,90,85,75,75,60,70,65,60],FarRight:[70,75,75,80,55,50,75,50,80,60,85,60,75,85,75,65],ThirdPosition:[75,70,70,70,40,35,50,55,75,55,80,65,70,85,85,60],Libertarianism:[20,25,10,15,95,95,85,40,40,25,40,30,25,45,15,20],Anarchism:[5,5,5,5,35,40,20,55,25,15,30,50,15,40,40,15]};
// [regex, {axis:value|[delta]}] ; number = set, [n] = add
const R=[
[/agrar|southern agrarian/i,{7:65,8:[8],14:[8]}],
[/eco-|ecolog|green|environment|malthus/i,{7:88,11:[10]}],
[/techno|accelerationis|futurism|archeofuturism|transhuman/i,{11:12,7:[-15]}],
[/christian|catholic|ultramontan|integralism|clerical|neo-thomism|universalist catholic/i,{8:[8],9:[18]}],
[/islam|caliphate|jewish|buddhis|theocra|theocratic|fundamentalis|shinto|kahan|zionis|hindutva|messianic/i,{9:[22],8:[8]}],
[/monarch|feudal|aristocrat|dynastic|legitimis|orl[eé]anism|carlist|absolute|neo-byzant|caesar|bonapart/i,{1:[22],3:[18],8:[6]}],
[/authoritarian|autocrat|totalitar|stalin|war communism|vanguard|noocrac/i,{1:[18],2:[18],3:[18]}],
[/nationalis|patriot|ultranational|v[oö]lkisch|identitarian|ethno|white|apartheid|sovereign/i,{13:[18],10:[15],12:[8]}],
[/internationalis|cosmopolit|pan-|atlanticis|globalis/i,{13:[-25],10:[-10]}],
[/militaris|imperialis|coloniali|interventionis|armed|muscular|securitarian/i,{12:[20],15:[25],13:[8]}],
[/pacifis/i,{12:5,15:5,13:[-10]}],
[/capitalis|neoliberal|propertarian|commercial|friedman|reagan|chicago/i,{4:[22],5:[22],6:[18]}],
[/socialis|communis|marx|bolshev|maoi|syndical|collectiv|guild|labour|lassalle|ricardian|trotsk|spartac|blanqu|posadis|hoxha|guevar|juche/i,{4:[-18],5:[-12],6:[-12]}],
[/distribut|georg|geo|mutualis|cooperat|commun[ae]lis/i,{4:[-6],6:[-8],0:[-8]}],
[/federal|confedera|municipal|local|rioplatense|pancastilla/i,{0:[-25],1:[-10]}],
[/direct democra|sortition|council|participat|athenian|deliberat|zapatis|democratic confederalism/i,{1:[-15],0:[-15]}],
[/technocra|apolitical|cameral|neocameralism|dirigis|developmental|state liberalism|state socialism/i,{1:[12],5:[-12]}],
[/mercantil|protection|autarky|national capitalism|cameral/i,{14:[25],5:[-8]}],
[/progressiv|postmodern|queer|feminis|cultural liberal|cultural marxis|indigenis|left-wing/i,{8:[-18],10:[-15],9:[-8]}],
[/traditional|conservati|stoic|confuci|vitalis/i,{8:[10]}],
[/secular|laïcité|atheis|enlightenment/i,{9:[-20],8:[-8]}],
[/populis/i,{1:[-8],13:[10],14:[12]}],
[/pragmati|centris|moderat|radical centrism|third way|social centrism/i,{__pull:0.5}],
[/anarch|voluntary|agorism|panarch/i,{0:[-10],1:[-10],2:[-10],3:[-10]}],
[/primitiv/i,{11:97,7:98,4:15}],
[/\bwhig|doctrinaire|constitutional|madison|kantian|republican|jeffersonian|jacobin/i,{3:[-12],2:[-8]}],
[/fascis|national socialism|nazi|falang|rexism|legionar/i,{1:[12],2:[12],3:[12],13:[10]}],
];
const h=s=>{let x=2166136261;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}return x>>>0};
const HIST=/war communism|spartac|blanqu|feudal|athenian|legitim|orl[eé]anism|carlist|bonapart|jacobin|gonzalo|metaxis|nasakomism|getulis|falangis|rexism|legionar|sansepolcr|austrofasc|d'annunzian|khmer|guevar|castro|titois|hoxha|maurrass|de maistre|calhoun|whig|gladstonian|ricardian|lassalle|utopian|austro-marx|mercantil|cameral|colonialis|apartheid|makhno|bookchin|stalin|national bolshev|british fascism|national socialism|caesar|enlightenment|classical|madison|jeffersonian|meiji|aristotel|socrat|machiavell|kantian|stoic|positivism|platonic|slavophil|ultramontan|neo-byzant|caliphate|tory/i;
const CL=/classical|athenian|aristotel|socrat|platonic|stoic|machiavell|kantian|enlightenment/i;
const ERA=n=>CL.test(n)?'Classical':HIST.test(n)?'Historical':'Contemporary';
const slug=n=>n.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=n=>slug(n.replace(/\(.*?\)/g,''));
const I=JSON.parse(fs.readFileSync('data/ideologies.json','utf8'));
const ids=new Set(I.map(x=>x.id)),names=new Set(I.map(x=>norm(x.name)));
const clamp=v=>Math.max(0,Math.min(100,Math.round(v)));
const rm=(a,b)=>Math.sqrt(a.reduce((t,x,i)=>t+(x-b[i])**2,0)/16);
// Regrouping only relabels. Where the old group's baseline carried traits unrelated to the ideology, inherited (non-overridden) axes move to the new group's baseline; reviewed case by case.
const REBASE=new Set(['Distributism']);
let grp=null,added=0,skipped=[],regrouped=[];
for(const raw of fs.readFileSync('scripts/data/ideologies_added.txt','utf8').split('\n')){
  const l=raw.trim(); if(!l)continue; if(l[0]==='#'){grp=l.slice(1);if(!G[grp])throw Error('group '+grp);continue}
  const id=slug(l);
  if(ids.has(id)||names.has(norm(l))){const ex=I.find(x=>x.id===id||norm(x.name)===norm(l));if(ex&&ex.group!==grp){regrouped.push(`${ex.name}: ${ex.group} -> ${grp}`);if(REBASE.has(ex.name))ex.vector=ex.vector.map((x,k)=>x===G[ex.group][k]?G[grp][k]:x);ex.group=grp}skipped.push(l);continue}
  let v=[...G[grp]],pull=0;
  for(const[re,m]of R)if(re.test(l))for(const[k,x]of Object.entries(m)){if(k==='__pull'){pull=x;continue}
    v[+k]=Array.isArray(x)?v[+k]+x[0]:x}
  if(pull)v=v.map(x=>x+(50-x)*pull);
  v=v.map(clamp);
  // deterministic jitter until >=4 RMS distance from every existing/added entry
  let salt=0,ok=false,w;
  while(salt<60&&!ok){const s=h(l+salt);w=v.map((x,i)=>clamp(x+(((s>>>(i*2))&3)-1.5)*(salt<10?3:5)));
    ok=I.every(o=>rm(o.vector,w)>=4);salt++}
  if(!ok){console.error('near-dup unresolved',l)}
  I.push({id,name:l,group:grp,era:ERA(l),vector:w});ids.add(id);names.add(norm(l));added++;
}
fs.writeFileSync('data/ideologies.json',JSON.stringify(I));
console.log('regrouped to match the pasted list:',regrouped.join('; ')||'none');console.log('added',added,'| total',I.length,'| skipped existing:',skipped.length,skipped.join('; '));
