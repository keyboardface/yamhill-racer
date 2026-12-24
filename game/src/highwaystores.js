// Highway 18 roadside details. All distances relative to each shop's front.
import * as THREE from '../vendor/three/three.module.js';
import { highwayFrame } from './sheridan.js';
import { dairyQueen } from './sheridandq.js';
import { market } from './sheridanmarket.js';
import { pumps } from './sheridanpumps.js';
import { addLampPools } from './nightlights.js';
import { box } from './campusmodel.js';

// Fit three islands between the service road and the highway shoulder.
const station = 16.85, depthScale = .66;
const steel = [.57,.59,.61], blue = [.03,.22,.55];
export function highwayDetail(m,b,ground,far) {
  const {p,angle} = highwayFrame(b), dq = b.shop === 'dq';
  const height = (x,d) => {
    const [a,,c] = p(x,0,d);
    return ground(a,c) - b.floor;
  };
  function block(x,d,w,depth,y0,y1,color) {
    const [a,,c] = p(x,0,d);
    box(m,{c:[a,c],a:angle*180/Math.PI,L:w,W:depth,y0,y1,color},b.floor);
  }
  if (dq) dairyQueen(m,p,far);
  else {
    market(m,p,far);
    pumps(m,(x,y,d)=>p(x,y,d*depthScale+station),far,ground);
  }
  // Double-sided pole signs, set back from both the highway and access lanes.
  const x = dq ? -12 : 16, d = 16;
  block(x,d,.31,.31,height(x,d)-.2,7.8,steel);
  block(x,d,.72,.72,height(x,d)-.2,.67,steel);
  if (!dq) {
    block(x,d,.36,3.2,4.7,8.3,blue);
    block(x,d,.42,3.28,8.28,8.41,steel);
  } else {
    block(x,d,.24,2.2,6.8,8.15,[.73,.06,.11]);
  }
  if (far) return;
  const at = (u,v,h) => p(u,height(u,v)+h,v);
  function pad(a,c,l,r,h,col) {
    m.quad(at(a,l,h),at(c,l,h),at(c,r,h),at(a,r,h),col,[0,1,0]);
  }
  // Aprons end at the service lanes. Short slabs keep their edges on the grade.
  if (!dq) {
    for (let i=-14;i<14;i+=2) for (let j=14;j<20;j++)
      pad(i,i+2,j,j+1,.055,[.64,.63,.59]);
    for (const u of [-8,0,8]) for (const k of [-1,1])
      pad(u+k*1.08,u+k*1.08+.11,14,19,.078,[.96,.76,.23]);
  } else {
    for (let j=-12;j<-2;j+=2) pad(-12,-7.65,j,j+2,.045,[.69,.68,.62]);
    for (let i=-24;i<3;i+=3) {
      for (let j=12;j<18;j+=2) pad(i,i+3,j,j+2,.053,[.38,.39,.39]);
      for (let j=12;j<16;j+=2) pad(i,i+.105,j,j+2,.081,[.91,.91,.84]);
    }
  }
}

// Draw lettering locally. No site photographs or third-party assets in the tile.
export function highwaySigns(out,near,b,ground) {
  if (typeof document === 'undefined') return;
  const {p,angle} = highwayFrame(b);
  const pools = (b.shop === 'dq' ? [[0,1.4],[0,-17.4]] : [[-10,station],[-5,station],[0,station],[5,station],[10,station],[0,1.2]])
    .map(([u,d]) => { const [x,,z] = p(u,0,d); return {x,z}; });
  addLampPools(out.detail,pools,(x,z)=>ground(x,z)+.07,4.3);
  function sign(w,h,faces,draw) {
    const canvas = document.createElement('canvas');
    canvas.width = 768; canvas.height = Math.round(768*h/w);
    const g = canvas.getContext('2d');
    g.scale(canvas.width/768,canvas.height/400);
    g.textAlign = 'center';
    const line = (s,y,size,c,font='Arial') => {
      g.fillStyle=c; g.font='bold '+size+'px '+font; g.fillText(s,384,y,720);
    };
    const band = (y,height,color) => { g.fillStyle=color; g.fillRect(0,y,768,height); };
    draw(g,line,band);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
    const mat = new THREE.MeshBasicMaterial({ map, alphaTest:.45 });
    out.materials.push(mat); out.textures.push(map);
    const shape = new THREE.PlaneGeometry(w,h);
    for (const [x,y,d,turn] of faces) {
      const face = new THREE.Mesh(shape,mat);
      face.position.set(...p(x,y,d));
      face.rotation.y = -angle + turn*Math.PI/2;
      near.add(face);
    }
  }
  if (b.shop === 'dq') {
    const logo = (g,line) => {
      for (const [s,c] of [[1,'#fff9dd'],[.92,'#ce1e32']]) {
        g.save(); g.translate(384,200); g.scale(s,s); g.fillStyle=c; g.beginPath();
        g.moveTo(-384,0); g.bezierCurveTo(-110,-270,110,-270,384,0);
        g.bezierCurveTo(110,270,-110,270,-384,0); g.fill(); g.restore();
      }
      line('Dairy',181,125,'white','Georgia'); line('Queen',298,125,'white','Georgia');
    };
    sign(3.4,2.1,[[0,4.64,.62,0],[0,4.64,-16.76,2]],logo);
    sign(4.8,3,[[-12.17,7.65,16,-1],[-11.83,7.65,16,1]],logo);
  } else {
    sign(5,1.4,[[0,4.55,.55,0]],(g,line,band)=>{
      band(0,400,'#242c30'); line('VALLEY',182,192,'#7ce0ed'); line('MARKET',352,164,'white');
    });
    sign(4.2,.66,[[0,5.62,station+5.26*depthScale,0]],(g,line,band)=>{
      band(0,400,'white'); line('Chevron',321,337,'#0056a1');
    });
    sign(3.1,3.45,[[16.23,6.52,16,1],[15.77,6.52,16,-1]],(g,line,band)=>{
      band(0,400,'white'); line('Chevron',78,83,'#0056a1');
      for (const [y,c] of [[96,'#0074bd'],[186,'#e42238']]) {
        g.fillStyle=c; g.beginPath();
        for (const [u,v] of [[94,0],[384,33],[674,0],[674,74],[384,109],[94,74]]) g.lineTo(u,y+v);
        g.fill();
      }
      band(309,91,'#0056a1'); line('VALLEY MARKET',378,62,'white');
    });
  }
}
