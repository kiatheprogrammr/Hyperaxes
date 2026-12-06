import {IDE,ENT} from './data';
import {answered} from './store';
const count=(t:string)=>ENT.filter(e=>e.type===t).length;
export function Landing({start}:{start:(m:'short'|'long')=>void}){
  const a=answered();
  return <div>
    <p className="mono eyebrow">A POLITICAL ATLAS · 16 AXES · 4 DOMAINS</p>
    <h1 className="hero">Sixteen axes. No single left–right line.</h1>
    <p className="lede">HyperAxes places you on sixteen independent political axes — governance, economy, culture, geopolitics — then measures how close you sit to {IDE.length} ideologies, {count('figure')} figures, {count('nation')} nations and regimes, and {count('party')} parties.</p>
    <p className="chips"><button className="btn solid" onClick={()=>start('short')}>Rapid Calibration · 48 questions · ~4 min</button>
      <button className="btn" onClick={()=>start('long')}>Deep Diagnostic · 128 questions · ~12 min</button></p>
    {a>0&&<p className="mono">You have {a} saved answers. <a href="#/test">Resume →</a> · <a href="#/results">See current results →</a></p>}
    <div className="grid3">
      {[['#/map','Ideology Map','Every ideology on one 2D web, linked by proximity, with your pin.'],['#/cube','Ideology Cube','Economy × authority × tradition in 3D, ten group clusters.'],['#/compare','Compare Lab','You, a figure, a nation, a party — radar overlay and deltas.'],['#/browse','Encyclopedia','Browse and search everything with its 16-axis profile.']].map(([h,t,d])=><a key={h} href={h} className="tile"><b>{t}</b><span>{d}</span></a>)}
    </div>
    <p className="mono hint">Vectors for ideologies and entities are editorial estimates, not measurements. Answers stay in your browser.</p>
  </div>;
}
