// Sheridan's hand-built shops must fit between the alleys on the real tile.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeTileData } from '../game/src/data.js';
import { readTileData } from '../game/src/tilepack.js';
import { shopGeometry } from '../game/src/sheridanmodel.js';
import { createPlaceIndex } from '../game/src/placeindex.js';
import { inPoly } from '../game/src/campus.js';

const root = new URL('../game/assets/', import.meta.url);
const json = f => JSON.parse(fs.readFileSync(new URL(f,root)));
const W = json('world.json');
const data = await readTileData(async f => {
  const bytes = fs.readFileSync(new URL('tiles/2_1/' + f,root));
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset + bytes.byteLength);
}, W.packed);
const tile = makeTileData(W,2,1,data);
const shops = tile.buildings.filter(b => b.landmark?.shop);
assert.equal(shops.length,7);
for (const x of [3572,3575,3578]) for (let z=1263;z<=1279;z++) {
  assert(!tile.buildings.some(b=>inPoly(b.pts,x,z)), 'old canopy still blocks pump lanes');
}
const index = createPlaceIndex(json('places.json'));
for (const building of shops) {
  const b = building.landmark, [a,c,,e] = building.pts;
  for (let i=0; i<=100; i++) for (let j=0; j<=80; j++) {
    const [x,z] = a.map((n,k) => n+(c[k]-n)*i/100+(e[k]-n)*j/80);
    assert(![2,3,4,5].includes(tile.surfaceAt(x,z)), b.name + ' obstructs road or water');
  }
  for (const other of tile.buildings) {
    if (building === other || !other.pts) continue;
    assert(!other.pts.some(([x,z]) => inPoly(building.pts,x,z)), b.name + ' overlap');
  }
  if (['frog','tj','pharmacy','marathon'].includes(b.shop)) {
    const result = index.find(b.name)[0];
    assert.equal(result.name,b.name);
    assert.equal(tile.surfaceAt(result.x,result.z),3);
  }
  const near = shopGeometry(b,tile.terrainAt,false), far = shopGeometry(b,tile.terrainAt,true);
  for (const {attributes:g} of [near,far]) {
    assert(g.position.array.every(Number.isFinite));
    assert.equal(g.color.count,g.position.count);
    assert(g.nightStart.array.some(v => v >= 0));
  }
  assert(near.attributes.position.count > far.attributes.position.count);
  console.log('PASS',b.name,near.attributes.position.count/3,far.attributes.position.count/3);
}

const highwayTile = makeTileData(W,3,1,await readTileData(async f => {
  const bytes = fs.readFileSync(new URL('tiles/3_1/' + f,root));
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset + bytes.byteLength);
}, W.packed));
const highway = highwayTile.buildings.filter(b => b.landmark?.shop);
assert.equal(highway.length,2);
for (const {landmark:b} of highway) {
  const result = index.find(b.name)[0];
  assert.equal(result.name,b.name);
  assert.equal(highwayTile.surfaceAt(result.x,result.z),3);
  const near = shopGeometry(b,highwayTile.terrainAt,false);
  const far = shopGeometry(b,highwayTile.terrainAt,true);
  assert(near.attributes.position.count > far.attributes.position.count * 2);
  for (const g of [near,far]) {
    const p = g.attributes.position;
    assert(p.array.every(Number.isFinite));
    assert.equal(p.count,g.attributes.nightStart.count);
    for (let i=0;i<p.count;i++) {
      const x = p.getX(i), z = p.getZ(i);
      assert.notEqual(highwayTile.surfaceAt(x,z),3,b.name + ' projects over highway');
    }
  }
  console.log('PASS',b.name,near.attributes.position.count/3,far.attributes.position.count/3);
}
