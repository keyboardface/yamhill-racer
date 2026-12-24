// One small sign atlas per town block, shared by all of its storefronts.
// World-space triangles let a wall breach cut through the lettering too.
import * as THREE from '../vendor/three/three.module.js';

function paint(g,s) {
  const {color,trim,text,style,name,sub}=s;
  const classic=style==='brick'||style==='awning', diner=style==='diner';
  // Paint in physical proportions so signs on short walls don't stretch.
  const w=128*s.span/s.height;
  g.save();
  g.scale(512/w,1);
  g.fillStyle=color;
  g.fillRect(0,0,w,128);
  g.fillStyle=trim;
  for(const y of [4,120]) g.fillRect(0,y,w,4);
  if (classic) {
    g.strokeStyle=trim; g.lineWidth=2;
    g.strokeRect(9,12,w-18,104);
    for(const x of [25,w-25]) {
      g.save(); g.translate(x,64); g.rotate(Math.PI/4);
      g.fillRect(-6,-6,12,12); g.restore();
    }
  }
  if (style==='garage'||diner) {
    for(const x of [10,w-55]) for(let j=0;j<3;j++) g.fillRect(x,44+j*15,45-j*7,6);
  }
  g.textAlign='center'; g.textBaseline='middle';
  const max=w-(classic?80:diner||style==='garage'?130:34);
  const font=classic?'Georgia':diner?'Georgia':'Arial';
  const size=sub?74:95;
  g.font=(diner?'italic ':'')+'bold '+size+'px '+font;
  const y=sub?50:67;
  g.fillStyle='rgba(0,0,0,.36)';
  g.fillText(name,w/2+2,y+3,max);
  g.fillStyle=text;
  g.fillText(name,w/2,y,max);
  if(sub) {
    g.font='bold 27px Arial';
    g.fillText(sub,w/2,99,w-42);
  }
  g.restore();
}

export function addShopSigns(view,near,labels) {
  if(typeof document==='undefined') return;
  const canvas=document.createElement('canvas');
  const cols=Math.min(4,Math.ceil(labels.length/8)),rows=Math.ceil(labels.length/cols);
  canvas.width=cols*512; canvas.height=rows*128;
  const g=canvas.getContext('2d');
  if(!g) return;
  const pos=[],uv=[];
  labels.forEach((s,i)=>{
    const col=i%cols,row=Math.floor(i/cols);
    g.save(); g.translate(col*512,row*128); paint(g,s); g.restore();
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      const t=(u-.5)*s.span;
      pos.push(s.x+t*s.nz,s.y+(v-.5)*s.height,s.z-t*s.nx);
      uv.push((col+.006+.988*u)/cols,1-(row+.98-.96*v)/rows);
    }
  });
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const material=new THREE.MeshBasicMaterial({map});
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const signs=new THREE.Mesh(geometry,material);
  signs.name='Shop signs';
  near.add(signs);
  view.textures.push(map);
  view.materials.push(material);
}
