import {createRoot} from 'react-dom/client';
import {useEffect,useState} from 'react';
import '@fontsource/ibm-plex-sans/400.css';import '@fontsource/ibm-plex-sans/500.css';import '@fontsource/ibm-plex-sans/600.css';import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/ibm-plex-mono/400.css';import '@fontsource/ibm-plex-mono/500.css';
import './styles.css';
import {decode} from './engine';
import {Mode,loadMode,saveMode,userScores} from './store';
import {Results} from './Results';
import {Test} from './Test';
import {Landing} from './Landing';
import {Map2D} from './Map2D';
import {Cube3D} from './Cube3D';
import {Compare} from './Compare';
import {Browse} from './Browse';
const NAV:[string,string][]=[['#/test','Test'],['#/results','Results'],['#/map','Map'],['#/cube','Cube'],['#/compare','Compare'],['#/browse','Encyclopedia']];
function App(){
  const[h,setH]=useState(location.hash);const[mode,setM]=useState<Mode>(loadMode);
  const[open,setOpen]=useState(false);
  useEffect(()=>{const f=()=>{setH(location.hash);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  useEffect(()=>{document.documentElement.dataset.theme='dark';try{localStorage.removeItem('theme')}catch{}},[]);
  useEffect(()=>setOpen(false),[h]);
  const setMode=(m:Mode)=>{saveMode(m);setM(m)};
  const[route,...rest]=h.startsWith('#/')?h.slice(2).split('/'):[''];const arg=rest.join('/');
  const user=userScores();let view;
  if(h.startsWith('#r=')){let s:number[]|null=null;try{s=decode(h.slice(3));if(s.length!==16||s.some(x=>!(x>=0&&x<=100)))s=null}catch{}
    view=s?<Results scores={s} shared/>:<p>This share link could not be read. <a href="#/test">Take the test</a>.</p>}
  else if(route==='test')view=<Test mode={mode} setMode={setMode} review={arg==='review'}/>;
  else if(route==='results')view=user?<Results scores={user}/>:<p>No answers yet. <a href="#/test">Start the test</a> to see your results.</p>;
  else if(route==='map')view=<Map2D user={user}/>;
  else if(route==='cube')view=<Cube3D user={user}/>;
  else if(route==='compare')view=<Compare user={user} arg={arg}/>;
  else if(route==='browse')view=<Browse key={arg} tab={arg.split('/')[0]} user={user} pick={arg.split('/')[1]}/>;
  else view=<Landing start={m=>{setMode(m);location.hash='#/test'}}/>;
  return <div className={open?'nav-open':''}><header className="top noprint"><a href="#/" className="word"><i className="logo">HA</i>HyperAxes</a>
    <nav id="nav">{NAV.map(([k,l])=><a key={k} href={k} aria-current={route===k.slice(2)?'page':undefined}>{l}</a>)}</nav>
    <button className="chip icon menu" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button></header>
    <main className="wrap">{view}</main></div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
