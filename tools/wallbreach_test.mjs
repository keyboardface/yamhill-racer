// Run with node tools/wallbreach_test.mjs. Headless, no map assets or rendering.
import assert from 'node:assert/strict';
import { breachKey, createBreaches } from '../game/src/wallbreach.js';
import { collideBuilding } from '../game/src/roofs.js';
import { partPts } from '../game/src/campus.js';
import { SHERIDAN } from '../game/src/sheridan.js';

const events = [], impacts = [];
const world = { terrainAt: () => 4, onBreach: (...args) => events.push(args) };
const physics = world.breaches = createBreaches(world);
const { holes, clear, collide } = physics;
const block = (x = 0) => ({ pts: [[x - 10, 0], [x + 10, 0], [x + 10, 18], [x - 10, 18]], h: 6 });
const shop = block();
const car = (speed, x = 0, z = -1) => ({
  kind: 'car', world, pos: { x, y: 4.7, z }, vel: { x: 0, y: 0, z: speed },
  recordImpact: (...args) => impacts.push(args)
});
function drive(v, b, frames) {
  for (let i = 0; i < frames; i++) {
    v.prevPos = { ...v.pos };
    v.pos.x += v.vel.x / 120;
    v.pos.z += v.vel.z / 120;
    collideBuilding(v, b, 1.5);
  }
}

const mph200 = 89.408;
const v = car(mph200, 0, -5);
drive(v, shop, 60);
assert.equal(holes.length, 2);
assert.deepEqual(holes.map(h => [h.y, h.z, h.nz]), [[4, 0, -1], [4, 18, 1]]);
assert.equal(events.length, 2);
assert.equal(impacts.length, 2);
assert.ok(v.pos.z > 20 && Math.abs(v.vel.z ** 2 - (mph200 ** 2 - 5000)) < 1e-6);

const reload = { ...block(), pts: [[10, 18], [10, 0], [-10, 0], [-10, 18]] };
assert.equal(breachKey(shop), breachKey(reload));
const slow = car(-5, 0, 22);
drive(slow, reload, 650);
assert.ok(slow.pos.z < -4 && slow.vel.z === -5);
assert.equal(events.length, 2);
const parked = car(0, 0, 8);
assert.equal(collide(parked, reload, 1.5), 0);
parked.vel.x = 8;
drive(parked, reload, 135);
assert.ok(parked.pos.x <= 8.5 && parked.vel.x < 0, 'side wall stays solid from inside');
const jamb = car(8, holes[0].width / 2 - .5, -3);
drive(jamb, shop, 30);
assert.ok(jamb.vel.z < 0 && jamb.pos.z < 0, 'clip the edge of the opening');

clear();
assert.equal(holes.length, 0);
const trapped = car(55);
drive(trapped, shop, 105);
assert.ok(holes.length === 1 && trapped.pos.z < 16.5 && trapped.vel.z < 0);
drive(trapped, shop, 1100);
assert.ok(trapped.pos.z < -2, 'back out of the entrance after a failed exit');

clear();
const swept = car(240, 0, .3);
swept.prevPos = { x: 0, z: -1.7 };
swept.vel.x = 7;
swept.vel.y = .4;
assert.equal(collide(swept, shop, 1.5), 240);
assert.equal(swept.vel.x, 7);
assert.equal(swept.vel.y, .4);
assert.equal(events.at(-1)[3], -7);

clear();
for (const b of [{ ...shop, reinforced: true }, { ...shop, h: 18 }, { ...shop, bottom: 5 },
  { ...shop, roofBuilding: { parts: [shop, shop] } },
  { ...shop, roofBuilding: { parts: [block(3)] } }]) {
  assert.equal(collide(car(110), b, 1.5), undefined);
}
for (const overrides of [{ kind: 'bike' }, { kind: 'jet' }, { glide: { active: true } },
  { pos: { x: 0, y: 11, z: -1 } }, { vel: { x: 99, y: 0, z: 12 } }]) {
  assert.equal(collide({ ...car(90), ...overrides }, shop, 1.5), undefined);
}
assert.equal(holes.length, 0);
assert.equal(collide(car(40), shop, 1.5), undefined);
const shed = { ...shop, campusPart: true, roofBuilding: { parts: [{ ...shop, material: 'timber' }] } };
assert.equal(collide(car(40), shed, 1.5), 40);
assert.equal(holes[0].material, 'timber');

clear();
for (let i = 0; i < 12; i++) collide(car(90, 50 * i), block(50 * i), 1.5);
const entry = holes[0];
collide(car(90, 0, 17), shop, 1.5);
assert.equal(holes.length, 12);
assert.equal(holes[0], entry, 'no eviction of the current way out');
assert.equal(holes.at(-1).z, 18);

clear();
const frog = SHERIDAN.find(b => b.name.includes('Green Frog'));
const launch = car(-Math.cos(.07983) * mph200, 3633.9, 1291);
launch.vel.x = -Math.sin(.07983) * mph200;
drive(launch, { roofBuilding: frog, pts: partPts(frog.parts[0]), h: frog.parts[0].h }, 70);
assert.equal(holes.length, 2);
console.log('Wall breach physics passed, including both walls at Lee’s Green Frog.');
