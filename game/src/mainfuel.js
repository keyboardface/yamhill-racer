// 107 W Main. The roof here was classified as a house by the footprint importer.
// Frame follows the canopy's long sides. Keep both driveways open to traffic.
import { mainMarket } from './mainmarket.js';
import { mainPumps } from './mainpumps.js';
import { mainFuelBrand } from './mainfuelbrand.js';
import { addLampPools } from './nightlights.js';

function frames(b) {
  const a = -.05, c = Math.cos(a), s = Math.sin(a);
  const frame = ([x,z],scale) => (u,y,d)=>[x+u*scale*c-d*s,b.floor+y,z+u*scale*s+d*c];
  return {canopy:frame(b.osm[0],1), shop:frame(b.floorAt,20/24)};
}

export function mainFuel(m,b,ground,far) {
  const {canopy:p,shop} = frames(b);
  mainMarket(m,shop,far);
  mainPumps(m,p,far,ground);
  const at = (x,d,y=0) => {
    const [u,,v] = p(x,0,d);
    return [u,ground(u,v)+.047+y,v];
  };
  const up=[0,1,0], yellow=[.97,.74,.13];
  function pad(x0,x1,d0,d1,col,y=0) {
    m.quad(at(x0,d0,y),at(x1,d0,y),at(x1,d1,y),at(x0,d1,y),col,up);
  }
  // Small slabs follow the grade to the sidewalk, including the low SE corner.
  const n = far ? 2 : 8;
  for (let i=0;i<n;i++) for (let j=0;j<n;j++) {
    const x=-6.2+18*i/n, d=-16+26*j/n;
    const k = (i*3+j*7)%5*.009;
    pad(x,x+18/n,d,d+26/n,[.64+k,.63+k,.59+k]);
  }
  // Short apron to the Bridge Street sidewalk and the two driveway mouths.
  for (let j=0;j<8;j++) {
    const d = -16+j*3.25;
    pad(11.8,13.35,d,d+3.25,[.68,.67,.63]);
  }
  for (let i=0;i<8;i++) {
    const x = -6.2+i*2.25;
    pad(x,x+2.25,10,11.1,[.68,.67,.63],.023);
  }
  if (far) return;
  for(let j=0;j<8;j++) {
    const d=-16+j*3.25;
    for(let i=1;i<8;i+=2) {
      const x=-6.2+i*2.25;
      pad(x,x+.03,d,d+3.25,[.46,.45,.42],.014);
    }
    for(let i=0;i<8;i++) {
      const x=-6.2+i*2.25;
      pad(x,x+2.25,d,d+.03,[.46,.45,.42],.014);
    }
  }
  for (const d of [6,7,8,9]) pad(6.8,6.96,d,d+1,yellow,.05);
  for (let i=0;i<7;i++) {
    const d=6.4+i*.51;
    pad(7,9.05,d-.3,d+.3,[.31,.2,.13],.055);
    for(const x of [7.4,8.6]) {
      const top=at(x,d,.34+.11*Math.sin(i));
      const ring=[at(x-.32,d),at(x,d-.34),at(x+.32,d),at(x,d+.34)];
      ring.forEach((a,k)=>m.tri(a,ring[(k+1)%4],top,k%2 ? [.28,.46,.18] : [.22,.37,.15],up));
    }
  }
}

export function fuelSigns(out,near,b,ground) {
  const {canopy,shop} = frames(b);
  mainFuelBrand(out,near,canopy,shop);
  const lights = [-4,4].flatMap(d=>[-3,3].map(u=>{
    const [x,,z]=canopy(u,0,d);
    return {x,z};
  }));
  addLampPools(near,lights,(x,z)=>ground(x,z)+.06,5);
}
