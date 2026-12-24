// Web Mercator tiles are square in the valley's fixed-scale Mercator frame.
import { valley } from './earth/crossing.js';
import { tileXToLon, tileYToLat, R_EARTH } from './earth/geo.js';
import { USGS, USGS_Z } from './earth/usgs.js';

const [west,north] = valley(tileYToLat(0,0),tileXToLon(0,0));
const span = valley(0,180)[0] - west;
// Oregon's 2024 cache uses a different origin and rounded resolutions.
// From ImageServer?f=json, tileInfo.lods[17..19].
const oregon = 'https://imagery.oregonexplorer.info/arcgis/rest/services/OSIP_2024/OSIP_2024_WM/ImageServer/tile/{z}/{y}/{x}';
const scale = span/(2*Math.PI*R_EARTH);
const osipWest = west + (Math.PI*R_EARTH-20037700)*scale;
const osipNorth = north + (Math.PI*R_EARTH-30241100)*scale;
const resolution = [1.1943315553297773,.5971657776648887,.2984505969011938];
const limit = 96;

export function photoTiles(bounds,ppm,maxLevel=19) {
  const [x0,z0,x1,z1] = bounds;
  // A large display should never require more tiles than the cache can hold.
  let level = Math.min(maxLevel,Math.round(Math.log2(span*ppm/256)));
  while (level>0) {
    const local = level>USGS_Z;
    const size = local ? resolution[level-17]*256*scale : span/2**level;
    const originX = local ? osipWest : west, originZ = local ? osipNorth : north;
    const left = Math.floor((x0-originX)/size), right = Math.floor((x1-originX)/size);
    const top = Math.floor((z0-originZ)/size), bottom = Math.floor((z1-originZ)/size);
    if ((right-left+1)*(bottom-top+1)>limit) { level--; continue; }
    const tiles = [];
    for (let y=top; y<=bottom; y++) for (let x=left; x<=right; x++) {
      const url = (local ? oregon : USGS.imagery).replace('{z}',level).replace('{x}',x).replace('{y}',y);
      tiles.push({url, local, x:originX+x*size, z:originZ+y*size, size, distance:Math.hypot(x-(left+right)/2,y-(top+bottom)/2)});
    }
    return tiles.sort((a,b)=>a.distance-b.distance);
  }
  return [];
}

export function createPhotos() {
  const cache = new Map(), loading = new Map(), failed = new Map();
  let key, tiles = [], fallbackUntil = 0;
  function stop() {
    for (const controller of loading.values()) controller.abort();
    loading.clear();
    key = null;
  }
  async function load(url) {
    const controller = new AbortController();
    loading.set(url,controller);
    const timer = setTimeout(()=>controller.abort(),15000);
    try {
      const response = await fetch(url,{signal:controller.signal});
      if (!response.ok) throw Error(response.status);
      const image = await createImageBitmap(await response.blob());
      if (loading.get(url)!==controller) { image.close(); return; }
      cache.set(url,image);
      if (cache.size>limit) {
        const oldest = cache.keys().next().value;
        cache.get(oldest).close();
        cache.delete(oldest);
      }
    } catch {
      if (loading.get(url)===controller) failed.set(url,performance.now()+30000);
    } finally {
      clearTimeout(timer);
      if (loading.get(url)===controller) loading.delete(url);
    }
  }
  function draw(ctx,bounds,scale,d,moving) {
    const maxLevel = performance.now()<fallbackUntil ? USGS_Z : 19;
    const next = [bounds,scale/d,moving,maxLevel].join(':');
    if (key!==next) {
      key = next;
      tiles = photoTiles(bounds,scale/d,maxLevel);
      if (!moving) {
        const visible = new Set(tiles.map(t=>t.url));
        for (const [url,c] of loading) if (!visible.has(url)) { c.abort(); loading.delete(url); }
        for (const [url,time] of failed) if (time<performance.now()) failed.delete(url);
        for (const {url} of tiles) if (cache.has(url)) {
          const image = cache.get(url);
          cache.delete(url); cache.set(url,image);
        }
      }
    }
    let missing = 0, errors = 0;
    for (const {url,x,z,size} of tiles) {
      const image = cache.get(url);
      if (image) {
        const left = Math.round((x-bounds[0])*scale), top = Math.round((z-bounds[1])*scale);
        ctx.drawImage(image,left,top,Math.round((x+size-bounds[0])*scale)-left,Math.round((z+size-bounds[1])*scale)-top);
      } else if (failed.get(url)>performance.now()) errors++;
      else {
        missing++;
        if (!moving && loading.size<6 && !loading.has(url)) load(url);
      }
    }
    const local = tiles[0]?.local;
    if (errors && local) fallbackUntil = performance.now()+60000;
    const source = local ? 'Oregon OSIP 2024' : 'USDA / USGS The National Map';
    return (errors ? 'Some photos unavailable' : missing ? 'Loading photos…' : 'Aerial photos') + ' · ' + source;
  }
  return {draw,stop};
}
