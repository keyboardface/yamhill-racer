// One static, inward-facing shell for a damaged footprint. Distances are in
// world metres. The floor follows the original terrain, including on slopes.
import * as THREE from 'three';
import { inPoly, partPts } from './campus.js';
import { floorOf, hash } from './townbuild.js';

function wallTop(b, ground, wallHeight) {
  const roof = b.roofBuilding;
  if (roof?.parts && Number.isFinite(roof.floor)) {
    // On campus b.top can be the tallest tower across several footprints.
    for (const part of roof.parts) {
      if (!part.pts && !part.rect) continue;
      const pts = partPts(part);
      if (pts.length === b.pts.length && pts.every(([x,z],i) =>
        Math.hypot(x-b.pts[i][0], z-b.pts[i][1]) < .01)) {
        return roof.floor + (part.dy || 0) + part.h;
      }
    }
  }
  if (wallHeight) return floorOf(b.pts,ground) + wallHeight;
  return b.top ?? ((b.floor ?? floorOf(b.pts,ground)) + (b.h || 4));
}

export function breachInterior(b, holes, ground) {
  const pts = b.pts, positions = [], colors = [];
  const ceiling = Math.max(wallTop(b,ground,holes[0]?.wallHeight) - .14, ...holes.map(h=>h.y + h.height + .1));
  const rgb = new THREE.Color();
  function tri(a,b,c,col) {
    positions.push(...a,...b,...c);
    rgb.setHex(col);
    for (let i=0; i<3; i++) colors.push(rgb.r,rgb.g,rgb.b);
  }
  function quad(a,b,c,d,col) {
    tri(a,b,c,col); tri(a,c,d,col);
  }

  // Earcut's counterclockwise triangles in XZ face downwards. Fluorescent
  // strips use baked colour so no additional lights or shadows run per frame.
  const outline = pts.map(([x,z])=>new THREE.Vector2(x,z));
  const sections = THREE.ShapeUtils.triangulateShape(outline, []);
  const point = i => [pts[i][0], ceiling, pts[i][1]];
  for (const [a,c,d] of sections) tri(point(a),point(c),point(d),0x666462);
  // Follow the driveable surface with a thin concrete slab. Bisect long
  // edges so slopes do not swallow the floor or leave it above the tyres.
  const floor = v => [v.x,ground(v.x,v.y)+.045,v.y];
  const concrete=new THREE.Color(0x645f59), light=new THREE.Color(0xa49a88);
  function slab(a,b,c,depth=0) {
    const ab=a.distanceToSquared(b), bc=b.distanceToSquared(c), ca=c.distanceToSquared(a);
    const longest=Math.max(ab,bc,ca);
    if (longest>2.25 && depth<12) {
      if (bc===longest) [a,b,c]=[b,c,a];
      else if (ca===longest) [a,b,c]=[c,a,b];
      const m=a.clone().lerp(b,.5);
      slab(a,m,c,depth+1);
      slab(m,b,c,depth+1);
      return;
    }
    for (const v of [a,b,c]) {
      const distance = Math.min(...holes.map(h=>Math.hypot(v.x-h.x,v.y-h.z)/h.width));
      rgb.lerpColors(concrete,light,Math.max(0,1-distance*.75));
      positions.push(...floor(v));
      colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  for (const [a,c,d] of sections) slab(outline[a],outline[d],outline[c]);
  const bounds = new THREE.Box2().setFromPoints(outline);
  const size = bounds.getSize(new THREE.Vector2());
  const cols = Math.max(1,Math.min(6,Math.round(size.x/6)));
  const rows = Math.max(1,Math.min(6,Math.round(size.y/6)));
  for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) {
    const x = bounds.min.x + size.x*(i+.5)/cols, z = bounds.min.y + size.y*(j+.5)/rows;
    if (![-1,1].every(s=>[-1,1].every(t=>inPoly(pts,x+s,z+.35*t)))) continue;
    const rect = (w,h,y,col) => quad([x-w,y,z-h],[x+w,y,z-h],[x+w,y,z+h],[x-w,y,z+h],col);
    rect(.91,.25,ceiling-.018,0x343435);
    rect(.82,.17,ceiling-.034,0xfff6cf);
  }

  // Pick a consistent edge direction so +depth always points inside. The
  // exterior mesh and this mesh use the same hole width and height.
  const clockwise = THREE.ShapeUtils.isClockWise(outline);
  for (let i=0; i<pts.length; i++) {
    const j = (i+1)%pts.length;
    const [x,z] = pts[clockwise ? j : i], [bx,bz] = pts[clockwise ? i : j];
    const length = Math.hypot(bx-x,bz-z);
    if (length < .001) continue;
    const ux=(bx-x)/length, uz=(bz-z)/length;
    const at = (s,y,d=.028) => [x+ux*s-uz*d,y,z+uz*s+ux*d];
    const soil = s => ground(x+ux*s,z+uz*s);
    const cuts = [];
    for (const h of holes) {
      // Intersect this wall with both horizontal axes of the same cut
      // box as breachcut.js. A corner impact may also clip the return wall.
      const norm = Math.hypot(h.nx,h.nz);
      if (!(norm > 0)) continue;
      const nx = h.nx/norm, nz = h.nz/norm;
      let l = 0, r = length;
      for (const [ax,az,min,max] of [[nx,nz,-.35,.7],[nz,-nx,-h.width/2,h.width/2]]) {
        const d = (x-h.x)*ax + (z-h.z)*az, rate = ux*ax + uz*az;
        if (Math.abs(rate) < 1e-8) {
          if (d <= min || d >= max) { r = 0; break; }
        } else {
          const a = (min-d)/rate, c = (max-d)/rate;
          l = Math.max(l,Math.min(a,c));
          r = Math.min(r,Math.max(a,c));
        }
      }
      if (r > l) cuts.push({ l, r, y:h.y+h.height });
    }

    // Split overlapping openings at every endpoint and use the tallest cut
    // per interval. Emit torn edges only where the height actually changes.
    const stops = [...new Set([0,length,...cuts.flatMap(c=>[c.l,c.r])])].sort((a,b)=>a-b);
    let previous = null;
    const stone = [0x76695b,0xa78d74,0xbdab93,0x8c7865,0xbda28c];
    const rnd = hash(x,z);
    function torn(start,end,vertex) {
      const count = Math.ceil(Math.abs(end-start)/.26);
      if (!count) return;
      let last;
      for (let k=0;k<=count;k++) {
        const s = start+(end-start)*k/count;
        const bite = .018+rnd()**2*.152;
        const outside = vertex(s,-.04-rnd()*.12,-.047);
        const lip = vertex(s,bite,-.08-rnd()*.12);
        const inner = vertex(s,bite*.51,.11+rnd()*.10);
        const back = vertex(s,-.07,.04);
        if (last) {
          // Broken plaster, dark exposed core and a chipped inside return.
          const col = stone[Math.floor(rnd()*stone.length)];
          const strip = (a,b,c,d,color) => {
            quad(a,b,c,d,color); quad(d,c,b,a,color);
          };
          strip(last.outside,outside,lip,last.lip,col);
          strip(last.lip,lip,inner,last.inner,rnd()<.5 ? 0x665044 : 0x856753);
          strip(last.inner,inner,back,last.back,0x958774);
        }
        last = {outside,lip,inner,back};
      }
    }
    function jamb(s,left,right) {
      if (left===right || s<=0 || s>=length) return;
      const lo = soil(s)-.16;
      const a = left ?? lo, c = right ?? lo;
      const dir = c>a ? 1 : -1;
      torn(Math.min(a,c),Math.max(a,c),(y,bite,depth)=>at(s+dir*bite,y,depth));
      for (let k=0; k<6; k++) {
        const u = Math.max(0,Math.min(length,s+(rnd()-.5)*.62));
        const d = (rnd()-.36)*.6, r=.04+rnd()*.12;
        const [wx,,wz] = at(u,0,d), y=ground(wx,wz)-.03;
        const apex=at(u,y+r*1.28,d);
        const base=[at(u-r,y,d-r),at(u+r,y,d-r*.45),at(u+.64*r,y,d+r),at(u-r,y,d+.5*r)];
        for (let n=0;n<4;n++) tri(base[n],apex,base[(n+1)%4],stone[n]);
      }
    }
    for (let k=1; k<stops.length; k++) {
      const a=stops[k-1], c=stops[k];
      let cut = null;
      for (const h of cuts) if (h.l<=a && h.r>=c) cut = Math.max(cut ?? -Infinity,h.y);
      jamb(a,previous,cut);
      previous = cut;
      if (cut !== null) torn(a,c,(u,bite,depth)=>at(u,cut-bite,depth));
      const n = Math.ceil((c-a)/4);
      for (let t=0;t<n;t++) {
        const u=a+(c-a)*t/n, v=a+(c-a)*(t+1)/n;
        const lo = cut ?? Math.min(soil(u),soil(v),soil((u+v)/2))-.55;
        if (lo>=ceiling) continue;
        const strip = (y,h,col) => {
          if (h>y) quad(at(u,y),at(v,y),at(v,h),at(u,h),col);
        };
        const band = Math.min(ceiling-.2, (holes[0]?.y ?? soil(0))+1.15);
        strip(lo,band,0x41494a);
        strip(Math.max(lo,band),band+.075,0x9b7950);
        strip(Math.max(lo,band+.075),ceiling-.13,i%2 ? 0x8e887c : 0x827e75);
        strip(Math.max(lo,ceiling-.13),ceiling,0x50504d);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true}));
  mesh.name = 'breach-interior';
  return mesh;
}
