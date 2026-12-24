import { inPoly } from './campus.js';
import south from './storefrontsouth.js';
import north from './storefrontnorth.js';
import central from './storefrontcentral.js';
import sheridan from './storefrontsheridan.js';
export const storefronts = [...north,...central,...south,...sheridan];

function outlineEdges(pts) {
  return pts.map((p,i)=>{
    const q=pts[(i+1)%pts.length], dx=q[0]-p[0], dz=q[1]-p[1];
    const L=Math.hypot(dx,dz)||1, ux=dx/L, uz=dz/L;
    const side=inPoly(pts,p[0]+dx/2+uz*.05,p[1]+dz/2-ux*.05)?-1:1;
    return {p,L,ux,uz,ox:uz*side,oz:-ux*side};
  });
}

export function nearest(s,outline) {
  let best;
  for (const e of outline) {
    const dot=(s.nx*e.ox+s.nz*e.oz)/Math.hypot(s.nx,s.nz);
    if (dot<.57 || e.L<2.5) continue;
    const dx=s.x-e.p[0], dz=s.z-e.p[1];
    const u=Math.max(0,Math.min(e.L,dx*e.ux+dz*e.uz));
    const distance=Math.hypot(dx-u*e.ux,dz-u*e.uz);
    const score=distance+2*(1-dot);
    if (!best || best.score>score) best={e,u,score,distance};
  }
  return best;
}

export function locateStores(td) {
  const result=new Map();
  const local=storefronts.filter(s=>s.x>td.x0-150 && s.x<td.x0+2150 && s.z>td.z0-150 && s.z<td.z0+2150);
  if (!local.length) return result;
  const matches=new Map();
  for (const b of td.buildings) {
    if (b.landmarkPart || b.campusPart || !b.pts?.length) continue;
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for (const [x,z] of b.pts) {
      x0=Math.min(x,x0); x1=Math.max(x,x1); z0=Math.min(z,z0); z1=Math.max(z,z1);
    }
    let outline;
    for (const s of local) {
      if (s.x<x0-3 || s.x>x1+3 || s.z<z0-3 || s.z>z1+3) continue;
      const match=nearest(s,outline??=outlineEdges(b.pts));
      if (match && match.distance<=3 && match.score<(matches.get(s)?.score??Infinity)) matches.set(s,{b,...match});
    }
  }
  for (const [s,{b}] of matches) {
    if (!result.has(b)) result.set(b,[]);
    result.get(b).push(s);
  }
  return result;
}


// Keep one-storey roadside businesses from inheriting apartment roofs.
// Heights are estimates for the game. Downtown blocks retain upper floors.
export function applyStores(td) {
  for(const [b,list] of locateStores(td)) {
    b.stores=list;
    const s=list[0];
    if(b.commercial || s.x<17000 || (s.z>-11200 && s.z<-10700) ||
        /Motel|Gallery|Church|Center for/i.test(s.name)) continue;
    const wide=list.length>2 || list.some(v=>v.width>=23);
    b.commercial=true;
    b.h=wide?5.9:s.style==='market'||s.style==='garage'?5.4:4.3;
  }
}
