// A wall-local impact decal. All fragments lie in XY, +Z out of the wall.
// Colour facets suggest depth without cutting into the collision mesh.
import * as THREE from 'three';

export function wallScar({ strength, speed, slide = 0, color, seed, left, right, down, up }) {
  let state = (seed * 65537) >>> 0;
  const rand = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const noise = () => 2 * rand() - 1;
  const s = THREE.MathUtils.clamp(strength, 0, 1);
  const glide = Math.abs(slide) / Math.hypot(slide, Math.max(2, speed));
  const crush = s * (1 - .62 * glide);
  const radius = .085 + .56 * crush + .045 * Math.min(1, speed / 25);
  const wall = color.clone();
  const mix = (hex, amount) => wall.clone().lerp(new THREE.Color(hex), amount);
  const dust = mix(0xb29e86, .51), stone = mix(0xd3bfa6, .78);
  const char = mix(0x211e1b, .92), fissure = mix(0x141719, .98);
  const gouge = wall.clone().multiplyScalar(.39).lerp(fissure, .42 + crush*.42);
  const pos = [], rgb = [];

  // Clip convex fragments to the four edges. Clamping vertices independently
  // would turn truncated cracks into streaks running along the building corner.
  const bounds = [[0,-left,1], [0,right,-1], [1,-down,1], [1,up,-1]];
  function facet(points, tint, light = 1) {
    for (const [axis, edge, dir] of bounds) {
      if (!points.some(q => (q[axis]-edge)*dir < 0)) continue;
      const clipped = [];
      let a = points[points.length-1];
      for (const b of points) {
        const inside = (b[axis]-edge)*dir >= 0;
        if (inside !== ((a[axis]-edge)*dir >= 0)) {
          const t = (edge-a[axis])/(b[axis]-a[axis]);
          const p = [a[0] + t*(b[0]-a[0]), a[1] + t*(b[1]-a[1])];
          p[axis] = edge;
          clipped.push(p);
        }
        if (inside) clipped.push(b);
        a = b;
      }
      if (clipped.length < 3) return;
      points = clipped;
    }
    const a = points[0];
    for (let i=2; i<points.length; i++) {
      const b = points[i-1], c = points[i];
      const cross = (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
      if (Math.abs(cross) < 1e-9) continue;
      for (const v of cross > 0 ? [a,b,c] : [a,c,b]) {
        pos.push(v[0],v[1],0);
        rgb.push(light*tint.r,light*tint.g,light*tint.b);
      }
    }
  }

  // Parallel paint transfer and metal scuffs trail along the signed slide.
  const length = Math.min(5.6, Math.abs(slide)*(.092+.067*s));
  if (length > .08) {
    const run = Math.sign(slide)*length, slope = noise()*.045;
    const count = 3 + Math.floor(6*glide + 3*s);
    for (let i=0; i<count; i++) {
      const y = radius*(i/count-.5)*1.4;
      const w = (.009+.028*rand())*(1+s);
      const at = (t,h) => [run*t, y + slope*length*t + w*h];
      const start = i%3 ? -.025 : rand()*.25, end = .35+.65*rand();
      const mid = start + (end-start)*(.25+.35*rand());
      facet([at(start,0),at(mid,-1),at(end,noise()*.4),at(mid,.32)], i%3 ? gouge : dust);
      facet([at(start,0),at(mid,.32),at(end,0),at(mid,.78)], i%2 ? stone : char);
    }
  }

  // Offset, uneven rings form a chipped lip, a lit lower bevel and a
  // shadowed upper cut. Low-speed bumps only bruise the paint.
  const n = 10 + Math.floor(crush*9), rim = [], cut = [], core = [];
  const xScale = radius*(1.18+.48*glide), yScale = radius*(.86-.26*glide);
  const center = [noise()*.1*xScale,noise()*.09*yScale];
  const phase = rand()*Math.PI;
  for (let i=0; i<n; i++) {
    const a = phase + (i+.22*noise())*2*Math.PI/n;
    const radial = f => [xScale*Math.cos(a)*f,yScale*Math.sin(a)*f];
    const r = .78 + rand()*.46;
    rim.push(radial(r));
    cut.push(radial(r*(.61+.27*rand())));
    core.push(radial(r*(.24+.28*rand())));
  }
  for (let i=0; i<n; i++) {
    const j = (i+1)%n;
    const lit = .69 - .4*rim[i][1]/yScale + .12*noise();
    facet([rim[i],rim[j],cut[j]],rand()<.6 ? dust : wall,.72+.29*rand());
    facet([rim[i],cut[j],cut[i]],rand()<.36 ? stone : dust,.8+.2*noise());
    facet([cut[i],cut[j],core[j]],crush>.22 ? stone : dust,lit);
    facet([cut[i],core[j],core[i]],crush>.22 ? char : gouge,lit);
    facet([core[i],core[j],center],gouge,.78+.23*noise());
  }

  // Taper each segment of the fracture and occasionally split at a kink.
  function crack(a, angle, reach, width, steps, branch) {
    let prev = a;
    for (let i=0; i<steps; i++) {
      const h = angle + noise()*.53, l = reach*(.58+.84*rand())/steps;
      const x = Math.cos(h), y = Math.sin(h);
      const b = [a[0]+x*l,a[1]+y*l];
      const edge = [a[0]-y*width*(1-i/steps),a[1]+x*width*(1-i/steps)];
      facet([a,prev,edge],fissure);
      const tip = [b[0]-y*width*(1-(i+1)/steps),b[1]+x*width*(1-(i+1)/steps)];
      facet([a,b,tip,edge],fissure);
      if (branch && i===1 && rand()<.67) crack(b,h+(rand()<.5?-.92:.92),reach*.47,width*.48,3,false);
      prev = tip;
      a = b;
    }
  }
  const cracks = Math.floor(crush*8.7);
  for (let i=0; i<cracks; i++) {
    const a = rim[Math.floor((i+.8*rand())*n/cracks)];
    crack(a,Math.atan2(a[1],a[0]),radius*(.65+1.75*rand()),.012+.031*crush,5,crush>.4);
  }
  for (let i=0; i<5+crush*21; i++) {
    const [x,y] = rim[Math.floor(rand()*n)], distance = 1.05+.58*rand();
    const a = x*distance,b = y*distance,r = radius*(.015+.088*rand());
    facet([[a-r,b],[a+.5*r,b+r],[a+r,b-r]],i%3 ? dust : char);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geometry.computeVertexNormals();
  const material = new THREE.MeshLambertMaterial({ vertexColors:true, flatShading:true,
    polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2, depthWrite:false });
  const mesh = new THREE.Mesh(geometry,material);
  mesh.name = 'wall-scar';
  mesh.renderOrder = 2;
  mesh.receiveShadow = true;
  return mesh;
}
