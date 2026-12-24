import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createRailCrossing } from '../game/src/railcrossing.js';

const X = 2433, Z = 1375.3;
const scene = new THREE.Scene();
const rail = createRailCrossing(scene,{ loadedAt:()=>true, heightAt:()=>59 });
const car = { pos:new THREE.Vector3(), prevPos:new THREE.Vector3(), vel:new THREE.Vector3() };
const update = (dt,enabled=true) => rail.update(car,dt,true,enabled);
for (const side of [-1,1]) {
  car.pos.set(X+side*160,62,Z);
  update(.1);
  car.pos.x = X+side*50;
  car.vel.set(side*10,0,0);
  update(.1);
  assert.equal(rail.time,null);
  car.vel.set(-side*80,0,0);
  update(.1,false);
  assert.equal(rail.time,null);
  update(.1);
  assert(rail.blocked);
  update(0);
  assert.equal(rail.time,.1);
  for (let i=0;i<240;i++) {
    car.prevPos.copy(car.pos);
    car.vel.x -= side*.2;
    car.pos.addScaledVector(car.vel,1/120);
    rail.constrain(car);
    update(1/120);
  }
  assert.equal(car.pos.x,X+side*18);
  assert.equal(Math.abs(car.vel.x),0);
  update(1.7);
  const engine = scene.getObjectByName('freight-engine');
  assert(engine.visible && Math.abs(engine.position.x)<1);
  car.vel.x = side*3;
  rail.constrain(car);
  assert.equal(car.vel.x,side*3);
  update(6);
  assert(!rail.blocked);
  update(2);
  assert.equal(rail.time,null);
  update(.1);
  assert.equal(rail.time,null);
}
console.log('PASS West Main approach, stop, reverse, pause, release and rearm');
