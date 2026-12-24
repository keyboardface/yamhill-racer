// Lettering for the W Main forecourt, painted locally into a single atlas.
// No live prices or external artwork. The roadside sign reads in both directions.
import * as THREE from '../vendor/three/three.module.js';

const BLUE = '#173a86', RED = '#d12938', WHITE = '#fbfaf5';
const pole = [16,16,480,640], market = [16,688,992,120], canopy = [16,840,784,152];
const ice = [530,16,464,128], open = [530,170,464,176];
const plain = [800,500,0,0];

function lettering() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = WHITE;
  ctx.fillRect(0,0,1024,1024);
  function fill(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  }
  function text(word,x,y,size,width,color) {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.font = '900 ' + size + 'px Arial, sans-serif';
    ctx.fillText(word,x,y,width);
  }
  // White field, red and blue bands, and an octagonal M medallion.
  for (const [r,color] of [[153,BLUE],[139,WHITE]]) {
    ctx.beginPath();
    for (let i=0; i<8; i++) {
      const angle = (i+.5)*Math.PI/4;
      ctx.lineTo(256 + r*Math.cos(angle),179 + r*Math.sin(angle));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  text('M',256,258,219,206,RED);
  text('MARATHON',256,413,98,452,BLUE);
  fill(16,438,480,17,RED);
  fill(16,467,480,189,BLUE);
  text('AMERICAN',256,551,77,434,WHITE);
  text('MARKET',256,628,77,410,WHITE);

  fill(...market,BLUE);
  fill(16,792,992,16,RED);
  text('AMERICAN MARKET',512,777,102,942,WHITE);
  text('MARATHON',408,962,133,758,BLUE);
  text('I C E',762,118,107,414,BLUE);
  fill(...open,'#111c36');
  ctx.strokeStyle = '#44c7ff';
  ctx.lineWidth = 8;
  ctx.strokeRect(543,183,438,150);
  ctx.shadowColor = '#fe152f';
  ctx.shadowBlur = 14;
  text('OPEN',762,300,117,399,'#ff7578');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function mainFuelBrand(out, near, p, shop) {
  const positions = [], uv = [], colors = [], indices = [];
  const color = new THREE.Color();
  function quad(a,b,c,d,region=plain,tint=0xffffff) {
    const i = positions.length/3;
    positions.push(...a,...b,...c,...d);
    indices.push(i,i+1,i+2,i,i+2,i+3);
    const [x,y,w,h] = region;
    const l=x/1024, r=(x+w)/1024, t=1-y/1024, bottom=1-(y+h)/1024;
    uv.push(l,bottom,r,bottom,r,t,l,t);
    color.setHex(tint);
    for (let j=0; j<4; j++) colors.push(color.r,color.g,color.b);
  }
  // Local face direction 0 = south, ±1 = east/west, 2 = north.
  function face(frame,x,y,d,w,h,turn,region,tint) {
    const dx = turn === 2 ? -w/2 : turn ? 0 : w/2, dz = turn === 2 ? 0 : -turn*w/2;
    quad(frame(x-dx,y-h/2,d-dz),frame(x+dx,y-h/2,d+dz),
      frame(x+dx,y+h/2,d+dz),frame(x-dx,y+h/2,d-dz),region,tint);
  }
  function post(w,length,lo,hi,tint) {
    const l=8-w/2, r=8+w/2, a=7.5-length/2, b=7.5+length/2;
    face(p,8,(lo+hi)/2,b,w,hi-lo,0,plain,tint);
    quad(p(r,lo,a),p(l,lo,a),p(l,hi,a),p(r,hi,a),plain,tint);
    quad(p(l,hi,a),p(l,hi,b),p(r,hi,b),p(r,hi,a),plain,tint);
    quad(p(l,lo,a),p(r,lo,a),p(r,lo,b),p(l,lo,b),plain,tint);
    for (const side of [-1,1]) face(p,8+side*w/2,(lo+hi)/2,7.5,length,hi-lo,side,plain,tint);
  }
  post(.86,.86,-.6,.64,0x929797);
  post(.44,.61,.64,4.07,0xb9bec4);
  post(.47,3.1,4.07,8.17,0x173a86);
  for (const side of [-1,1]) {
    face(p,8+side*.27,6.12,7.5,2.98,3.98,side,pole);
  }
  // The raised wordmark sits at the left end of the wide blue band.
  for (const [x,d,turn,width] of [[0,7.96,0,11.4],[0,-7.96,2,11.4],
    [-5.76,0,-1,15.8],[5.76,0,1,15.8]]) {
    const u = turn === 2 ? -1 : turn ? 0 : 1, v = turn === 2 ? 0 : -turn;
    const stripe = (start,end,y,h,region,tint) => {
      const a = (start+end-width)/2;
      face(p,x+u*a,y,d+v*a,end-start,h,turn,region,tint);
    };
    stripe(.22,4.52,5.41,.82,canopy);
    stripe(4.52,width-.22,5.41,.67,plain,0x173a86);
    stripe(.22,width-.22,4.87,.15,plain,0xd12938);
  }
  // Pass both corners through shop to follow the lot’s horizontal scale.
  face(shop,0,3.78,.32,8.6,1.02,0,market);
  face(shop,2.45,2.13,.27,1.48,.56,0,open);
  face(shop,-9.55,1.19,1.08,1.75,.48,0,ice);

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const map = typeof document === 'undefined' ? null : lettering();
  const mat = new THREE.MeshBasicMaterial({map,vertexColors:true});
  out.materials.push(mat);
  if (map) out.textures.push(map);
  const mesh = new THREE.Mesh(geometry,mat);
  mesh.name = 'Main Street station signs';
  near.add(mesh);
}
