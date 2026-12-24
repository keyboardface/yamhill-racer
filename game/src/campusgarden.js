// Decorative planting along the campus drive. Reused models and stable positions
// let the campus prop batches handle distance, tile reloads and graphics settings.
import * as THREE from 'three';
import { ENTRANCE } from './campus.js';
import { hash } from './townbuild.js';

export function campusGardenGeometries() {
  const points = [], colors = [], color = new THREE.Color();
  function vertex(x, y, z, hex) {
    points.push(x, y, z);
    color.setHex(hex);
    colors.push(color.r, color.g, color.b);
  }
  function crown(x, y, z, width, height, base, tips) {
    const p = sphere.attributes.position;
    for (let i = 0; i < p.count; i++) {
      vertex(x + width * p.getX(i), y + height * p.getY(i), z + width * p.getZ(i), p.getY(i) > 0 ? tips : base);
    }
  }
  function finish() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    points.length = colors.length = 0;
    return g;
  }
  const sphere = new THREE.IcosahedronGeometry(1);
  const trunk = new THREE.CylinderGeometry(.1, .19, 3.8, 6, 1, true).toNonIndexed().attributes.position;
  for (let i = 0; i < trunk.count; i++) vertex(trunk.getX(i), trunk.getY(i) + 1.65, trunk.getZ(i), 0x684737);
  crown(-.95, 3.5, -.18, 1.78, 1.53, 0x285334, 0x85ac43);
  crown(1.1, 3.78, .45, 1.54, 1.68, 0x366433, 0xa7c44a);
  crown(.08, 4.9, -.4, 1.97, 1.95, 0x427336, 0xb4cb56);
  const maples = finish();
  // Low, spreading ornamental trees on either side of the entrance terrace.
  // A broad crown on a clear stem keeps the view through to the steps open.
  for (let i = 0; i < trunk.count; i++) vertex(trunk.getX(i) * .68, trunk.getY(i) * .67 + 1, trunk.getZ(i) * .68, 0x583f2e);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * .4;
    crown(.91 * Math.sin(a), 2.27 + .08 * Math.sin(2 * a), .91 * Math.cos(a), 1.16, .86, 0x304929, 0x849444);
  }
  crown(0, 2.69, 0, 1.36, .98, 0x475922, 0xa7af59);
  const ornamentals = finish();
  crown(0, .28, 0, .85, .62, 0x173d2d, 0x619346);
  const shrubs = finish();

  // Splayed blades, with a dark root and sunlit tip. Two windings for the
  // single-sided prop material, no transparent cutouts or extra shader.
  function blade(x, z, angle, reach, h, width, tip) {
    const a = Math.sin(angle), b = Math.cos(angle);
    for (const side of [-1, 1]) {
      vertex(x + a * width * side, -.08, z - b * width * side, 0x2b5029);
      vertex(x - a * width * side, -.08, z + b * width * side, 0x2b5029);
      vertex(x + b * reach, h, z + a * reach, tip);
    }
  }
  for (let i = 0; i < 7; i++) blade(0, 0, 2.4 * i, .14 + .12 * (i % 3), .42 - .05 * i, .085, i % 2 ? 0xb8c85b : 0x82ae45);
  const tufts = finish();
  for (const [x, z, h, petal] of [[-.24, 0, .41, 0xffbd25], [.12, .21, .34, 0xfff6dd], [.19, -.16, .52, 0xff6554]]) {
    const angle = Math.atan2(z, x);
    // A three-sided stalk stays visible from all approach angles.
    const stalk = (i, y) => vertex(x + .022 * Math.cos(i * 2.0944), y, z + .022 * Math.sin(i * 2.0944), 0x61812c);
    for (let i = 0; i < 3; i++) {
      stalk(i, -.06); stalk(i, h); stalk(i + 1, h);
      stalk(i, -.06); stalk(i + 1, h); stalk(i + 1, -.06);
    }
    blade(x, z, angle + 1, .21, .32, .14, 0x83a042);
    // A tilted five-petal cup, visible from a low driving camera.
    const edge = a => [x + .145 * Math.cos(a), h + .09 * Math.cos(a - angle), z + .145 * Math.sin(a)];
    for (let i = 0; i < 5; i++) {
      vertex(...edge(i * Math.PI * .4), petal);
      vertex(x, h + .035, z, 0xffdb4e);
      vertex(...edge((i + 1) * Math.PI * .4), petal);
    }
  }
  return { maples, ornamentals, shrubs, tufts, wildflowers: finish() };
}

export function campusGarden(td, placed) {
  if (td.tx !== 0 || td.tz !== 0) return {};
  const maples = [], shrubs = [], tufts = [], wildflowers = [];
  const props = Object.values(placed).flat().filter(p => p.x > -575 && p.x < -455 && p.z < 440);
  const random = hash(-476, 146);
  function plant(items, x, z, scale, radius) {
    if (props.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < (2 + radius) ** 2)) return;
    items.push({ x, z, yaw: random() * 2 * Math.PI, scale });
  }

  // Follow the two verges, leaving the road and side paths bare. Group the
  // flowers in drifts between clipped shrubs rather than continuous stripes.
  function bed(x, z, dx, dz, length, side, start = 0) {
    for (let i = start; i < length; i += 1.07) {
      const bloom = Math.sin(i * .29 + side) > -.15;
      const offset = side * ((bloom ? .42 : 1) + random() * .4);
      plant(bloom ? wildflowers : shrubs, x + i * dx + dz * offset, z + i * dz - dx * offset,
        .86 + random() * .41, bloom ? .49 : .85);
      if (random() < .65) plant(tufts, x + i * dx, z + i * dz, .65 + random() * .67, .42);
    }
  }
  const { at, U, N } = ENTRANCE;
  for (const side of [-1, 1]) {
    bed(-477.35 + side * 7.35, -80, 0, 1, side < 0 ? 52 : 74, side);
    const runs = side < 0 ? [[7, 238]] : [[7, 14], [29, 122], [137, 238]];
    for (const [start, end] of runs) bed(-476.45 + side * 7.25, 0, -.016, 1, end, side, start);

    bed(at[0] + U[0] * side * 11 + N[0] * 3, at[1] + U[1] * side * 11 + N[1] * 3, U[0] * side, U[1] * side, 23, -side);
  }
  bed(-495.45, 300.5, -.95, .31, 59, 1); // south verge of the bend by Main
  for (const [x, z, size] of [[-491, 135, 1.15], [-466, 94, 1.18], [-466, 73, 1.3],
    [-467, 52, 1.08], [-466, 33, 1.24], [-487, 56, .91], [-489, -47, 1.2], [-489, 181, .91],
    [-491, 213, 1.15], [-491, 231, 1.25], [-509, 310, 1.1]]) {
    plant(maples, x, z, size, 2.5);
  }
  // The wings are set back six metres from the entrance. Follow the
  // foundations, leaving a gap at the steps, flags and curved east path.
  const ornamentals = [];
  function front(items, u, n, scale, radius) {
    plant(items, at[0] + U[0] * u + N[0] * n, at[1] + U[1] * u + N[1] * n, scale, radius);
  }
  for (const s of [-1, 1]) {
    front(ornamentals, 9.6 * s, 7, 1.08, 2.1);
    front(ornamentals, 9.6 * s, s < 0 ? 12.7 : 13.6, .79, 2.1);
    for (let u = 5; u < 13; u += 1.25) front(shrubs, s * u, 1.85, 1.16 + .27 * random(), .85);
    for (let u = 16.6; u < 47; u += 4.8) {
      front(shrubs, s * u, -2.8, 1.2 + .6 * random(), .85);
      front(shrubs, s * (u + 1.6), -3.1, .86 + .38 * random(), .85);
      front(tufts, s * (u + 2.8), -3.3, 1.35, .42);
    }
  }
  // Larson Hall: flank the entry walk, then follow the slope down to
  // the exposed brick footing. Keep the drive and service doors clear.
  for (const [u,v,size] of [[-17,-8.6,1.2],[-18,-8.2,.72],[-17,3.6,1.1],[-17.6,5,1.5],
    [-17.1,6.7,1.35],[-14,11,1.5],[-11,11,1.4],[-9,11.5,1.6],[-7.8,11.4,1.1],
    [17,-6,1.1],[17,-4.6,.8],[17,3.2,1],[17,6.9,1.2]]) {
    const x = -459.7 + .266*u - .964*v, z = 439 + .964*u + .266*v;
    plant(shrubs, x, z, size, .85);
    plant(wildflowers, x + .42, z - .92, .84, .49);
  }
  return { maples, ornamentals, shrubs, tufts, wildflowers };
}
