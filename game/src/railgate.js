// American grade crossing, local +Z facing the approaching driver.
// One batch for the mast, one for the arm and one for the flashing lenses.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const WHITE = 0xf8f6eb, RED = 0xde2a24, BLACK = 0x1b2022, STEEL = 0x969fa2;
const glyph = {
  R: [30,17,17,30,20,18,17], A: [14,17,17,31,17,17,17], I: [14,4,4,4,4,4,14],
  L: [16,16,16,16,16,16,31], O: [14,17,17,17,17,17,14], D: [30,17,17,17,17,17,30],
  C: [15,16,16,16,16,16,15], S: [15,16,16,14,1,1,30], N: [17,25,25,21,19,19,17],
  G: [14,17,16,23,17,17,14],
};

export function railGate(length) {
  const group = new THREE.Group(), fixed = [], moving = [], lights = [];
  group.name = 'Railroad crossing';
  const color = new THREE.Color();
  function add(parts, geometry, hex, x,y,z, angle = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    g.rotateZ(angle).translate(x,y,z);
    const colors = new Float32Array(g.attributes.position.count * 3);
    color.setHex(hex);
    for (let i=0; i<colors.length; i+=3) color.toArray(colors,i);
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    parts.push(g);
    return g;
  }
  const box = (parts,x,y,z,w,h,d,c,a) => add(parts,new THREE.BoxGeometry(w,h,d),c,x,y,z,a);
  const steel = new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  function batch(parts, material) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material);
    mesh.castShadow = mesh.receiveShadow = material === steel;
    group.add(mesh);
    return mesh;
  }

  box(fixed,0,.035,0,.78,.27,.74,0x868583);
  add(fixed,new THREE.CylinderGeometry(.083,.115,4.72,8),STEEL,0,2.5,0);
  box(fixed,0,.83,.11,.54,1.2,.51,STEEL);
  box(fixed,0,.7,.38,.44,.65,.04,0x727b7e);
  box(fixed,.15,.72,.42,.04,.21,.05,BLACK);
  box(fixed,0,3.27,.14,1.61,.105,.14,STEEL);

  // Flat cut lettering keeps the sign readable up close, without a canvas
  // dependency or a separate texture upload per crossing.
  function crossbuck(text,angle,z) {
    const c = Math.cos(angle), s = Math.sin(angle);
    box(fixed,0,4.34,z,2.32,.285,.054,WHITE,angle);
    const positions = [];
    function at(x,y) { positions.push(c*x-s*y,4.34+s*x+c*y,z+.034); }
    for (let i=0;i<text.length;i++) {
      const x = (i-3.5)*.233 + (i<4 ? -.144 : .144) - .09;
      glyph[text[i]].forEach((row,j) => {
        const y = .095 - j*.027;
        for (let k=0;k<5;k++) if (row & (16>>k)) {
          const a = x+k*.036;
          while (k<4 && (row & (8>>k))) k++;
          const b = x+(k+1)*.036;
          at(a,y); at(a,y-.027); at(b,y);
          at(b,y); at(a,y-.027); at(b,y-.027);
        }
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.computeVertexNormals();
    add(fixed,g,BLACK,0,0,0);
  }
  crossbuck('RAILROAD',Math.PI/6,.15);
  crossbuck('CROSSING',-Math.PI/6,.215);
  for (const x of [-.55,.55]) {
    const y=3.27;
    add(fixed,new THREE.CylinderGeometry(.36,.36,.105,16).rotateX(Math.PI/2),BLACK,x,y,.26);
    // Open-bottom hood, projecting over the red lens.
    add(fixed,new THREE.CylinderGeometry(.207,.207,.22,10,1,true,-Math.PI/2,Math.PI)
      .rotateX(-Math.PI/2),BLACK,x,y,.42);
    add(lights,new THREE.CircleGeometry(.179,16),0x401416,x,y,.321);
  }
  batch(fixed,steel);
  const lenses = batch(lights,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));

  // A white spar, red reflector bands and a short counterweight behind the axle.
  box(moving,-length/2,0,0,length,.155,.10,WHITE);
  for (let i=.16;i<length;i+=.96) {
    const w = Math.min(.48,length-i);
    box(moving,-i-w/2,0,0,w,.16,.108,RED);
  }
  box(moving,.24,0,0,.69,.265,.24,STEEL);
  add(moving,new THREE.CylinderGeometry(.107,.107,.27,10).rotateX(Math.PI/2),BLACK,0,0,0);
  const arm = batch(moving,steel);
  arm.position.set(0,1.23,.53);

  const colors = lenses.geometry.attributes.color;
  let previous;
  function update(closed,flash) {
    arm.rotation.z = (closed-1) * 1.55;
    if (flash === previous) return;
    previous = flash;
    for (let i=0;i<colors.count;i++) {
      const lit = flash != null && flash === (i<colors.count/2);
      color.setHex(lit ? 0xff3023 : 0x401416);
      colors.setXYZ(i,color.r,color.g,color.b);
    }
    colors.needsUpdate=true;
  }
  update(0,null);
  return {group,update};
}
