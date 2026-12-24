import assert from 'node:assert/strict';
import { googleMapLinks, googleMapEmbed, googleStreetEmbed } from '../game/src/googlemaplinks.js';
import { valley } from '../game/src/earth/crossing.js';
import { photoTiles, createPhotos } from '../game/src/mapphotos.js';

const bounds = [-477,145,-475,147];
const [campus] = photoTiles(bounds,6);
assert.match(campus.url,/OSIP_2024_WM.*\/19\/322005\/82399$/);
assert.match(photoTiles(bounds,.6)[0].url,/USGSImageryOnly.*\/16\/23546\/10295$/);
for (const ppm of [.03,.5,1,2,8,20]) {
  const tiles = photoTiles([-3000/ppm,-1800/ppm,3000/ppm,1800/ppm],ppm);
  assert(tiles.length && tiles.length<=96);
  assert(tiles.some(t=>t.x<=0 && t.z<=0 && t.x+t.size>=0 && t.z+t.size>=0));
}
for (const [x,z] of [[-476,146],[2433,1375],[4560,2840]]) {
  const {map,street} = googleMapLinks(x,z);
  for(const [link,field] of [[map,'center'],[street,'viewpoint'],[googleMapEmbed(x,z,'test'),'center'],[googleStreetEmbed(x,z,'test'),'location']]) {
    const url = new URL(link);
    assert.equal(url.host,'www.google.com');
    const [a,b] = valley(...url.searchParams.get(field).split(',').map(Number));
    assert(Math.hypot(a-x,b-z)<.08);
  }
  assert.equal(googleStreetEmbed(x,z,''),null);
  assert.equal(googleMapEmbed(x,z,null),null);
}
let requests = 0, draws = 0;
globalThis.fetch = async url=>{requests++;return {ok:!url.includes('OSIP'),blob:async()=>({})};};
globalThis.createImageBitmap = async ()=>({close(){}});
const photos=createPhotos(), ctx={drawImage(){draws++;}};
const draw=async moving=>{
  const status=photos.draw(ctx,bounds,6,1,moving);
  await new Promise(resolve=>setImmediate(resolve));
  return status;
};
await draw(true);
assert.equal(requests,0);
await draw(false);
assert.match(await draw(false),/unavailable/);
await draw(false);
assert.match(await draw(false),/USGS/);
assert(draws>0);
photos.stop();
console.log('PASS map projection, Google destinations, tile bounds, no gesture fetches and imagery fallback');
