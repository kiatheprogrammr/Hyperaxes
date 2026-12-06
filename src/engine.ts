export type Q = {id:string; axis:number; key:1|-1; w:number; core:boolean; text:string};
export type Item = {id:string; name:string; vector:number[]; weights?:number[]};
/** answers: -1..1 (Likert), key +1 = agreeing moves toward the right pole. Balanced keys => all-agree = 50. */
export function scoreAxes(qs:Q[], ans:Record<string,number>, axes=16){
  const num=Array(axes).fill(0), den=Array(axes).fill(0);
  for(const q of qs){const a=ans[q.id]; if(a===undefined)continue; num[q.axis]+=a*q.key*q.w; den[q.axis]+=q.w;}
  return num.map((n,i)=>den[i]?50+50*n/den[i]:50);
}
/** Per-axis confidence 0..1 = answered weight / total weight. */
export function confidence(qs:Q[], ans:Record<string,number>, axes=16){
  const a=Array(axes).fill(0), t=Array(axes).fill(0);
  for(const q of qs){t[q.axis]+=q.w; if(ans[q.id]!==undefined)a[q.axis]+=q.w;}
  return a.map((x,i)=>t[i]?x/t[i]:0);
}
export function similarity(u:number[], it:Item){
  let s=0,w=0; for(let i=0;i<u.length;i++){const wi=it.weights?.[i]??1; s+=wi*(u[i]-it.vector[i])**2; w+=wi;}
  return Math.max(0,100-Math.sqrt(s/w)); // 100 minus RMS distance in axis points
}
export const rank=(u:number[], items:Item[])=>items.map(it=>({it,s:similarity(u,it)})).sort((a,b)=>b.s-a.s);
export const encode=(v:number[])=>btoa(String.fromCharCode(...v.map(x=>Math.round(x*2.55)))).replace(/=+$/,'');
export const decode=(s:string)=>[...atob(s)].map(c=>Math.round(c.charCodeAt(0)/2.55));
