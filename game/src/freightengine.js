// Six-axle road diesel. +X is the short hood, wheel treads meet the rails
// at y=0. One opaque, vertex-coloured draw call, including the handrails.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const NAVY = 0x152c44, ORANGE = 0xe95813, CREAM = 0xffe4a4, GOLD = 0xffb72e;
const STEEL = 0x525d66, IRON = 0x2b343e, TYRE = 0x151c22, GLASS = 0x23465e;

export function engine() {
  const parts = [];
  function add(g, color, x, y, z) {
    const c = new THREE.Color(color);
    g.translate(x,y,z);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb,i);
    g.setAttribute('color', new THREE.BufferAttribute(rgb,3));
    g.deleteAttribute('uv');
    parts.push(g);
  }
  const box = (x,y,z,l,h,w,color,roll=0) =>
    add(new THREE.BoxGeometry(l,h,w).rotateZ(roll),color,x,y,z);
  function drum(x,y,z,r,length,axis,color) {
    const g = new THREE.CylinderGeometry(r,r,length,12);
    if (axis === 'z') g.rotateX(Math.PI/2);
    if (axis === 'x') g.rotateZ(Math.PI/2);
    add(g,color,x,y,z);
  }
  // Chassis, underslung tank and two three-axle trucks.
  box(0,1.15,0,14.85,.37,2.92,NAVY);
  box(0,1.35,0,15,.1,3.04,CREAM);
  box(0,.66,0,4.86,.79,2.23,IRON);
  for (const k of [-1,1]) {
    box(0,.63,k*1.11,4.55,.48,.09,STEEL);
    for (const x of [-1.53,1.53]) box(x,.66,k*1.17,.13,.77,.08,TYRE);
    const truck = k*4.78;
    box(truck,.84,0,4.25,.32,1.92,TYRE);
    for (const z of [-1,1]) {
      box(truck,.65,z*1.02,4.08,.23,.22,STEEL);
      for (const offset of [-1.44,0,1.44]) {
        const x = truck+offset;
        drum(x,.48,z*.72,.48,.23,'z',TYRE);
        drum(x,.48,z*.88,.36,.13,'z',IRON);
        box(x,.48,z*1.05,.52,.37,.3,IRON);
        drum(x,.48,z*1.22,.145,.09,'z',STEEL);
      }
      for (const offset of [-.72,.72]) {
        box(truck+offset,.69,z*1.09,.47,.46,.21,TYRE);
        for (const y of [.57,.69,.81]) box(truck+offset,y,z*1.21,.42,.053,.055,STEEL);
      }
    }
    // Pilots, couplers, steps and end guardrails.
    box(k*7.27,.66,0,.21,.82,2.62,IRON);
    box(k*7.58,.91,0,.78,.22,.22,TYRE);
    box(k*7.86,.91,0,.28,.3,.42,IRON);
    box(k*7.38,2.34,0,.055,.055,2.74,GOLD);
    for (const z of [-1,1]) {
      for (const y of [.45,.70,.95]) box(k*7,y,z*1.35,.64,.066,.35,STEEL);
      for (const post of [.54,1.34]) box(k*7.38,1.87,z*post,.055,.96,.055,GOLD);
      box(k*7.48,1.52,z*1.09,.10,.26,.30,NAVY);
      drum(k*7.55,1.52,z*1.09,.095,.068,'x',k>0?0xffedaa:0xd73328);
    }
  }

  // Tall long hood with paired radiator fans, exhaust and inset louvers.
  box(-2.18,2.68,0,9.04,2.56,2.08,ORANGE);
  box(-2.18,3.84,0,9.12,.33,2.21,NAVY);
  box(-2.18,2.08,0,9.08,.31,2.11,CREAM);
  box(-2.18,1.68,0,9.09,.56,2.12,NAVY);
  box(-5.08,3.59,0,3.29,.8,2.53,NAVY);
  for (const x of [-5.87,-4.32]) {
    drum(x,4.025,0,.69,.09,'y',STEEL);
    drum(x,4.08,0,.60,.047,'y',TYRE);
    for (const z of [-.32,0,.32]) box(x,4.12,z,.98,.045,.046,STEEL);
  }
  box(-.18,4.07,0,.84,.16,.74,STEEL);
  drum(-.18,4.26,0,.26,.29,'y',TYRE);

  // Broad cab with sloping roof shoulders and a cream window surround.
  box(3.56,2.28,0,2.56,1.76,2.84,ORANGE);
  box(3.56,3.57,0,2.56,1.08,2.85,CREAM);
  box(3.57,4.23,0,2.91,.29,2.19,NAVY);
  for (const k of [-1,1]) {
    const shoulder = new THREE.BoxGeometry(2.91,.16,.55).rotateX(k*.50);
    add(shoulder,NAVY,3.57,4.185,k*1.26);
    for (const x of [2.94,4.12]) {
      box(x,3.57,k*1.436,1.03,.83,.044,GLASS);
      box(x,3.82,k*1.468,1.01,.22,.024,0x538298);
    }
    for (const x of [2.255,4.865]) {
      box(x,3.58,k*.67,.06,.86,1.16,GLASS);
      box(x+(x>3?.04:-.04),3.83,k*.67,.04,.2,1.14,0x538298);
    }
    box(3.56,2.13,k*1.431,2.56,.32,.05,CREAM);
    box(3.56,1.67,k*1.43,2.56,.54,.04,NAVY);
    box(2.76,2.39,k*1.46,.69,1.12,.043,NAVY);
    box(2.98,2.5,k*1.49,.08,.25,.035,GOLD);
    box(-5.09,3.55,k*1.274,3.01,.61,.035,TYRE);
    for (let i=0;i<11;i++) box(-6.45+i*.27,3.55,k*1.302,.057,.59,.04,STEEL);
    for (let i=0;i<4;i++) {
      const x = -3.02+i*1.02;
      box(x,3.11,k*1.056,.84,.84,.044,IRON);
      for (let j=0;j<4;j++) box(x,2.84+j*.18,k*1.089,.78,.044,.04,STEEL);
    }
    // Forward-leaning diagonal stripes and long walkway rails.
    for (const x of [1.33,1.79]) box(x,2.96,k*1.06,.23,1.43,.045,CREAM,-.31);
    for (const [l,r,n] of [[-7.33,2.1,8],[4.93,7.33,2]]) {
      box((l+r)/2,2.35,k*1.46,r-l,.055,.055,GOLD);
      for (let i=0;i<=n;i++) box(l+i*(r-l)/n,1.86,k*1.46,.047,1,.047,GOLD);
    }
  }

  box(5.79,2.16,0,1.91,1.52,2.15,ORANGE);
  box(5.79,2.13,0,1.96,.32,2.18,CREAM);
  box(5.79,1.67,0,1.97,.54,2.19,NAVY);
  box(5.79,2.93,0,2.05,.13,2.24,NAVY);
  box(6.78,2.58,0,.10,.45,.81,IRON);
  for (const k of [-1,1]) {
    drum(6.87,2.58,k*.185,.136,.13,'x',0xfff8cb);
    drum(-6.78,3.60,k*.17,.105,.16,'x',0xe43924);
  }
  const geometry = mergeGeometries(parts);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({vertexColors:true, flatShading:true}));
  mesh.name = 'freight-engine';
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
