// Near and distant Main Street models use the same solid landmark footprints.
import * as THREE from '../vendor/three/three.module.js';
import { buildCampusGeometry, box } from './campusmodel.js';
import { brickMaterial, markMasonry } from './campusbrick.js';
import { greenFrog } from './greenfrog.js';
import { shopFront } from './sheridanshops.js';
import { sheridanStreet } from './sheridanstreet.js';
import { highwayDetail, highwaySigns } from './highwaystores.js';
import { mainFuel, fuelSigns } from './mainfuel.js';
import { storefront } from './sheridan.js';

const angle = -Math.atan(.08)*180/Math.PI;
const green = [.09,.32,.23], cream = [.95,.90,.75];
function frogSign(m,p) {
  const [x,y,z] = p(1,0,1.28);
  box(m,{c:[x,z],L:.42,W:2.54,a:angle,y0:4.24,y1:7.92,color:green},y);
  // A narrow face visible from directly across the street.
  for (const h of [4.45,5.98,7.68]) {
    m.quad(p(.79,h,2.56),p(1.21,h,2.56),p(1.21,h+.07,2.56),p(.79,h+.07,2.56),cream,[0,0,1]);
  }
}

// Simple storefronts for the adjoining blocks. Vary the transoms, awning
// colours and roofline without assigning invented businesses to addresses.
function neighbours(m,p,kind,far) {
  const face = (l,r,b,t,d,c) => m.quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),c,[.08,0,1]);
  const tall = kind === 'east';
  const colors = kind === 'west' ? [[.24,.44,.55],[.5,.21,.18]] : [green,[.33,.29,.26]];
  for (const [i,x] of [-5,5].entries()) {
    const tint = colors[i];
    face(x-4.92,x+4.92,3.5,4.55,.06,tint);
    for (const j of [-1,0,1]) {
      const a = x + j*3;
      m.pane(p(a,1,0));
      face(a-1.33,a+1.33,j ? .45 : -.1,3,.09,[.21,.32,.36]);
      m.glow = -1;
      if (tall) {
        m.pane(p(a,5,0));
        face(a-.69,a+.69,4.85,6.45,.06,[.34,.42,.48]);
        m.glow = -1;
        if (!far) face(a-.8,a+.8,4.74,4.85,.14,cream);
      }
      if (!far) {
        face(a-.045,a+.045,0,3,.11,cream);
        face(a-1.33,a+1.33,2.35,2.43,.12,cream);
      }
    }
    m.quad(p(x-4.95,3.59,.08),p(x+4.95,3.59,.08),p(x+4.95,2.87,1.44),p(x-4.95,2.87,1.44),tint,[0,1,1]);
    face(x-4.95,x+4.95,2.68,2.87,1.44,tint);
    if (!far) for (const dx of [-4.8,4.8]) face(x+dx-.13,x+dx+.13,-.2,4.65,.16,cream);
  }
}

export function shopGeometry(building,ground,far) {
  const { shop, floorAt, floor } = building, p = storefront(floorAt[0],floor);
  return buildCampusGeometry({ ...building, dress(m) {
    if (shop === 'marathon') mainFuel(m,building,ground,far);
    else if (shop === 'dq' || shop === 'market') highwayDetail(m,building,ground,far);
    else if (shop === 'frog') {
      greenFrog(m,p,far);
      frogSign(m,p);
      sheridanStreet(m,ground,far);
    } else if (shop === 'tj' || shop === 'pharmacy') shopFront(m,p,far,shop);
    else neighbours(m,p,shop,far);
  } },ground,far);
}

// Lettering stays local to this tile and uses the engine's existing mipmaps.
function addSign(out,near,building) {
  if (typeof document === 'undefined') return;
  const {shop, floorAt, floor} = building;
  if (!['frog','tj','pharmacy'].includes(shop)) return;
  const frog = shop === 'frog', tj = shop === 'tj';
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = frog ? 768 : 180;
  const g = canvas.getContext('2d');
  const band = (y,h,color) => { g.fillStyle=color; g.fillRect(0,y,512,h); };
  const line = (text,y,font,color) => {
    g.font = font; g.textAlign='center'; g.fillStyle=color; g.fillText(text,256,y,485);
  };
  if (frog) {
    band(0,768,'#fff5d8');
    line("Lee’s",92,'italic bold 96px Georgia','#ac3527');
    line('Green Frog',211,'bold 106px Georgia','#166343');
    line('AMERICAN • CHINESE',287,'bold 39px Arial','#983525');
    band(319,28,'#21553d');
    for (let y=350;y<768;y+=36) band(y,2,'#dfd8be');
    for (const [i,label] of ['119 E MAIN','RESTAURANT','AND LOUNGE'].entries())
      line(label,462+103*i,'bold 63px Arial','#293b36');
  } else if (tj) {
    band(0,180,'#78441f');
    line("TJ’S",100,'bold 108px Georgia','white');
    line('Superette',164,'italic bold 67px Georgia','#ffdf62');
  } else {
    band(0,180,'#342f2b');
    line('SHERIDAN',49,'bold 42px Georgia','#fce7c8');
    line('PHARMACY',121,'bold 82px Georgia','#f8a66d');
    line('LIQUOR STORE  +  GIFT SHOP',163,'bold 29px Arial','white');
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({map});
  out.textures.push(map); out.materials.push(material);
  const p = storefront(floorAt[0],floor);
  for (const side of frog ? [-1,1] : [0]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(frog ? 2.4 : 4.5,frog ? 3.54 : 1.54),material);
    sign.position.set(...(frog ? p(1+.23*side,6.08,1.28) : p(0,4.8,.65)));
    sign.rotation.y = Math.atan(.08) + side*Math.PI/2;
    near.add(sign);
  }
}

export function addShop(out,b,ground,mat) {
  const shape = markMasonry(shopGeometry(b,ground,false), b.parts[0].wall);
  const near = new THREE.Mesh(shape,brickMaterial(mat));
  const far = new THREE.Mesh(shopGeometry(b,ground,true),mat);
  near.name = far.name = b.name;
  near.castShadow = near.receiveShadow = far.receiveShadow = true;
  near.visible = far.visible = false;
  if (b.shop === 'marathon') fuelSigns(out,near,b,ground);
  else if (b.shop === 'dq' || b.shop === 'market') highwaySigns(out,near,b,ground);
  else addSign(out,near,b);
  out.detail.add(near,far);
  out.campusLods.push({ near, far, cx:b.floorAt[0], cz:b.floorAt[1] });
}
