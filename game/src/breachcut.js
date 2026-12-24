// Subtract wall-aligned boxes from a non-indexed, world-space building batch.
// A cut vertex carries barycentric weights in its original triangle, so even
// overlapping cuts interpolate the compressed attributes only once.
import { BufferAttribute, BufferGeometry } from '../vendor/three/three.module.js';

function opening({x,y,z,nx,nz,width,height}) {
  const n = Math.hypot(nx,nz), half = width/2;
  if (!(n > 0 && half > 0 && height > 0)) return null;
  nx /= n; nz /= n;
  // Depth interval [-.35, .70] has midpoint .175 and half-width .525.
  const cx = x + .175*nx, cz = z + .175*nz;
  const dx = Math.abs(nz)*half + Math.abs(nx)*.525;
  const dz = Math.abs(nx)*half + Math.abs(nz)*.525;
  return { x0:cx-dx, x1:cx+dx, z0:cz-dz, z1:cz+dz, y0:y-1.5, y1:y+height,
    // Positive signed distances point into the opening.
    planes: [
      [nx,0,nz,.35-nx*x-nz*z], [-nx,0,-nz,.7+nx*x+nz*z],
      [0,1,0,1.5-y], [0,-1,0,y+height],
      [nz,0,-nx,half-nz*x+nx*z], [-nz,0,nx,half+nz*x-nx*z],
    ] };
}

const distance = (p,v) => p[0]*v[0]+p[1]*v[1]+p[2]*v[2]+p[3];

// Split a convex polygon at each box plane. Only the inside piece needs
// further cuts. Roll back the splits if the intersection proved empty.
function subtract(poly, planes, kept) {
  const start = kept.length;
  for (const plane of planes) {
    let lo = Infinity, hi = -Infinity;
    for (const p of poly) {
      const d = distance(plane,p);
      lo = Math.min(lo,d); hi = Math.max(hi,d);
    }
    if (hi <= 1e-8) {
      kept.length = start;
      kept.push(poly);
      return false;
    }
    if (lo >= -1e-8) continue;
    const inside = [], outside = [];
    let a = poly[poly.length-1], da = distance(plane,a);
    for (const b of poly) {
      const db = distance(plane,b);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
        const t = da/(da-db);
        const v = a.map((x,i) => x+t*(b[i]-x));
        inside.push(v); outside.push(v);
      }
      if (db >= 0) inside.push(b);
      if (db <= 0) outside.push(b);
      a = b; da = db;
    }
    kept.push(outside);
    poly = inside;
  }
  return true;
}

function triangulate(polygons) {
  const vertices = [];
  for (const poly of polygons) {
    // Discard slivers that collapse at the map's Float32 coordinates.
    for (const v of poly) for (let j=0; j<3; j++) v[j] = Math.fround(v[j]);
    const a = poly[0];
    for (let j=2; j<poly.length; j++) {
      const b=poly[j-1], c=poly[j];
      const u=b[0]-a[0], v=b[1]-a[1], w=b[2]-a[2];
      const x=c[0]-a[0], y=c[1]-a[1], z=c[2]-a[2];
      if (v*z!==w*y || w*x!==u*z || u*y!==v*x) vertices.push(a,b,c);
    }
  }
  return vertices;
}

function spliceAttribute(attr, cuts, count) {
  const {array, itemSize:size, normalized} = attr;
  const out = new array.constructor(count*size);
  const integer = !(array instanceof Float32Array || array instanceof Float64Array);
  let from = 0, to = 0;
  for (const {index, vertices} of cuts) {
    const i = index*size;
    out.set(array.subarray(from,i),to);
    to += i-from;
    for (const v of vertices) for (let j=i; j<i+size; j++) {
      const value = v[3]*array[j]+v[4]*array[j+size]+v[5]*array[j+size*2];
      out[to++] = integer ? Math.round(value) : value;
    }
    from = i+3*size;
  }
  out.set(array.subarray(from),to);
  const result = new BufferAttribute(out,size,normalized);
  result.name = attr.name;
  result.gpuType = attr.gpuType;
  return result;
}

export function cutOpenings(geometry,holes) {
  const position = geometry?.attributes.position;
  if (!holes?.length || !position || geometry.index || position.itemSize !== 3) return null;
  const sphere = geometry.boundingSphere;
  const boxes = [];
  for (const hole of holes) {
    const box = opening(hole);
    if (!box) continue;
    if (sphere) {
      const {center:c,radius:r} = sphere;
      if (c.x+r<box.x0 || c.x-r>box.x1 || c.y+r<box.y0 || c.y-r>box.y1 || c.z+r<box.z0 || c.z-r>box.z1) continue;
    }
    boxes.push(box);
  }
  if (!boxes.length) return null;

  const p = position.array, cuts = [];
  let count = position.count;
  for (let i=0; i<p.length; i+=9) {
    const x0=Math.min(p[i],p[i+3],p[i+6]), x1=Math.max(p[i],p[i+3],p[i+6]);
    const y0=Math.min(p[i+1],p[i+4],p[i+7]), y1=Math.max(p[i+1],p[i+4],p[i+7]);
    const z0=Math.min(p[i+2],p[i+5],p[i+8]), z1=Math.max(p[i+2],p[i+5],p[i+8]);
    let pieces, changed = false;
    for (const box of boxes) {
      if (x1<box.x0 || x0>box.x1 || z1<box.z0 || z0>box.z1 || y1<box.y0 || y0>box.y1) continue;
      pieces ??= [[[p[i],p[i+1],p[i+2],1,0,0], [p[i+3],p[i+4],p[i+5],0,1,0], [p[i+6],p[i+7],p[i+8],0,0,1]]];
      const kept = [];
      for (const poly of pieces) if (subtract(poly,box.planes,kept)) changed = true;
      pieces = kept;
      if (!pieces.length) break;
    }
    if (!changed) continue;
    const vertices = triangulate(pieces);
    cuts.push({index:i/3,vertices});
    count += vertices.length-3;
  }
  if (!cuts.length) return null;
  const result = new BufferGeometry();
  result.name = geometry.name;
  for (const [name,attr] of Object.entries(geometry.attributes)) result.setAttribute(name,spliceAttribute(attr,cuts,count));
  // Removing faces cannot expand the original bounds.
  result.boundingSphere = sphere?.clone() ?? null;
  result.boundingBox = geometry.boundingBox?.clone() ?? null;
  return result;
}
