// Build-time media pipeline (Node 18+, needs network). Run: npm run media   [-- --type=party --only=id1,id2 --force]
// Nations: flagcdn SVG for modern states; Wikidata P41 flag -> Commons for historical polities / houses / bodies.
// Figures: Wikipedia page image. Parties: Wikidata P154 logo (P41 / page image as fallbacks).
// Only files that exist on Wikimedia Commons are used (their licence metadata is checked), so non-free
// "fair use" images that live only on en.wikipedia are skipped and the UI shows its monogram/crest fallback.
// Output: public/media/{flags,figures,parties}/*, public/credits.json (file, source, licence, author). Cache: scripts/.cache (gitignored).
import fs from 'fs';import path from 'path';import crypto from 'crypto';import sharp from 'sharp';import {pathToFileURL} from 'url';
const CONTACT=process.env.MEDIA_CONTACT||'https://github.com/your-name/HyperAxes';
const UA={'User-Agent':`HyperAxes/0.2 (${CONTACT}; build script)`,'Api-User-Agent':`HyperAxes/0.2 (${CONTACT})`};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const enc=encodeURIComponent;
const strip=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,140);
/** filename on Commons from a upload.wikimedia.org URL; null for en.wikipedia-only (non-free) files */
export function commonsFileFromUrl(u){
  if(!u||!/upload\.wikimedia\.org\/wikipedia\/commons\//.test(u))return null;
  const parts=u.split('/'),i=parts.indexOf('commons');let f=parts[i+1]==='thumb'?parts[i+4]:parts[i+3];
  try{return decodeURIComponent(f).replace(/_/g,' ')}catch{return null}
}
export async function run(o={}){
  const out=o.outDir||'public',cache=o.cacheDir||'scripts/.cache',conc=o.concurrency||4,args=process.argv.slice(2);
  const only=(o.only??(args.find(a=>a.startsWith('--only='))||'').slice(7).split(',').filter(Boolean)),type=o.type??(args.find(a=>a.startsWith('--type='))||'').slice(7),force=o.force??args.includes('--force');
  fs.mkdirSync(path.join(cache,'api'),{recursive:true});
  const get=async(url,json=true)=>{
    const k=path.join(cache,'api',crypto.createHash('sha1').update(url).digest('hex')+'.json');
    if(json&&fs.existsSync(k))return JSON.parse(fs.readFileSync(k,'utf8'));
    for(let t=0;t<4;t++){
      try{const r=await fetch(url,{headers:UA});
        if(r.status===404)return null;
        if(r.status===429||r.status>=500){await sleep(800*2**t);continue}
        if(!r.ok)return null;
        if(!json)return Buffer.from(await r.arrayBuffer());
        const j=await r.json();fs.writeFileSync(k,JSON.stringify(j));return j}catch{await sleep(500*2**t)}}
    return null};
  const summary=w=>get(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc(w)}`);
  const qidOf=async w=>{const q=await get(`https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&titles=${enc(w)}&redirects=1&format=json`);return Object.values(q?.query?.pages||{})[0]?.pageprops?.wikibase_item};
  const claim=async(qid,props)=>{const d=await get(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`),cl=d?.entities?.[qid]?.claims||{};
    for(const p of props){const v=cl[p]?.find(c=>c.rank!=='deprecated')?.mainsnak?.datavalue?.value;if(typeof v==='string')return v}return null};
  /** licence info for a Commons file; null when the file is not on Commons or is flagged non-free */
  const meta=async f=>{const j=await get(`https://commons.wikimedia.org/w/api.php?action=query&titles=${enc('File:'+f)}&prop=imageinfo&iiprop=extmetadata%7Curl&format=json`);
    const pg=Object.values(j?.query?.pages||{})[0],ii=pg?.imageinfo?.[0];if(!ii)return null;const x=ii.extmetadata||{},lic=strip(x.LicenseShortName?.value);
    if(x.NonFree?.value==='true'||/fair use|non-free/i.test(lic))return null;
    return{license:lic||'see Commons page',author:strip(x.Artist?.value)||undefined,url:ii.descriptionurl}};
  const png=async(f,w)=>get(`https://commons.wikimedia.org/wiki/Special:FilePath/${enc(f)}?width=${w}`,false);
  const E=(o.entities||JSON.parse(fs.readFileSync('data/entities.json','utf8'))).filter(e=>(!only.length||only.includes(e.id))&&(!type||e.type===type));
  const cf=path.join(out,'credits.json'),credits=fs.existsSync(cf)?JSON.parse(fs.readFileSync(cf,'utf8')):{},missing=[];
  const dirOf=e=>e.type==='figure'?'figures':e.type==='party'?'parties':'flags';
  const one=async e=>{
    const rel=`/media/${dirOf(e)}/${e.id}.${e.type==='nation'&&e.iso?'svg':'webp'}`,file=path.join(out,rel);
    if(!force&&credits[e.id]&&fs.existsSync(path.join(out,credits[e.id].file)))return;
    fs.mkdirSync(path.dirname(file),{recursive:true});
    let src,info;
    if(e.type==='nation'&&e.iso){const b=await get(`https://flagcdn.com/${e.iso.toLowerCase()}.svg`,false);
      if(b){fs.writeFileSync(file,b);credits[e.id]={file:rel,source:'https://flagcdn.com',license:'Public domain (national flag)'};return}}
    const sum=e.wiki?await summary(e.wiki):null;
    const tries=[];  // candidate Commons files, best first
    if(e.type==='figure'){tries.push(commonsFileFromUrl(sum?.originalimage?.source||sum?.thumbnail?.source))}
    if(e.wiki&&e.type!=='figure'||e.type==='figure'){
      const props=e.type==='party'?['P154','P41']:e.type==='figure'?['P18']:['P41','P94'],q=e.qid||(e.wiki?await qidOf(e.wiki):null);
      if(q){const f=await claim(q,props);if(f)tries.push(f)}}
    if(e.type!=='figure')tries.push(commonsFileFromUrl(sum?.originalimage?.source||sum?.thumbnail?.source));
    for(const f of tries.filter(Boolean)){
      info=await meta(f);if(!info)continue;
      const b=await png(f,e.type==='figure'?400:320);if(!b)continue;
      try{const s=sharp(b);
        if(e.type==='figure')await s.resize(200,200,{fit:'cover',position:'attention'}).webp({quality:78}).toFile(file);
        else if(e.type==='party')await s.resize(256,256,{fit:'inside'}).webp({quality:85}).toFile(file);
        else await s.resize(256,170,{fit:'inside'}).webp({quality:80}).toFile(file);
        src=sum?.content_urls?.desktop?.page||info.url;credits[e.id]={file:rel,source:src,commons:info.url,license:info.license,author:info.author};return}catch{}}
    missing.push(e.id)};
  const q=[...E];await Promise.all(Array.from({length:conc},async()=>{for(let e;e=q.shift();){try{await one(e)}catch{missing.push(e.id)}}}));
  // verify: no credit may point at a missing / empty file
  for(const[id,c]of Object.entries(credits)){const p=path.join(out,c.file);if(!fs.existsSync(p)||fs.statSync(p).size===0)delete credits[id]}
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(cf,JSON.stringify(credits,null,1));fs.writeFileSync(path.join(cache,'missing.json'),JSON.stringify(missing));
  const by={};for(const e of E)by[e.type]=by[e.type]||{ok:0,missing:0},by[e.type][credits[e.id]?'ok':'missing']++;
  console.log('media',JSON.stringify(by),'| credits',Object.keys(credits).length,'| fallbacks (monogram/crest):',missing.length);
  return{credits,missing};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run();
