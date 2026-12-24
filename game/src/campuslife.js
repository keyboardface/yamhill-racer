// Small scenes along the central drive. Local +Z faces the road. These are
// visual props only, using the same distance limit as the campus lamps.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function campusLife(td) {
  if (td.x0 !== -1000 || td.z0 !== -1000) return {};
  return {
    satchelBench: [{ x: -486.7, z: 127.6, yaw: 1.22 }, { x: -488, z: 165, yaw: 1.55 }],
    campusBike: [{ x: -486.4, z: 125, yaw: 1.28 }, { x: -488, z: 167.6, yaw: 1.33 }],
    wayfinder: [{ x: -469, z: 120, yaw: -.44 }],
    coupe: [{ x: -465, z: 101, yaw: -1.04 }, { x: -465, z: 112, yaw: 2.1 }],
    wagon: [{ x: -465, z: 105, yaw: 2.1 }],
  };
}

const steel = 0x26363b, rubber = 0x181e24, chrome = 0xc3cdd2, ivory = 0xfff5cf;
function model(draw) {
  const parts = [];
  function add(geo, hex, x, y, z) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.translate(x, y, z);
    g.deleteAttribute('uv');
    const colors = new Float32Array(g.attributes.position.count * 3), color = new THREE.Color(hex);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(g);
  }
  function box(color, x, y, z, w, h, d, angle = 0) {
    add(new THREE.BoxGeometry(w, h, d).rotateZ(angle), color, x, y, z);
  }
  draw(box, add);
  return mergeGeometries(parts);
}

function bench(box) {
  for (const x of [-.78, .78]) {
    box(steel, x, .17, 0, .08, .61, .43);
    box(steel, x, .69, -.23, .06, .59, .07);
    box(steel, x, .59, .16, .05, .26, .05);
    box(steel, x, .73, 0, .07, .05, .43);
  }
  for (let i = 0; i < 3; i++) {
    const cedar = i === 1 ? 0xa65730 : 0xc57841;
    box(cedar, 0, .48, -.17 + i * .17, 1.92, .065, .15);
    box(cedar, 0, .65 + i * .15, -.18, 1.92, .13, .055);
  }
  // Canvas pack with a flap, straps and brass clasps.
  box(0x19475b, -.41, .73, 0, .37, .44, .22);
  box(0x337991, -.41, .89, .02, .39, .16, .25);
  box(0x22657a, -.41, .63, .13, .29, .15, .075);
  for (const x of [-.52, -.3]) {
    box(0x69391f, x, .84, .15, .036, .26, .035);
    box(0xfcc451, x, .77, .18, .056, .05, .025);
  }
}

function bicycle(box, add) {
  const orange = 0xff5a17;
  for (const x of [-.57, .57]) {
    add(new THREE.TorusGeometry(.32, .033, 5, 16), rubber, x, .33, 0);
    for (let i = 0; i < 5; i++) box(chrome, x, .33, 0, .604, .009, .009, i * Math.PI / 5);
  }
  function tube(a, b, col = orange) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    box(col, a[0] + dx / 2, a[1] + dy / 2, 0, Math.hypot(dx, dy), .042, .045, Math.atan2(dy, dx));
  }
  const rear = [-.57, .33], crank = [-.1, .3], seat = [-.24, .92], stem = [.39, .92];
  tube(rear, crank); tube(rear, seat); tube(seat, crank); tube(crank, stem); tube(seat, stem);
  tube([.57, .33], [.35, 1.07], steel);
  box(rubber, -.24, .95, 0, .24, .062, .14);
  box(steel, .35, 1.07, 0, .042, .042, .56);
  box(steel, -.1, .17, 0, .026, .36, .026, -.5);
  box(rubber, -.1, .3, 0, .12, .12, .18);
}

function sign(box, add) {
  const pine = 0x124635, gold = 0xf0b953;
  for (const x of [-1.24, 1.24]) {
    box(steel, x, 1.15, 0, .175, 2.65, .175);
    box(0xb59b7a, x, .17, 0, .4, .64, .4);
  }
  box(pine, 0, 1.68, .13, 3.34, 1.49, .18);
  box(gold, 0, 2.43, .14, 3.42, .08, .23);
  box(gold, 0, .95, .14, 3.36, .05, .23);
  // Solid strokes avoid a texture upload or a dependency on browser fonts.
  const letters = ['110/101/101/101/110','111/100/110/100/111','100/100/100/100/111',
    '110/101/110/100/100','101/101/111/101/101','111/010/010/010/111'];
  letters.forEach((letter, i) => letter.split('/').forEach((row, j) => {
    for (const run of row.matchAll(/1+/g)) {
      const w = run[0].length * .121;
      add(new THREE.PlaneGeometry(w, .124), ivory, -1.394 + i * .485 + run.index * .121 + w / 2, 2.16 - j * .124, .226);
    }
  }));
  // Athletics field to the left.
  box(gold, 0, 1.29, .23, 1.14, .063, .02);
  for (const side of [-1, 1]) box(gold, -.51, 1.29 + side * .077, .23, .25, .068, .02, side * .78);
}

function parkedCar(wagon) {
  const paint = wagon ? 0x246184 : 0xdd713d;
  return model((box, add) => {
    box(steel, 0, .33, 0, 1.79, .21, 4.14);
    box(paint, 0, .63, 0, 1.84, .51, 4.19);
    const length = wagon ? 2.98 : 2.32, centre = wagon ? -.41 : -.18;
    const glass = new THREE.BoxGeometry(1.7, .65, length);
    const p = glass.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) {
      p.setX(i, p.getX(i) * .87);
      p.setZ(i, p.getZ(i) + (p.getZ(i) > 0 ? -.55 : wagon ? .1 : .47));
    }
    glass.computeVertexNormals();
    add(glass, 0x405969, 0, 1.205, centre);
    box(paint, 0, 1.54, centre - (wagon ? .225 : .04), 1.53, .09, length - (wagon ? .56 : .94));
    box(steel, 0, 1.2, 0, 1.62, .65, .105);
    box(steel, 0, .58, 2.1, 1.08, .22, .04);
    box(ivory, 0, .56, -2.1, .42, .18, .04);
    for (const side of [-1, 1]) {
      box(0xffedbe, side * .706, .68, 2.1, .34, .15, .04);
      box(0xc62921, side * .69, .68, -2.1, .42, .21, .04);
      box(paint, side * .92, .98, .76, .22, .13, .21);
      for (const z of [-1.36, 1.36]) {
        add(new THREE.CylinderGeometry(.346, .346, .18, 12).rotateZ(Math.PI / 2), rubber, side * .9, .308, z);
        add(new THREE.CylinderGeometry(.21, .21, .025, 8).rotateZ(Math.PI / 2), chrome, side * .997, .308, z);
      }
    }
  });
}

export function campusLifeGeometries() {
  return { satchelBench: model(bench), campusBike: model(bicycle), wayfinder: model(sign),
    coupe: parkedCar(false), wagon: parkedCar(true) };
}
