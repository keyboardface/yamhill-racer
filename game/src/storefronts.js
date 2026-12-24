// Locate each surveyed point on one exterior wall. Keep the full footprint
// for collisions, then use the final drawn edge to align doors and lettering.
import { edges, shade } from './campusmodel.js';
import { nearest } from './storelocations.js';
import { foodDisplay } from './shopfood.js';
import { garageDetail } from './shopgarage.js';
import { shopWalk } from './shopwalk.js';

export function placeStores(parts,stores) {
  const faces=parts.flatMap(part=>edges(part.pts).map(e=>({...e,part})));
  for (const store of stores) {
    const match=nearest(store,faces);
    if (!match || match.distance>4) continue;
    const {e,u}=match;
    (e.part.stores??=[]).push({store,u,p:e.p,q:e.q});
  }
}

const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const white=[.94,.92,.85], steel=[.17,.21,.22], glass=[.19,.32,.38];

export function drawStores(w,slots,labels) {
  slots.sort((a,b)=>a.u-b.u);
  for (let i=0;i<slots.length;i++) {
    const {store:s,u}=slots[i];
    const left=i?(slots[i-1].u+u)/2:0, right=i+1<slots.length?(slots[i+1].u+u)/2:w.L;
    const width=Math.min(right-left-.08,s.width||32);
    const x=Math.min(right-width/2-.04,Math.max(left+width/2+.04,u));
    const l=x-width/2, r=x+width/2, f=w.soil(x,.1);
    const color=rgb(s.color), trim=rgb(s.trim);
    const diner=s.style==='diner', awning=s.style==='awning', brick=s.style==='brick'||diner;
    const market=s.style==='market', garage=s.style==='garage';
    const top=Math.max(2.83,Math.min(w.top-f-.05,market?5.2:3.94));
    const head=f+Math.min(2.65,top-.77), sill=f+(market?.24:.51);
    const frame=garage?trim:brick?[.49,.24,.18]:shade(trim,.87);
    if(s.walk) shopWalk(w,s,l,r);
    w.rect(l,r,f-.6,f+top,.042,frame);
    w.ledge(l,r,f-.38,sill,.095,brick?[.51,.23,.16]:shade(frame,.79));
    w.ledge(l,r,sill-.07,sill+.045,.16,trim);
    const n=Math.max(1,Math.round((width-.45)/(garage?4.8:3.05))), step=(width-.45)/n;
    const door=Math.floor(n/2);
    const food=/burger|pizza|pizzeria|coffee|ice cream|yogurt|sushi|cafe|restaurant|taco|subway|subs|baja|chicken|pancake|ihop|wendy|chipotle|mcdonald|kfc|dairy queen|starbucks|jack in the box|arb[y’]|sandwich|mexican|nancy jo|panda express/i.test(s.name+' '+s.sub);
    for(let j=0;j<n;j++) {
      const a=l+.225+j*step, b=a+step, c=(a+b)/2;
      if (garage && j!==door) {
        w.rect(a+.06,b-.06,f,head,.13,trim);
        for(let y=f+.24;y<head;y+=.26) w.rect(a+.06,b-.06,y,y+.026,.145,shade(trim,.72));
        for(const k of [-1,0,1]) w.pane(c+k*step*.27,head-.64,step*.23,.36,.16,glass);
        garageDetail(w,s,c,f,step,head,j);
      } else if (j===door) {
        const d=Math.min(1.02,step*.44);
        w.rect(a,b,f-.16,head,.18,steel);
        for (const k of [-1,1]) {
          w.pane(c+k*d*.5,f+.17,d-.075,head-f-.29,.19,glass);
          w.rect(c+k*d*.5-.24,c+k*d*.5+.24,f+.29,f+.37,.215,shade(trim,.62));
          w.rect(c+k*.10-.018,c+k*.10+.018,f+.79,f+1.43,.23,white);
          w.rect(c+k*d*.5-.22,c+k*d*.5+.22,f+1.54,f+1.75,.21,k>0?white:color);
        }
        w.ledge(a,b,f-.04,f+.06,.39,steel);
      } else {
        w.rect(a,b,sill,head,.12,steel);
        for (const k of [-1,1]) {
          const mid=c+k*step*.245;
          w.pane(mid,sill+.07,step*.49-.065,head-sill-.15,.14,glass);
          w.rect(mid-step*.224,mid+step*.224,head-.45,head-.39,.15,trim);
          // The upper pane catches the sky, with a slanted glint across the glass.
          w.rect(mid-step*.215,mid+step*.215,head-.38,head-.11,.148,[.38,.52,.58]);
          const a=mid-step*.21, b=mid+step*.21;
          w.m.quad(w.at(a,sill+.38,.148),w.at(b,head-.53,.148),w.at(b,head-.47,.148),
            w.at(a,sill+.45,.148),[.27,.4,.46],[w.e.ox,0,w.e.oz]);
          // Merchandise cards, menus and sale posters in alternating panes.
          if (food && j===door-1 && k===1) {
            foodDisplay(w,s,mid,f+.69,step*.45);
          } else if ((j+k+n)%5===0 && step>1.5) {
            const y=sill+.36;
            w.rect(mid-.29,mid+.29,y,y+.78,.152,white);
            w.rect(mid-.24,mid+.24,y+.3,y+.72,.16,color);
            for(let t=0;t<3;t++) w.rect(mid-.19,mid+.19,y+.07+t*.065,y+.095+t*.065,.16,steel);
          }
        }
      }
      w.ledge(a-.055,a+.055,f-.2,head,.2,shade(frame,.75));
    }
    for(const a of [l+.11,r-.11]) {
      w.ledge(a-.11,a+.11,f-.34,head,.245,frame);
      if(brick) for(let y=f+.11;y<head;y+=.16) w.rect(a-.11,a+.11,y,y+.013,.25,[.76,.58,.43]);
    }
    w.ledge(l,r,head,f+top,.25,color);
    w.ledge(l-.025,r+.025,f+top-.07,f+top+.035,.36,trim);
    if(awning||diner) {
      const count=Math.ceil(width/.55);
      for(let j=0;j<count;j++) {
        const a=l+width*j/count, b=l+width*(j+1)/count, tint=j%2?trim:color;
        w.m.quad(w.at(a,head+.035,.18),w.at(b,head+.035,.18),w.at(b,head-.24,.65),w.at(a,head-.24,.65),tint,[0,1,0]);
        w.rect(a,b,head-.35,head-.24,.65,tint);
      }
    } else {
      w.ledge(l,r,head-.12,head+.025,.54,trim);
      if (market) w.rect(l,r,head-.084,head-.033,.55,color);
    }
    const height=Math.min(top+f-head-.19,Math.max(.76,width/5));
    const span=Math.min(width-.32,height*Math.min(13,Math.max(4,Math.max(s.name.length*.64,s.sub.length*.32))));
    const center=(head+f+top)/2;
    w.ledge(x-span/2-.055,x+span/2+.055,center-height/2-.04,center+height/2+.04,.31,shade(color,.67));
    const [sx,y,sz]=w.at(x,center,.33);
    labels.push({...s,x:sx,y,z:sz,nx:w.e.ox,nz:w.e.oz,span,height});
  }
}
