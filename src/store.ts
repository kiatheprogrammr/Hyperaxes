import {Q,scoreAxes} from './engine';
import questions from '../data/questions.json';
export type Mode='short'|'long';
export const QS=(m:Mode)=>(questions as Q[]).filter(q=>m==='long'||q.core);
export const loadAns=():Record<string,number>=>{try{return JSON.parse(localStorage.ha||'{}')}catch{return{}}};
export const loadMode=():Mode=>{try{return localStorage.hm==='long'?'long':'short'}catch{return'short'}};
export const saveMode=(m:Mode)=>{try{localStorage.hm=m}catch{}};
export const saveAns=(a:Record<string,number>)=>{try{localStorage.ha=JSON.stringify(a)}catch{}};
export const answered=()=>{const a=loadAns(),q=QS(loadMode());return q.filter(x=>a[x.id]!==undefined).length};
/** The visitor's own scores from saved answers, or null if nothing is answered yet. */
export function userScores():number[]|null{const a=loadAns(),q=QS(loadMode());return q.some(x=>a[x.id]!==undefined)?scoreAxes(q,a):null}
