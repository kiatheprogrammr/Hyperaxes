import {AXES} from './data';
export type Series={label:string;v:number[];color:string;dash?:boolean};
export function Radar({series,size=380}:{series:Series[];size?:number}){
  const c=size/2,R=c-62;
  const pt=(i:number,val:number):[number,number]=>{const a=-Math.PI/2+i*Math.PI/8,r=R*val/100;return[c+r*Math.cos(a),c+r*Math.sin(a)]};
  const poly=(v:number[])=>v.map((x,i)=>pt(i,x).join(',')).join(' ');
  return <svg viewBox={`0 0 ${size} ${size}`} className="radar" role="img" aria-label="16-axis radar chart">
    {[25,50,75,100].map(r=><polygon key={r} points={poly(Array(16).fill(r))} style={{fill:'none',stroke:'var(--hair)',strokeWidth:r===50?1.2:.7}}/>)}
    {AXES.map((a,i)=>{const[x,y]=pt(i,100),[lx,ly]=pt(i,118),cs=Math.cos(-Math.PI/2+i*Math.PI/8);
      return <g key={a.id}><line x1={c} y1={c} x2={x} y2={y} style={{stroke:'var(--hair)',strokeWidth:.7}}/>
        <text x={lx} y={ly} textAnchor={Math.abs(cs)<.2?'middle':cs>0?'start':'end'} dominantBaseline="middle" className="rl">{a.name}</text></g>})}
    {series.map(s=><polygon key={s.label} points={poly(s.v)} style={{fill:s.color,fillOpacity:.1,stroke:s.color,strokeWidth:1.8,strokeDasharray:s.dash?'5 3':undefined}}/>)}
  </svg>;
}
export function Legend({series}:{series:Series[]}){return <p className="legend">{series.map(s=><span key={s.label}><i style={{background:s.color}}/>{s.label}</span>)}</p>}
