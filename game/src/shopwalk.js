// Apron depths in metres, rounded down from the shortest clear distance to
// the baked road along each facade. The smaller lots are near junctions.
const depth = new Map([
  ['Wallace CPA',3.7], ['NAPA',2.8], ['First Federal',4.2], ['Benny Huie’s',4.4],
  ['WV Bounce House',5.5], ['Sheridan Museum',5.1], ['SUBWAY',5.3],
  ['Figaro’s',5.3], ['Coldwell Banker',6.2]
]);

// Flush concrete panels with narrow expansion joints. Sample the terrain at
// every corner so the slabs follow the grade without adding a collision lip.
export function shopWalk(w,s,l,r) {
  const d=depth.get(s.name)??4.8;
  const cols=Math.max(1,Math.round((r-l)/1.75)), rows=Math.ceil(d/1.65);
  const point=(u,v)=>w.at(u,w.soil(u,v)+.039,v);
  const patch=(a,b,c,e,col)=>w.m.quad(point(a,c),point(b,c),point(b,e),point(a,e),col,[0,1,0]);
  const joint=[.47,.45,.41], border=[.75,.73,.67];
  for(let i=0;i<cols;i++) {
    const a=l+(r-l)*i/cols, b=l+(r-l)*(i+1)/cols;
    for(let j=0;j<rows;j++) {
      const c=(d-.18)*j/rows, e=(d-.18)*(j+1)/rows;
      const v=.668+.011*((i*7+j*3)%5);
      patch(a,b-.022,c,e-.022,[v,v-.014,v-.045]);
      patch(b-.022,b,c,e,joint);
      patch(a,b-.022,e-.022,e,joint);
    }
    patch(a,b,d-.18,d,border);
  }
}
