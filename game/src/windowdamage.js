// One pane-local decal per impact. Distances are metres from the contact point.
// Clip the facets as well as the tapered fissures, including on edge strikes.
import * as THREE from 'three';

function clip(poly, axis, bound, sign) {
  if (poly.every(p => (p[axis] - bound) * sign >= 0)) return poly;
  const result = [];
  let a = poly[poly.length - 1];
  for (const b of poly) {
    const inside = (b[axis] - bound) * sign >= 0;
    if (inside !== ((a[axis] - bound) * sign >= 0)) {
      const t = (bound - a[axis]) / (b[axis] - a[axis]);
      result.push([a[0] + t*(b[0]-a[0]), a[1] + t*(b[1]-a[1])]);
    }
    if (inside) result.push(b);
    a = b;
  }
  return result;
}

export function windowDamage(hit) {
  const { left, right, down, up, strength, speed, color, slide, seed } = hit;
  let state = ((seed|0) ^ Math.floor((seed % 1)*4294967296)) >>> 0;
  function rand() {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const positions = [], colors = [], indices = [];
  const shadow = [.004, .007, .011], glint = [.75, .89, .94];
  const tint = [color.r*.42+.15, color.g*.42+.21, color.b*.42+.24];
  function face(poly, rgb, opacity) {
    poly = clip(clip(poly,0,-left,1),0,right,-1);
    poly = clip(clip(poly,1,-down,1),1,up,-1);
    if (poly.length < 3) return;
    const start = positions.length/3;
    for (const [x,y] of poly) {
      positions.push(x,y,0);
      colors.push(...rgb,opacity);
    }
    // Keep all triangles front-facing so a single transparent pass suffices.
    const [ax,ay] = poly[0];
    for (let i=2; i<poly.length; i++) {
      const [bx,by] = poly[i-1], [cx,cy] = poly[i];
      const area = (bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
      if (area > 0) indices.push(start,start+i-1,start+i);
      if (area < 0) indices.push(start,start+i,start+i-1);
    }
  }
  // Narrow silver edge on the light-facing side, a dark seam on the other.
  function crack(a,b,w,alpha,taper=.73) {
    const dx=b[0]-a[0], dy=b[1]-a[1], length=Math.hypot(dx,dy);
    if (length < .0001) return;
    const k = w/length * (dx+dy < 0 ? -1 : 1);
    const offset = ([x,y],s) => [x-dy*k*s,y+dx*k*s];
    face([a,b,offset(b,taper),offset(a,1)], glint, alpha);
    face([a,b,offset(b,-taper*.83),offset(a,-.83)], shadow, alpha*.87);
  }

  const radius = Math.min(Math.hypot(left+right,down+up), .18 + 1.16*strength + Math.min(.43,speed*.009));
  const punch = Math.max(0,(strength-.46)/.54);
  const core = radius * (.043 + .26*punch);
  const drift = Math.tanh(slide/Math.max(4,speed))*.42;
  const count = 8 + Math.round(strength*13);
  const phase = rand()*Math.PI*2;
  const spokes = [];
  for (let i=0; i<count; i++) {
    const angle = phase + (i + .74*rand())*Math.PI*2/count;
    const at = (r,turn) => [r*(Math.cos(angle+turn)+drift), r*Math.sin(angle+turn)*.91];
    const start = core*(.59+.72*rand());
    const end = radius*(.53+.64*rand());
    const line = [at(start,0)];
    // Dense fractures near the crushed edge spread into longer, branching
    // cracks. The stations also give neighbouring cracks shared endpoints.
    for (const f of [.085,.23,.49,.73,1]) {
      line.push(at(start + (end-start)*f*(.87+.24*rand()), (rand()-.5)*.132));
    }
    spokes.push(line);
  }

  for (let i=0; i<count; i++) {
    const a = spokes[i], b = spokes[(i+1)%count];
    const chip = [a[0][0]*.53 + b[0][0]*.47, a[0][1]*.53 + b[0][1]*.47];
    const jag = .58+rand()*.77;
    chip[0]*=jag; chip[1]*=jag;
    const broken = punch > 0;
    const fill = broken ? shadow : tint;
    const opacity = broken ? .68+.31*Math.sqrt(punch) : .35+rand()*.36;
    face([[0,0],a[0],chip],fill,opacity);
    face([[0,0],chip,b[0]],fill,opacity);
    face([a[0],chip,a[1]],rand()<.4 ? glint : tint,.15+rand()*.46);
    face([chip,b[0],b[1]],rand()<.5 ? shadow : tint,.27+rand()*.48);
    crack(a[0],chip,.009+rand()*.012,.84);
    crack(chip,b[0],.01+rand()*.009,.75);

    for (let j=1;j<a.length;j++) {
      const width = (.004+.007*strength)*(1-.126*j);
      const alpha = .56+rand()*.35;
      crack(a[j-1],a[j],width,alpha,j===5 ? .05 : .8);
      if (j<4 && rand()<.97-.17*j) {
        const u=a[j], v=b[rand()<.24 ? j+1 : j];
        crack(u,v,width*.66,alpha*.88);
        if (rand()<.54) face([a[j-1],u,v],rand()<.5 ? tint : shadow,.08+rand()*.18);
      }
      if (j<5 && rand()<.38) {
        const turn = Math.atan2(a[j][1],a[j][0]) + (rand()<.5 ? 1 : -1)*(.35+rand()*.68);
        const len = radius*(.05+rand()*.17);
        crack(a[j],[a[j][0]+Math.cos(turn)*len,a[j][1]+Math.sin(turn)*len],width*.74,alpha,.04);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    vertexColors:true, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetUnits:-2,
  }));
  mesh.name = 'glass-fracture';
  return mesh;
}
