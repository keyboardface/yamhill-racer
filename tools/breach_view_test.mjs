import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBreachView } from '../game/src/breachview.js';
import { shopGeometry } from '../game/src/sheridanmodel.js';
import { SHERIDAN, storefront } from '../game/src/sheridan.js';
import { collideBuilding } from '../game/src/roofs.js';

const frog = {...SHERIDAN.find(b=>b.shop==='frog'),floor:0};
const point = storefront(frog.floorAt[0],0);
const vec = (u,z)=>new THREE.Vector3(...point(u,1,z));
let version=0;
const world = {views:new Map(),viewsVersion:()=>version,terrainAt:()=>0};
function load() {
  const wall = {pts:frog.parts[0].pts,roofBuilding:frog,top:9};
  const near = new THREE.Mesh(shopGeometry(frog,()=>0,false));
  const far = new THREE.Mesh(shopGeometry(frog,()=>0,true));
  const detail = new THREE.Group();
  detail.add(near,far);
  world.views.set(1,{td:{x0:3000,z0:1000,buildings:[wall]},detail,solids:[],
    campusLods:[{near,far,cx:frog.floorAt[0],cz:frog.floorAt[1]}],buildingLods:[]});
  version++;
  return {wall,near,far,detail};
}
const view = createBreachView(world,{breach(){}});
const hits = (model,u)=>new THREE.Raycaster(vec(u,3),vec(u,0).sub(vec(u,3)).normalize(),0,6)
  .intersectObject(model).length;
const {wall,near,far,detail}=load();
const original=near.geometry;
assert(hits(near,-4));
const car = {kind:'car',world,pos:vec(-4,1.4),vel:vec(-4,-90).sub(vec(-4,0))};
view.enable(true);
collideBuilding(car,wall,1.5);
view.update();
assert.equal(hits(near,-4)+hits(far,-4)+hits(detail.getObjectByName('breach-interior'),-4),0);
assert(hits(near,4));
const cam=vec(4,4);
view.clampCamera(cam,vec(4,-2));
assert(cam.distanceTo(vec(4,-2))<2);
view.enable(false);
view.update();
assert.equal(near.geometry,original);
assert(hits(near,-4));
assert.equal(detail.children.length,2);
view.enable(true);
view.update();
assert.equal(hits(near,-4),0);
const replacement=load();
view.update();
assert.equal(hits(replacement.near,-4),0);
assert(hits(replacement.near,4));
console.log('PASS near/far wall cuts, interior, chase camera, mode changes, streamed replacement');
