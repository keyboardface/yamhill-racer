// West Main, Sheridan (FRA 754080D). Survey point snapped to the baked road. Local X follows the rails.
import * as THREE from 'three';
import { engine } from './freightengine.js';
import { freightCar } from './freightcars.js';
import { railGate } from './railgate.js';

const X = 2433, Z = 1375.3, Y = 61.60;
const gateX = 14, stopX = gateX + 4;
const grade = s => Math.max(0,-s-12)*.002 - Math.max(0,s-12)*.008;

function track() {
  const positions = [], colors = [], cube = new THREE.BoxGeometry(), color = new THREE.Color();
  const v = new THREE.Vector3();
  function box(x,y,z,w,h,d,hex) {
    color.setHex(hex);
    for (const i of cube.index.array) {
      v.fromBufferAttribute(cube.attributes.position,i);
      const s = x + v.x*w;
      positions.push(s,y + v.y*h + grade(s),z + v.z*d);
      colors.push(color.r,color.g,color.b);
    }
  }
  for (let i=-118;i<118;i++) {
    const x = i+.5;
    if (Math.abs(x)>11) {
      box(x,-.48,0,1,.78,3.65,0x78736a);
      box(x,-.165,0,.26,.15,2.65,i%3 ? 0x523930 : 0x684c3e);
    } else {
      box(x,-.18,0,.99,.32,1.24,0x393c3e);
      for (const side of [-1,1]) box(x,-.18,side*1.19,.99,.32,.78,0x464849);
    }
    for (const side of [-1,1]) {
      box(x,-.08,side*.72,1,.1,.08,0x71432e);
      box(x,-.018,side*.72,1,.036,.1,0xadb4b8);
    }
  }
  cube.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function build(group,world) {
  const line = new THREE.Group();
  line.position.set(X,Y,Z);
  line.rotation.y = -Math.atan2(.733,.68);
  group.add(line);
  const stock = [engine(),...['box','tank','timber'].map(freightCar)];
  line.add(track(),...stock);
  const gates = [-1,1].map(side => {
    const gate = railGate(10);
    const x = X + side*gateX, z = Z - side*(9.3 + gateX*.053);
    gate.group.position.set(x,world.heightAt(x,z),z);
    gate.group.rotation.y = side*Math.PI/2;
    group.add(gate.group);
    return gate;
  });
  return time => {
    const active = time !== null;
    const closed = active ? THREE.MathUtils.smoothstep(time,.4,1.8) - THREE.MathUtils.smoothstep(time,7.4,8.6) : 0;
    for (const gate of gates) gate.update(closed,active && time<8.7 ? Math.floor(time*3)%2===0 : null);
    stock.forEach((mesh,i) => {
      const s = -76 + time*20 - (i ? 1+i*14 : 0);
      mesh.visible = active && s >= -78 && s <= 108;
      mesh.position.set(s,grade(s),0);
      mesh.rotation.z = Math.atan((grade(s+6)-grade(s-6))/12);
    });
  };
}

export function createRailCrossing(scene,world) {
  const group = new THREE.Group();
  group.name = 'West Main freight crossing';
  group.visible = false;
  scene.add(group);
  let draw, time = null, armed = true;
  // West Main slopes slightly north towards Richard Street.
  const lateral = p => p.z - Z + .053*(p.x-X);
  const grounded = car => !car.glide?.active && Math.abs(car.pos.y-Y)<3;
  return {
    get time() { return time; },
    get blocked() { return time !== null && time<8.6; },
    update(car,dt,home,enabled) {
      const p = car.pos, dx = Math.abs(p.x-X), distance = Math.hypot(dx,p.z-Z);
      group.visible = home && distance<420 && world.loadedAt(X,Z);
      if (!enabled || !group.visible || distance>140) {
        time = null;
        armed = true;
      }
      if (!group.visible) return;
      draw ??= build(group,world);
      if (dt && enabled && armed && dx>=stopX && dx<70 && (p.x-X)*car.vel.x<0 &&
          Math.abs(lateral(p))<12 && grounded(car)) {
        armed = false;
        time = 0;
      }
      if (time !== null) {
        time += dt;
        if (time>11.5) time = null;
      }
      draw(time);
    },
    constrain(car) {
      if (!this.blocked || !grounded(car) || Math.abs(lateral(car.pos))>10) return;
      // Only stop inbound traffic. A vehicle already on the tracks can exit.
      const side = Math.sign(car.prevPos.x-X);
      if (Math.abs(car.prevPos.x-X)<stopX-1e-5 || car.vel.x*side>=0) return;
      const gap = side*(car.pos.x-X)-stopX;
      if (gap<=0) car.pos.x = X + side*stopX;
      const limit = Math.sqrt(48*Math.max(0,gap));
      if (Math.abs(car.vel.x)>limit) {
        car.vel.z *= limit/Math.abs(car.vel.x);
        car.vel.x = -side*limit;
      }
    }
  };
}
