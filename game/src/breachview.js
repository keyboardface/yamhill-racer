// Keep the original streamed meshes available for races and vehicle changes.
import { createBreaches, breachKey } from './wallbreach.js';
import { cutOpenings } from './breachcut.js';
import { breachInterior } from './breachinterior.js';
import { inPoly } from './campus.js';

function install(view,holes,ground) {
  const originals = new Map(), interiors = [];
  function cut(mesh) {
    if (!mesh?.isMesh || originals.has(mesh)) return;
    const next = cutOpenings(mesh.geometry,holes);
    if (!next) return;
    originals.set(mesh,mesh.geometry);
    mesh.geometry = next;
  }
  view.solids.forEach(cut);
  for (const lod of [...view.buildingLods,...view.campusLods]) {
    if (!holes.some(h=>Math.abs(h.x-lod.cx)<250 && Math.abs(h.z-lod.cz)<250)) continue;
    cut(lod.near);
    if (lod.near.isMesh) cut(lod.near.getObjectByName("Shop signs"));
    cut(lod.far);
  }
  for (const key of new Set(holes.map(h=>h.key))) {
    const group = holes.filter(h=>h.key===key);
    const mesh = breachInterior(group[0].b,group,ground);
    view.detail.add(mesh);
    interiors.push(mesh);
  }
  return {holes,remove(live) {
    // world.js already disposes the geometry in the scene on tile eviction.
    for (const [mesh,original] of originals) {
      if (live) {
        mesh.geometry.dispose();
        mesh.geometry = original;
      } else original.dispose();
    }
    for (const mesh of interiors) {
      mesh.removeFromParent();
      if (live) mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }};
}

export function createBreachView(world,damage) {
  const physics = createBreaches(world), installed = new Map();
  let active = false, dirty = false, version = -1;
  world.onBreach = (v,hole,speed,slide) => {
    dirty = true;
    damage.breach(hole,speed,slide);
  };
  function enable(on) {
    if (active===on) return;
    active = on;
    world.breaches = on ? physics : null;
    dirty = true;
  }
  function update() {
    if (!installed.size && (!active || !physics.holes.length)) return;
    if (!dirty && version===world.viewsVersion()) return;
    version = world.viewsVersion();
    dirty = false;
    const live = new Set(world.views.values());
    for (const [view,state] of installed) if (!live.has(view)) {
      state.remove(false);
      installed.delete(view);
    }
    for (const view of live) {
      if (view.simple) continue;
      const {x0,z0,buildings} = view.td;
      const holes = active ? physics.holes.filter(h=>
        h.x>x0-250 && h.x<x0+2250 && h.z>z0-250 && h.z<z0+2250 &&
        (buildings.includes(h.b) || buildings.some(b=>b.pts && breachKey(b)===h.key))) : [];
      const old = installed.get(view);
      if (old && old.holes.length===holes.length && holes.every((h,i)=>old.holes[i]===h)) continue;
      old?.remove(true);
      installed.delete(view);
      if (holes.length) installed.set(view,install(view,holes,(x,z)=>world.terrainAt(x,z)));
    }
  }
  // Keep the chase camera under the lintel and on the driver's side of
  // intact walls. A clear sight line through a hole keeps its usual length.
  function clampCamera(cam,p) {
    if (!active) return;
    const dx=cam.x-p.x, dz=cam.z-p.z, length=Math.hypot(dx,dz);
    let limit=1;
    for (const h of physics.holes) {
      if (p.y>h.y+h.height || Math.hypot(p.x-h.x,p.z-h.z)>100) continue;
      const pts=h.b.pts;
      if (inPoly(pts,p.x,p.z) || inPoly(pts,cam.x,cam.z)) cam.y=Math.min(cam.y,h.y+h.height-.35);
      for (let i=0;i<pts.length;i++) {
        const [x,z]=pts[i], [a,b]=pts[(i+1)%pts.length];
        const ex=a-x, ez=b-z, det=dx*ez-dz*ex;
        if (Math.abs(det)<1e-6) continue;
        const t=((x-p.x)*ez-(z-p.z)*ex)/det, u=((x-p.x)*dz-(z-p.z)*dx)/det;
        if (t<0 || t>limit || u<0 || u>1) continue;
        const hole=physics.holes.find(o=>o.key===h.key &&
          Math.hypot(p.x+t*dx-o.x,p.z+t*dz-o.z)<o.width/2-.2);
        if (hole) cam.y=Math.min(cam.y,hole.y+hole.height-.35);
        else limit=Math.max(0,t-.25/length);
      }
    }
    if (limit<1) { cam.x=p.x+dx*limit; cam.z=p.z+dz*limit; }
  }
  return {enable,update,clampCamera};
}
