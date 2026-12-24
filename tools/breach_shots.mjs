// Launch a coasting car at 200 mph into the west window of Lee's Green Frog.
import {holdCar} from './lib/startgame.mjs';
import puppeteer from 'puppeteer-core';
import {writeFileSync, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const out = process.argv[2] || '/tmp/yr-breach';
mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']});
try {
  const p=await b.newPage(), errors=[];
  await p.setViewport({width:1220,height:760});
  p.on('pageerror',e=>{ errors.push(e.message); console.error(e); });
  p.on('console',m=>{if(m.type()==='error' && /shader|WebGL|error:/i.test(m.text()))errors.push(m.text().slice(0,900));});
  await p.goto(process.env.YR_URL||'http://127.0.0.1:8173/');
  await p.waitForFunction(()=>window.game?.sessionSpawn,{timeout:60000});
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>!game.sessionSpawn.blocked,{timeout:65000});
  await holdCar(p,{x:3633.9,z:1291,yaw:Math.PI+.07983},55000);
  await p.evaluate(()=>game.graphics.set('high'));
  await new Promise(r=>setTimeout(r,1500));
  await p.evaluate(()=>{
    const before=game.world.onBreach;
    window.events=[];
    game.world.onBreach=(v,h,s,l)=>{
      events.push({pos:v.pos.clone(),inMph:s/.44704,outMph:v.vel.length()/.44704});
      before(v,h,s,l);
    };
    game.car.vel.set(-Math.sin(.07983)*89.408,0,-Math.cos(.07983)*89.408);
  });
  await p.waitForFunction(()=>game.world.breaches?.holes.length>=2,{timeout:4000}).catch(()=>console.log('missing breach'));
  const result=await p.evaluate(()=>({pos:game.car.pos,vel:game.car.vel,holes:game.world.breaches?.holes.map(h=>[h.x,h.y,h.z]),events:window.events}));
  console.log(result);
  await p.screenshot({path:out+'/chase.png'});
  await new Promise(r=>setTimeout(r,1200));
  for (const [n,x,z,h,a,c,j] of [['wide',3629,1286,2.3,3633,1276.5,1.5],['near',3633,1282,1.4,3633,1276.5,1.25],['inside',3633,1273,1.5,3632,1258,1.3]]) {
    const img=await p.evaluate(({x,z,h,a,c,j})=>{
      const {camera,renderer,scene,world}=game;
      camera.position.set(x,world.terrainAt(x,z)+h,z);
      camera.lookAt(a,world.terrainAt(a,c)+j,c);
      renderer.render(scene,camera);
      return renderer.domElement.toDataURL();
    },{x,z,h,a,c,j});
    writeFileSync(out+'/'+n+'.png',Buffer.from(img.split(',')[1],'base64'));
  }
  assert.deepEqual(errors,[]);
  assert.equal(result.events.length,2);
  assert(result.events.every(e=>e.inMph>e.outMph && e.outMph>0));
} finally { await b.close(); }
