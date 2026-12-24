// Freight stock in metres. One vertex-coloured draw per car. Repeated cars
// can share geometry and material by cloning the returned mesh.
import * as THREE from 'three';

const IRON = 0x24282a, RIM = 0x656666, FRAME = 0x373a39, GOLD = 0xffbc36, CREAM = 0xffedcb;
const sides = [-1, 1];

export function freightCar(kind) {
  const points = [], colors = [], color = new THREE.Color();
  const cube = new THREE.BoxGeometry();
  const v = new THREE.Vector3();
  function part(g, hex, x, y, z, w = 1, h = 1, d = 1) {
    const positions = g.attributes.position;
    color.setHex(hex);
    for (const index of g.index.array) {
      v.fromBufferAttribute(positions, index);
      points.push(x + w*v.x, y + h*v.y, z + d*v.z);
      colors.push(color.r, color.g, color.b);
    }
  }
  function box(hex, x, y, z, w, h, d) {
    part(cube, hex, x, y, z, w, h, d);
  }
  // Place a painted shape on both sides of the car.
  function badge(hex, z, a, b, c) {
    color.setHex(hex);
    for (const side of sides) for (const [x, y] of side > 0 ? [a,b,c] : [a,c,b]) {
      points.push(x, y, z * side);
      colors.push(color.r, color.g, color.b);
    }
  }
  function ladder(x, z, bottom, top) {
    for (const side of sides) {
      for (const dx of [-.26, .26]) box(IRON, x + dx, (top + bottom)/2, side*z, .06, top-bottom, .065);
      for (let y = bottom + .1; y < top; y += .36) box(RIM, x, y, side*z, .49, .047, .048);
    }
  }

  // Two trucks, each with two rigid wheel sets. Twelve segments put a
  // vertex exactly on the rail at y=0. Leave room for the end knuckles.
  const wheel = new THREE.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2);
  box(FRAME, 0, 1, 0, 13.14, .26, 2.72);
  for (const end of sides) {
    box(IRON, end*6.73, .91, 0, .54, .19, .3);
    box(FRAME, end*6.9, .91, end*.11, .19, .26, .36);
    const truck = end*4.72;
    for (const dx of [-.9, .9]) {
      const x = truck + dx;
      box(IRON, x, .44, 0, .16, .16, 2);
      for (const side of sides) {
        part(wheel, IRON, x, .44, side*.72, .44, .44, .185);
        part(wheel, RIM, x, .44, side*.82, .345, .345, .04);
        box(FRAME, x, .44, side*1.035, .29, .31, .17);
      }
    }
    for (const side of sides) {
      box(IRON, truck, .57, side*.962, 2.15, .245, .14);
      box(FRAME, truck, .69, side*.97, .8, .36, .27);
      for (const dx of [-1.17, 1.17]) box(GOLD, truck + dx, 1, side*1.37, .46, .105, .03);
    }
  }

  if (kind === 'box') {
    // Oxide red sliding-door car with pale roof and snowcap emblem.
    const red = 0xa23c28, raised = 0xc35332;
    box(red, 0, 2.77, 0, 12.95, 3.28, 2.67);
    box(0xb5b6ac, 0, 4.485, 0, 13.04, .15, 2.84);
    for (let x = -6; x <= 6; x++) box(0x999d98, x, 4.59, 0, .07, .065, 2.74);
    for (const side of sides) {
      box(0x792c21, 0, 2.72, side*1.38, 3.32, 3.14, .10);
      for (let i=0; i<8; i++) box(red, 0, 1.38+i*.38, side*1.44, 3.14, .295, .055);
      box(IRON, 1.22, 2.62, side*1.472, .07, 2.61, .05);
      box(GOLD, 1.09, 2.39, side*1.475, .39, .085, .05);
      for (const end of sides) {
        for (let i=0; i<7; i++) box(raised, end*(1.8+i*.76), 2.77, side*1.37, .103, 3.28, .075);
        for (const y of [1.32,4.26]) box(raised, side*6.502, y, end*.68, .085, .1, 1.33);
      }
      box(IRON, 3.43, 1.91, side*1.416, 1.51, .58, .04);
      for (let i=0; i<3; i++) box(CREAM, 3.29, 1.78+i*.13, side*1.45, 1.05-i*.14, .05, .04);
    }
    badge(0x174942, 1.425, [-5.36,2.26], [-2.24,2.26], [-3.83,3.95]);
    badge(CREAM, 1.44, [-4.42,3.29], [-3.22,3.29], [-3.83,3.95]);
    badge(0x47837b, 1.45, [-4.05,2.26], [-2.02,2.26], [-2.86,3.31]);
    ladder(5.89, 1.456, .85, 4.36);
  } else if (kind === 'tank') {
    const barrel = new THREE.CylinderGeometry(1, 1, 1, 16).rotateZ(Math.PI / 2);
    part(barrel, 0x293337, 0, 2.52, 0, 11.8, 1.36, 1.36);
    for (const end of sides) {
      const cap = new THREE.CylinderGeometry(.91, 1.36, .36, 16).rotateZ(-end*Math.PI/2);
      part(cap, FRAME, end*6.08, 2.52, 0);
      for (const x of [3.84, 5.56]) part(barrel, GOLD, end*x, 2.52, 0, .12, 1.384, 1.384);
      box(IRON, end*4.3, 1.34, 0, 1.02, .45, 1.92);
      box(CREAM, -2.32, 2.51, end*1.37, 1.36, .37, .036);
      box(IRON, 0, 4.49, end*.77, 2, .062, .055);
      for (const x of [-.94,.94]) box(IRON, x, 4.19, end*.77, .055, .64, .055);
    }
    box(RIM, 0, 3.89, 0, 2.04, .11, 1.63);
    part(new THREE.CylinderGeometry(.42,.42,.29,10), FRAME, 0, 4.08, 0);
    badge(0xd44028, 1.39, [2,2.5], [2.45,2.05], [2.9,2.5]);
    badge(0xd44028, 1.39, [2,2.5], [2.9,2.5], [2.45,2.95]);
    ladder(0, 1.407, 1.05, 3.96);
    box(RIM, 0, 3.89, 0, .67, .095, 2.86);
  } else if (kind === 'timber') {
    const bark = [0x703e28, 0x915b38, 0x623920, 0x84502e];
    const log = new THREE.CylinderGeometry(.314,.314,1,8,1,true).rotateZ(Math.PI/2);
    const cut = new THREE.CircleGeometry(.314,8);
    const ends = sides.map(side => cut.clone().rotateY(side*Math.PI/2));
    for (let row=0; row<5; row++) {
      const count = row%2 ? 3 : 4;
      for (let i=0; i<count; i++) {
        const x = Math.sin(i*6.8+row*2)*.18, y = 1.45 + row*.555, z = (i-(count-1)/2)*.64;
        const length = 12.55 + .18*Math.cos(row*3+i);
        part(log, bark[(i+row)%4], x, y, z, length);
        sides.forEach((side,j) => part(ends[j], i%2 ? 0xe1ae72 : 0xf0c289, x+side*length/2, y, z));
      }
    }
    for (const x of [-5, -1.73, 1.73, 5]) {
      for (const side of sides) box(0x26635a, x, 2.47, side*1.35, .19, 2.93, .14);
      box(IRON, x, 4, 0, .107, .058, 2.8);
      for (const side of sides) box(GOLD, x, 3.86, side*1.35, .208, .30, .155);
    }
  } else throw new Error('Unknown freight car: ' + kind);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const car = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  car.name = 'freight-' + kind;
  car.castShadow = car.receiveShadow = true;
  return car;
}
