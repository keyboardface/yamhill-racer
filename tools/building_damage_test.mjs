// Use a real collision against the same facade the renderer draws.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBuildingDamage } from '../game/src/buildingdamage.js';
import { shopGeometry } from '../game/src/sheridanmodel.js';
import { SHERIDAN,storefront } from '../game/src/sheridan.js';
import { collideBuilding } from '../game/src/roofs.js';
import { Car,TUNING_DEFAULTS } from '../game/src/car.js';

const frog = {...SHERIDAN.find(b=>b.shop==='frog'),floor:0};
const point = storefront(frog.floorAt[0],0);
const wall = {pts:frog.parts[0].pts,roofBuilding:frog,top:9};
const model = new THREE.Mesh(shopGeometry(frog,()=>0,false));
const world = {group:new THREE.Group(), terrainAt:()=>0, loadedAt:()=>true,
  views:new Map([[1,{td:{x0:3000,z0:1000},solids:[],campusLods:[{near:model}],buildingLods:[]}]])};
const car = new Car(world,{...TUNING_DEFAULTS});
const fx = createBuildingDamage(world,{current:car});
const marks = () => fx.group.children.filter(m=>m.isMesh);
function strike(u,y,speed,slide=0) {
  car.pos.set(...point(u,y,1.4));
  const [x,,z] = point(u+slide,y,1.4-speed);
  car.vel.set(x,0,z).sub(car.pos);
  assert(Math.abs(collideBuilding(car,wall,1.5)-speed)<.001);
  const pos = car.pos.clone(), vel=car.vel.clone();
  fx.update(1/60,true);
  assert(pos.equals(car.pos) && vel.equals(car.vel));
}
strike(-4,.5,1);
assert.equal(marks().length,0);
strike(-4,.5,35);
assert(fx.group.getObjectByName('Broken window'));
assert(fx.group.getObjectByName('Impact scar'));
assert(fx.group.getObjectByName('glass-shards').count>0);
const first = marks().slice();
strike(-4,.5,30);
assert.deepEqual(marks(),first);
fx.update(4,true);
assert.equal(fx.group.getObjectByName('glass-shards').count,0);
assert.deepEqual(marks(),first);
strike(-4,.5,39);
assert.equal(marks().length,first.length);
assert(!marks().includes(first[0]));
fx.update(1,false);
assert(!fx.group.visible);
for (let i=0;i<60;i++) {
  fx.update(.5,true);
  strike(-10+(i%20),4.4+Math.floor(i/20),8,14);
}
assert.equal(marks().length,48);
for(const m of marks()) assert(m.geometry.attributes.position.array.every(Number.isFinite));
console.log('PASS wall collision, glass and masonry, cooldown, persistence, bounded damage and unchanged vehicle state');
