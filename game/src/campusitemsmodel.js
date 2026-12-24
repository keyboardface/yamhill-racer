// Instanced campus props. One mesh per type per tile. Only instances within 250 m
// are copied into the mesh, and only after the camera has moved.
import { nightAttribute, addLampPools } from './nightlights.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { campusGarden, campusGardenGeometries } from './campusgarden.js';
import { campusLife, campusLifeGeometries } from './campuslife.js';
import { placeCampusItems } from './campusitems.js';

export const CAMPUS_ITEM_R = 250;
const MOVE2 = 30 * 30;
const up = new THREE.Vector3(0, 1, 0);
const q = new THREE.Quaternion();
const pos = new THREE.Vector3();
const scl = new THREE.Vector3(1, 1, 1);
const m4 = new THREE.Matrix4();

function paint(g, hex) {
  g = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(hex), a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return nightAttribute(g);
}
const lit = (g, hex) => { g = paint(g, hex); g.attributes.nightStart.array.fill(.15); return g; };
const pole = (r0, r1, h, hex) => { const g = new THREE.CylinderGeometry(r0, r1, h, 6); g.translate(0, h / 2, 0); return paint(g, hex); };
const box = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, hex); };

export function campusItemGeometries() {
  const discHead = new THREE.CylinderGeometry(0.55, 0.55, 0.06, 8); discHead.translate(0, 3.25, 0);
  const discNeck = new THREE.CylinderGeometry(0.08, 0.12, 0.16, 6); discNeck.translate(0, 3.12, 0);
  const disc = mergeGeometries([pole(0.06, 0.08, 3.2, 0xb7bcc2), paint(discHead, 0xd5d8dc), lit(discNeck, 0xf0d48a)]);
  const globe = new THREE.SphereGeometry(0.28, 8, 6); globe.translate(0, 2.55, 0);
  const globeMesh = mergeGeometries([pole(0.045, 0.06, 2.4, 0x2a2c30), lit(globe, 0xf4f1ea)]);
  const lantern = new THREE.BoxGeometry(0.32, 0.42, 0.32); lantern.translate(0, 3.5, 0);
  const lanternMesh = mergeGeometries([pole(0.04, 0.05, 3.3, 0xf2f0ea), lit(lantern, 0xf6e7b0)]);
  const bench = mergeGeometries([
    box(1.5, 0.08, 0.42, 0, 0.48, 0, 0x4a4e52),
    box(1.5, 0.32, 0.06, 0, 0.72, -0.16, 0x4a4e52),
    box(0.08, 0.48, 0.4, -0.65, 0.24, 0, 0x3a3c40),
    box(0.08, 0.48, 0.4, 0.65, 0.24, 0, 0x3a3c40),
  ]);
  const sign = mergeGeometries([pole(0.04, 0.05, 1.7, 0x3a3c40), box(0.9, 0.45, 0.06, 0, 1.85, 0, 0xffffff)]);
  const fence = mergeGeometries([
    box(0.08, 0.9, 0.08, -1.0, 0.45, 0, 0x6d5128),
    box(0.08, 0.9, 0.08, 1.0, 0.45, 0, 0x6d5128),
    box(2.1, 0.07, 0.05, 0, 0.72, 0, 0x8a6840),
    box(2.1, 0.07, 0.05, 0, 0.38, 0, 0x8a6840),
  ]);
  const hedge = box(2.2, 0.85, 0.7, 0, 0.42, 0, 0x2f6a34);
  const canopy = new THREE.SphereGeometry(0.85, 7, 5); canopy.translate(0, 2.15, 0);
  const tree = mergeGeometries([pole(0.08, 0.12, 1.3, 0x5a4030), paint(canopy, 0x3d7a3a)]);
  const bollard = box(0.18, 0.55, 0.18, 0, 0.28, 0, 0x2a2c30);
  return { disc, globe: globeMesh, lantern: lanternMesh, bench, sign, fence, hedge, tree, bollard };
}

// Track-side pennants. The two faces share a sun and mountain motif.
function bannerLamp() {
  const navy = 0x183e48, gold = 0xffba45, iron = 0x283b41;
  const parts = [
    pole(.055, .095, 4.8, iron), pole(.12, .17, .6, iron),
    box(1.38, .065, .08, .55, 4.57, 0, iron),
    box(1, 2, .045, .65, 3.52, 0, navy),
    box(1, .11, .055, .65, 2.59, 0, gold),
    box(1, .05, .055, .65, 4.42, 0, gold),
    lit(new THREE.CylinderGeometry(.22,.15,.42,6).translate(0,4.98,0),0xffe8bc),
    paint(new THREE.ConeGeometry(.32,.22,6).translate(0,5.3,0),iron),
    paint(new THREE.CylinderGeometry(.26,.26,.066,12).rotateX(Math.PI/2).translate(.65,3.91,0),gold),
  ];
  for (const [x,y,w,h,col,d] of [[.51,3.17,.36,.52,0xfff5d8,.08],[.84,3.08,.31,.36,0x6cb4a1,.1]]) {
    parts.push(paint(new THREE.CylinderGeometry(w,w,d,3).rotateX(-Math.PI/2).scale(1,h/w,1).translate(x,y,0),col));
  }
  return mergeGeometries(parts);
}

function writeYaw(buf, i, x, y, z, yaw, scale) {
  q.setFromAxisAngle(up, yaw);
  m4.compose(pos.set(x, y, z), q, scl.setScalar(scale));
  m4.toArray(buf, i * 16);
}

const ORDER = ['disc', 'globe', 'lantern', 'bench', 'sign', 'fence', 'hedge', 'tree', 'bollard'];
const KEY = { disc: 'discs', globe: 'globes', lantern: 'lanterns', bench: 'benches', sign: 'signs', fence: 'fences', hedge: 'hedges', tree: 'trees', bollard: 'bollards' };

export function* addCampusItems(group, lods, td, geos, mat) {
  const placed = placeCampusItems({ paths: td.sourcePaths, buildings: td.buildings });
  const yAt = (x, z) => td.terrainAt(x, z);
  const types = [];
  // Only allocate these models when the campus streams in. The tile owns them
  // and world.dispose releases them with the rest of its unshared geometry.
  let local = {};
  if (td.tx === 0 && td.tz === 0) {
    const life = campusLife(td);
    const obstacles = Object.values(life).flat();
    const banner = [136, 105, 80, 55, 30].map(z => ({ x: -485.6 - .016 * z, z, yaw: 0 }))
      .filter(p => !obstacles.some(it => Math.hypot(it.x - p.x, it.z - p.z) < 3));
    Object.assign(placed, life, { banner });
    local = { ...campusLifeGeometries(), banner: bannerLamp() };
    yield 'campus-life';
    Object.assign(placed, campusGarden(td, placed));
    Object.assign(local, campusGardenGeometries());
    yield 'campus-garden';
  }
  for (const name of [...ORDER, ...Object.keys(local)]) {
    // Fixed campus props are listed globally; only their owning tile may build them.
    // Sampling another tile's clamped terrain used to leave duplicate lamps/signs in the air.
    const items = placed[KEY[name] || name].filter(it =>
      it.x >= td.x0 && it.x < td.x0 + 2000 && it.z >= td.z0 && it.z < td.z0 + 2000);
    if (!items.length) continue;
    if (['disc', 'globe', 'lantern', 'banner'].includes(name)) addLampPools(group, items, (x, z) => (td.heightAt || td.terrainAt)(x, z));
    const src = new Float32Array(items.length * 16), xz = new Float32Array(items.length * 2);
    const col = name === 'sign' ? new Float32Array(items.length * 3) : null;
    items.forEach((it, i) => {
      xz[i * 2] = it.x; xz[i * 2 + 1] = it.z;
      writeYaw(src, i, it.x, yAt(it.x, it.z), it.z, it.yaw || 0, it.scale ?? 1);
      if (col) { col[i * 3] = it.color[0]; col[i * 3 + 1] = it.color[1]; col[i * 3 + 2] = it.color[2]; }
    });
    const mesh = new THREE.InstancedMesh(geos[name] || nightAttribute(local[name]), mat, items.length);
    mesh.name = 'campus:' + name; mesh.count = 0; mesh.visible = false;
    mesh.frustumCulled = false;
    const small = name === 'tufts' || name === 'wildflowers';
    mesh.castShadow = !small && !!local[name];
    mesh.receiveShadow = true;
    if (col) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(items.length * 3), 3);
    group.add(mesh);
    types.push({ mesh, src, xz, n: items.length, col, radius: small ? .44 : 1 });
  }
  if (types.length) lods.push({ x: Infinity, z: Infinity, types });
  yield 'campus-items';
}

// r: Settings → Graphics shortens it (world.js setDetail)
export function showCampusItems(lods, cam, r = CAMPUS_ITEM_R) {
  const r2 = r * r;
  for (const tile of lods) {
    const dx = tile.x - cam.x, dz = tile.z - cam.z;
    if (dx * dx + dz * dz < MOVE2) continue;
    tile.x = cam.x; tile.z = cam.z;
    for (const t of tile.types) {
      const cutoff = r2 * t.radius * t.radius;
      let n = 0;
      const dst = t.mesh.instanceMatrix.array;
      const cd = t.col ? t.mesh.instanceColor.array : null;
      for (let i = 0; i < t.n; i++) {
        const ox = t.xz[i * 2] - cam.x, oz = t.xz[i * 2 + 1] - cam.z;
        if (ox * ox + oz * oz > cutoff) continue;
        dst.set(t.src.subarray(i * 16, i * 16 + 16), n * 16);
        if (cd) cd.set(t.col.subarray(i * 3, i * 3 + 3), n * 3);
        n++;
      }
      t.mesh.count = n; t.mesh.visible = n > 0; t.mesh.instanceMatrix.needsUpdate = true;
      if (cd) t.mesh.instanceColor.needsUpdate = true;
    }
  }
}
