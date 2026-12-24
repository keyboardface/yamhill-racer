import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inPoly } from '../game/src/campus.js';
import { makeTileData } from '../game/src/data.js';
import { readTileData } from '../game/src/tilepack.js';
import { locateStores, storefronts } from '../game/src/storelocations.js';
import { footprintMeshes,planFootprint,roadContext,streetGrid } from '../game/src/townmodel.js';
import { cutOpenings } from '../game/src/breachcut.js';

const root=new URL('../game/assets/',import.meta.url);
const W=JSON.parse(fs.readFileSync(new URL('world.json',root)));
const tiles=new Set(storefronts.map(s=>[Math.round(s.x/2000),Math.round(s.z/2000)].join('_')));
const seen=new Set(), labels=[];
for (const tile of tiles) {
  const data=await readTileData(async f=>Uint8Array.from(fs.readFileSync(new URL('tiles/'+tile+'/'+f,root))).buffer,W.packed);
  const td=makeTileData(W,...tile.split('_').map(Number),data);
  const stores=locateStores(td), roads=roadContext(td.renderRoads), street=streetGrid(td.renderRoads);
  for (const [b,list] of stores) {
    assert.deepEqual(b.stores,list);
    if(list.some(s=>s.walk)) {
      const [a,b1,,d]=b.pts;
      for(let i=0;i<=24;i++) for(let j=0;j<=24;j++) {
        const [x,z]=a.map((n,k)=>n+(b1[k]-n)*i/24+(d[k]-n)*j/24);
        assert(![2,3,4,5].includes(td.surfaceAt(x,z)),list[0].name);
        assert(!td.buildings.some(o=>o!==b && o.pts && inPoly(o.pts,x,z)),list[0].name);
      }
    }
    const model=footprintMeshes(planFootprint(b,roads),td.terrainAt,street,list);
    if (!model || model.labels.length!==list.length) console.log('missing faces',list.map(s=>s.name));
    assert(model);
    for(const s of list) {
      if (seen.has(s)) console.log('duplicate',s.name);
      seen.add(s);
    }
    for(const s of model.labels) {
      assert(s.span>1.6 && s.height>.45,s.name);
      assert(Number.isFinite(s.x+s.y+s.z+s.span+s.height));
      const cut=cutOpenings(model.near,[{...s,y:td.terrainAt(s.x,s.z),height:3,width:5}]);
      assert(cut,s.name);
      cut.dispose();
      labels.push(s);
    }
    model.near.dispose(); model.far.dispose();
  }
}
console.log('Stores',storefronts.length,'matched',seen.size,'labels',labels.length,'tiles',tiles);
for(const s of storefronts) if(!seen.has(s))console.log('not found',s.name,s.x,s.z);
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(labels));
assert.equal(labels.length,storefronts.length);
assert.equal(seen.size,storefronts.length);
