// Visitor-side details for the north drive of FCI Sheridan (tile 2,1).
// Sign wording and planting from OPB's FCI Sheridan entrance photograph.
// Approximate siting on the game's road network. All decoration is non-solid.
import * as THREE from '../vendor/three/three.module.js';

const STONE = 0xb8ab93, LIGHT = 0xe5dac1, WHITE = 0xf4f1dd, BLUE = 0x263958;
const RED = 0xb73638, IRON = 0x333b41, SILVER = 0xb4bdbe;
const sx = 4485, sz = 2840, yaw = -1.28;
const sin = Math.sin(yaw), cos = Math.cos(yaw);
const signPoint = (x,d) => [sx + x*cos + d*sin, sz - x*sin + d*cos];

function lettering(group, y, out) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 320;
  const g = canvas.getContext('2d');
  g.fillStyle = '#d7cdb5';
  g.fillRect(0,0,1024,320);
  g.textAlign = 'center';
  g.fillStyle = '#272620';
  g.font = 'bold 141px Georgia, serif';
  g.fillText('FCI SHERIDAN',512,167,965);
  g.fillRect(155,200,714,5);
  g.font = 'bold 63px Arial, sans-serif';
  g.fillText('27072 BALLSTON RD',512,276);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshLambertMaterial({map});
  out?.textures.push(map); out?.materials.push(material);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4,2), material);
  const [x,z] = signPoint(0,.484);
  mesh.position.set(x,y+1.78,z);
  mesh.rotation.y = yaw;
  mesh.receiveShadow = true;
  mesh.name = 'FCI Sheridan lettering';
  group.add(mesh);
}

export function prisonEntry(group, ground, far, out) {
  const positions = [], colors = [], color = new THREE.Color(), vertex = new THREE.Vector3();
  const cube = new THREE.BoxGeometry(), bush = new THREE.IcosahedronGeometry(1), flower = new THREE.OctahedronGeometry(1);
  function part(g,hex,x,y,z,w,h,d,angle=0) {
    const pos = g.attributes.position, c = Math.cos(angle), s = Math.sin(angle);
    color.setHex(hex);
    for (let i=0; i<(g.index?.count ?? pos.count); i++) {
      vertex.fromBufferAttribute(pos,g.index ? g.index.getX(i) : i);
      positions.push(x + c*w*vertex.x + s*d*vertex.z, y + h*vertex.y, z - s*w*vertex.x + c*d*vertex.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  function quad(a,b,c,d,hex) {
    color.setHex(hex);
    for (const v of [a,b,c,a,c,d]) {
      positions.push(...v);
      colors.push(color.r,color.g,color.b);
    }
  }
  const box = (...args) => part(cube,...args);
  const floor = ground(sx,sz);
  box(STONE,sx,floor+1.18,sz,6.98,3.4,.9,yaw);
  box(LIGHT,sx,floor+2.94,sz,7.26,.19,1.04,yaw);
  box(0x837763,sx,floor+.37,sz,7.18,.68,1.07,yaw);
  if (!far) {
    lettering(group,floor,out);
    // Round bronze crest with a small mountain silhouette.
    const disc = new THREE.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2);
    for (const [d,r,hex] of [[0,.66,0xc69e52],[.05,.56,BLUE]]) {
      const [x,z] = signPoint(0,d);
      part(disc,hex,x,floor+3.29,z,r,r,.42,yaw);
    }
    const crest = (u,h) => { const [x,z] = signPoint(u,.28); return [x,floor+3.29+h,z]; };
    quad(crest(-.42,-.2),crest(.42,-.2),crest(.05,.27),crest(-.08,.13),LIGHT);
  }
  for (const side of [-1,1]) {
    const [x,z] = signPoint(3.53*side,0);
    box(STONE,x,floor+1,z,.67,3,1.18,yaw);
    box(LIGHT,x,floor+2.54,z,.84,.16,1.31,yaw);
    for (let i=0;i<4;i++) {
      const [u,v] = signPoint(side*(4.32+i*1.07),.27);
      part(bush,i%2?0x486238:0x375331,u,ground(u,v)+.45,v,1.15,1.24-.14*i,1.04);
    }
  }
  if (!far) for (let i=0; i<32; i++) {
    const [x,z] = signPoint((i-15.5)*.32,.97+.23*Math.sin(i*1.94));
    const y = ground(x,z);
    part(bush,0x547931,x,y+.13,z,.37,.32,.31);
    part(flower,i%3?0xffc32b:0xe4671c,x,y+.43,z,.21,.15,.2);
  }

  // The flag sits in the grass inside the visitor loop.
  const fx = 4571, fz = 2812, fy = ground(fx,fz);
  const post = new THREE.CylinderGeometry(.055,.122,14,8);
  part(post,SILVER,fx,fy+6.95,fz,1,1,1);
  part(bush,0xe1b95f,fx,fy+14,fz,.16,.16,.16);
  part(new THREE.CylinderGeometry(1.14,1.35,.5,12),STONE,fx,fy+.08,fz,1,1,1);
  const cloth = (u,v) => [fx-u*4.18,fy+13.85-2.2*v-.38*u,fz+.29*Math.sin(u*8)*u];
  const cols = far ? 5 : 10;
  for (let i=0;i<cols;i++) {
    const a=i/cols,b=(i+1)/cols;
    for (let j=0;j<13;j++) {
      const corners = [cloth(a,j/13),cloth(b,j/13),cloth(b,(j+1)/13),cloth(a,(j+1)/13)];
      const hex = a<.4 && j<7 ? BLUE : j%2 ? WHITE : RED;
      quad(...corners,hex);
      quad(...corners.reverse(),hex);
    }
  }
  if (!far) for (let row=0;row<9;row++) for (let col=0;col<6-row%2;col++) {
    const pt=cloth(.035+.065*col+.0325*(row%2),.031+.059*row);
    part(flower,WHITE,...pt,.036,.036,.048);
  }

  // Follow terrain in short sections so the parking surface and paint stay
  // together on grades. Leave the service roads and the centre lane clear.
  const tyre = new THREE.CylinderGeometry(.33,.33,.22,8).rotateX(Math.PI/2);
  function lot(cx,cz,angle,count) {
    const c=Math.cos(angle),s=Math.sin(angle);
    function pt(u,v,lift) {
      const x=cx+u*c+v*s,z=cz-u*s+v*c;
      return [x,ground(x,z)+lift,z];
    }
    function strip(l,r,a,b,h,hex) {
      if (r < l) [l,r] = [r,l];
      quad(pt(l,a,h),pt(l,b,h),pt(r,b,h),pt(r,a,h),hex);
    }
    for (let i=0;i<count;i++) {
      const v=(i-count/2)*3;
      for (let j=-2;j<2;j++) strip(j*3,(j+1)*3,v,v+3,.064,0x56595b);
      if (far) continue;
      for (const side of [-1,1]) {
        for (const k of [0,1]) strip(side*(.45+2.6*k),side*(3.05+2.6*k),v,v+.105,.103,WHITE);
        if ((i+side+2)%3!==0) continue;
        const [x,y,z]=pt(3*side,v+1.5,0);
        const paint = [0xb1bdc7,0x7a3632,0x3b5366,0xf2eddf][(i+1+side)%4];
        for (const axle of [-1.36,1.36]) for (const dz of [-.87,.87]) {
          const [tx,ty,tz] = pt(3*side+axle,v+1.5+dz,.365);
          part(tyre,IRON,tx,ty,tz,1,1,1,angle);
        }
        box(paint,x,y+.69,z,4.38,.59,1.88,angle);
        box(0x33424b,x,y+1.19,z,2.37,.48,1.68,angle);
        box(paint,x,y+1.46,z,2.23,.09,1.68,angle);
      }
    }
  }
  lot(4513,2810,0,11);
  lot(4623.4,2793,.38,8);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const material = new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  out?.materials.push(material);
  const mesh = new THREE.Mesh(geometry,material);
  mesh.name='FCI Sheridan visitor entrance';
  mesh.castShadow = !far; mesh.receiveShadow = true;
  group.add(mesh);
}
