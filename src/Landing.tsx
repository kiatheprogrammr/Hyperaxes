import {IDE,ENT} from './data';
import {answered} from './store';
const count=(t:string)=>ENT.filter(e=>e.type===t).length;
const CARDS:[string,string,string,string][]=[
  ['#/test','Take the test','48 or 128 statements across sixteen axes, with a live preview as you answer.','01'],
  ['#/map','Ideology map','Every ideology on one web, linked to its nearest neighbours, with your pin.','02'],
  ['#/cube','Ideology cube','Economy, authority and tradition in 3D, with ten group clusters.','03'],
  ['#/compare','Compare lab','You, a figure, a nation, a party. Radar overlay and per-axis deltas.','04'],
  ['#/browse','Encyclopedia','Search ideologies, figures, nations, parties and the EU groups.','05'],
  ['#/results','Your results','Closest ideologies, antipode, matches and a shareable dossier card.','06']];
const AX:[string,string,number][]=[['Allocation','Market',72],['Coercion','Libertarian',31],['Tradition','Progressive',24]];
export function Landing({start}:{start:(m:'short'|'long')=>void}){
  const a=answered();
  return <div>
    <section className="hero-grid">
      <div>
        <p className="eyebrow"><span className="edot"/>A 16-axis political atlas</p>
        <h1 className="hero">Politics is more than <em>one line.</em></h1>
        <p className="lede">Place yourself on sixteen independent axes, then see how close you sit to {IDE.length} ideologies, {count('figure')} figures, {count('nation')} nations and regimes, and {count('party')} parties.</p>
        <p className="chips"><button className="btn solid" onClick={()=>start('short')}>Rapid · 48 questions ↗</button>
          <button className="btn line" onClick={()=>start('long')}>Deep · 128 questions</button></p>
        {a>0&&<p className="hint">You have {a} saved answers. <a href="#/test">Resume</a> · <a href="#/results">See results</a></p>}
        <ul className="proof"><li>✓ Free, no account</li><li>✓ Answers stay in your browser</li><li>✓ Results update as you answer</li></ul>
      </div>
      <aside className="preview" aria-label="Example result">
        <div className="between"><span className="kicker">A fuller picture</span><span className="mono">01 / 16</span></div>
        <h2>Your views point in more than one direction.</h2>
        <p className="hint">A sample profile can favour markets, resist coercion and lean progressive at once.</p>
        {AX.map(([n,l,v])=><div key={n} className="drow"><div className="between"><span>{n}</span><span className="hint">{l}</span></div><div className="track"><i style={{left:`${v}%`}}/></div></div>)}
      </aside>
    </section>
    <section>
      <p className="eyebrow">Explore HyperAxes</p>
      <h2 className="sec">A better way to read your politics.</h2>
      <div className="discover">{CARDS.map(([h,t,d,n])=><a key={h} href={h} className="dcard"><span className="idx">{n}</span><b>{t}</b><span>{d}</span></a>)}</div>
    </section>
    <p className="hint foot">Vectors for ideologies and entities are editorial estimates, not measurements.</p>
  </div>;
}
