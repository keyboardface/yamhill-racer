// Cosmetic damage on the actual near building surfaces. Their vertices are
// world-space non-indexed triangles, including the worker-built town blocks.
import * as THREE from 'three';
import { createBuildingDebris } from './buildingdebris.js';
import { wallScar } from './wallscars.js';
import { windowDamage } from './windowdamage.js';

const MAX_MARKS = 48;
const clamp = THREE.MathUtils.clamp;

function* buildings(world,x,z) {
  for (const view of world.views.values()) {
    const {td} = view;
    if (view.simple || x<td.x0-5 || z<td.z0-5 || x>td.x0+2005 || z>td.z0+2005) continue;
    yield* view.solids;
    for (const cell of view.buildingLods) {
      if (Math.abs(x-cell.cx)<250 && Math.abs(z-cell.cz)<250) yield cell.near;
    }
    for (const lod of view.campusLods) if (lod.near.isMesh) yield lod.near;
  }
}

// Find vertical facade rectangles at the point of impact. A car nose may
// strike brick below the sill while its hood also takes out the window.
export function impactSurfaces(meshes,hit) {
  const {x,y,z,nx,nz,strength,ground} = hit;
  let wall = null, backing = null;
  const windows = [];
  const reach = .16 + strength * 1.45;
  for (const mesh of meshes) {
    const g = mesh.geometry;
    if (!g?.attributes.nightStart || g.index) continue;
    const {position,normal,color,nightStart} = g.attributes;
    const a = position.array;
    for (let i=0; i<position.count; i+=3) {
      const j = i*3;
      const bottom = Math.min(a[j+1],a[j+4],a[j+7]), top = Math.max(a[j+1],a[j+4],a[j+7]);
      if (top<y-reach || bottom>y+reach || top-bottom<.24 || Math.abs(normal.getY(i))>.01) continue;
      const u = normal.getX(i), v = normal.getZ(i), length = Math.hypot(u,v);
      if (u*nx+v*nz<.68) continue;
      const ux = u/length, uz = v/length;
      const depth = (a[j]-x)*ux+(a[j+2]-z)*uz;
      if (depth<-.25 || depth>.55) continue;
      const s0 = (a[j]-x)*uz-(a[j+2]-z)*ux;
      const s1 = (a[j+3]-x)*uz-(a[j+5]-z)*ux;
      const s2 = (a[j+6]-x)*uz-(a[j+8]-z)*ux;
      const l = Math.min(s0,s1,s2), r = Math.max(s0,s1,s2);
      if (l>reach || r< -reach || r-l<.24) continue;
      const light = nightStart.getX(i);
      const glass = light===-2 || (light>=0 && color.getZ(i)>color.getX(i)*.8);
      const distance = Math.hypot(Math.max(l,-r,0), Math.max(bottom-y,y-top,0));
      if (distance>(glass ? reach : .06)) continue;
      const lo = Math.max(bottom,ground);
      if (top-lo<.18) continue;
      const s = clamp(0,l+.08,r-.08), h = clamp(y,lo+.08,top-.08);
      const rect = { ...hit, x:x+depth*ux+s*uz, y:h, z:z+depth*uz-s*ux,
        nx:ux,nz:uz, left:s-l,right:r-s,down:h-lo,up:top-h,
        color:new THREE.Color(color.getX(i),color.getY(i),color.getZ(i)),
        glass,depth,distance };
      if (glass) {
        // Each rectangular pane has two triangles with the same bounds.
        if (!windows.some(w=>Math.abs(w.x-rect.x)<.02 && Math.abs(w.y-rect.y)<.02 && Math.abs(w.z-rect.z)<.02))
          windows.push(rect);
      } else {
        if (!wall || depth>wall.depth) wall = rect;
        if (lo<=ground+.1 && (!backing || depth>backing.depth)) backing = rect;
      }
    }
  }
  windows.sort((a,b)=>a.distance-b.distance || b.depth-a.depth);
  const direct = windows[0]?.distance<.08 && (!wall || windows[0].depth>wall.depth);
  const result = direct || !wall ? [] : [wall];
  if (direct && backing && strength>.4) {
    // The bumper is below the contact centre. A strike near a low sill
    // can crush both the glazing and the exposed wall at the base.
    const sill = windows[0].y-windows[0].down;
    const bottom = backing.y-backing.down;
    if (sill-bottom>.26 && y-sill<.65*strength) {
      const h = Math.max(bottom+.12,sill-.22);
      result.push({...backing,y:h,up:sill-h,down:h-bottom,strength:strength*.78});
    }
  }
  for (const pane of windows.slice(0,1+Math.floor(strength*3))) {
    if (pane.distance>.08 && strength<.2) continue;
    pane.strength *= 1 - .7*pane.distance/reach;
    result.push(pane);
  }
  return result;
}

export function createBuildingDamage(world,vehicles) {
  const group = new THREE.Group(), debris = createBuildingDebris();
  group.name = 'Building damage';
  group.add(debris.group);
  world.group.add(group);
  const marks = [];
  let pending, time = 0, last, serial = 0;
  world.onBuildingImpact = (v,x,y,z,nx,nz,speed,slide) => {
    if (v!==vehicles.current || (speed<3 && Math.abs(slide)<6) || pending?.speed>=speed) return;
    pending = {x,y,z,nx,nz,speed,slide,kind:v.kind};
  };
  function remove(i) {
    const [{mesh}] = marks.splice(i,1);
    group.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  function mark(hit) {
    const i = marks.findIndex(({hit:h})=>h.glass===hit.glass && h.nx*hit.nx+h.nz*hit.nz>.94 &&
      Math.hypot(h.x-hit.x,h.y-hit.y,h.z-hit.z)<(hit.glass ? .3 : .55));
    if (i>=0) {
      const old = marks[i].hit;
      hit.strength = Math.min(1, Math.max(hit.strength,old.strength)+Math.min(hit.strength,old.strength)*.35);
      hit.seed = old.seed;
      remove(i);
    } else hit.seed = ++serial;
    const mesh = hit.glass ? windowDamage(hit) : wallScar(hit);
    mesh.name = hit.glass ? 'Broken window' : 'Impact scar';
    mesh.rotation.y = Math.atan2(hit.nx,hit.nz);
    mesh.position.set(hit.x+hit.nx*.009,hit.y,hit.z+hit.nz*.009);
    group.add(mesh);
    marks.push({mesh,hit});
    if (marks.length>MAX_MARKS) remove(0);
  }
  function impact(hit) {
    if (last && time-last.time<.35 && Math.hypot(hit.x-last.x,hit.y-last.y,hit.z-last.z)<2.5) return;
    last = {...hit,time};
    hit.ground = world.terrainAt(hit.x,hit.z);
    hit.strength = clamp((hit.speed-2)/(hit.kind==='bike'?54:hit.kind==='jet'?20:36),.04,1);
    const faces = impactSurfaces(buildings(world,hit.x,hit.z),hit);
    for (const face of faces) mark(face);
    if (faces.length) debris.burst(faces[0]);
    const pane = faces.find(f=>f.glass);
    if (pane && pane!==faces[0]) debris.burst(pane);
  }
  function update(dt,home) {
    group.visible = home;
    if (home && dt>0) {
      time += dt;
      debris.update(dt);
      if (pending) impact(pending);
      const p = vehicles.current.pos;
      for (const {mesh,hit} of marks) mesh.visible = Math.hypot(hit.x-p.x,hit.y-p.y,hit.z-p.z)<140 && world.loadedAt(hit.x,hit.z);
    }
    pending = null;
  }
  function breach(hole,speed,slide) {
    const {x,y,z,nx,nz,width,height} = hole;
    const overlaps = h => Math.abs((h.x-x)*nx+(h.z-z)*nz)<.8 &&
      Math.abs((h.x-x)*nz-(h.z-z)*nx)<width/2+.7 && h.y<y+height+.7;
    if (pending && overlaps(pending)) pending = null;
    for (let i=marks.length-1;i>=0;i--) if (overlaps(marks[i].hit)) remove(i);
    const hit = {x,y:y+1,z,nx,nz,ground:y,speed,slide,strength:1,
      glass:false,color:new THREE.Color(0xb59d82)};
    const faces = impactSurfaces(buildings(world,x,z),hit);
    debris.burst(faces.find(f=>!f.glass) || hit);
    const pane = faces.find(f=>f.glass);
    debris.burst({...(pane || hit),nx:-nx,nz:-nz});
  }
  return {group,update,breach};
}
