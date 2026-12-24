// Main Street, Sheridan. Two rows of dispensers flank the attendant booth.
// All parts are decorative, with the forecourt and canopy lettering separate.
const WHITE = [.96,.96,.95], RED = [.91,.08,.13], BLUE = [.02,.25,.68];
const METAL = [.67,.69,.71], BLACK = [.08,.10,.12], GREY = [.23,.25,.27];
const UP = [0,1,0], DOWN = [0,-1,0];

export function mainPumps(m, p, far, ground) {
  const floor = p(0,0,0)[1];
  function grade(x,d) {
    const [u,,v] = p(x,0,d);
    return ground(u,v) - floor;
  }
  function deck(x,d,y,w,l,col,normal=UP) {
    m.quad(p(x-w/2,y,d-l/2),p(x+w/2,y,d-l/2),p(x+w/2,y,d+l/2),p(x-w/2,y,d+l/2),col,normal);
  }
  function shell(x,d,w,l,y,h,col) {
    for (const s of [-1,1]) {
      const a=x+s*w/2, b=d+s*l/2;
      m.quad(p(a,y,d-l/2),p(a,y,d+l/2),p(a,h,d+l/2),p(a,h,d-l/2),col,[s,0,0]);
      m.quad(p(x-w/2,y,b),p(x+w/2,y,b),p(x+w/2,h,b),p(x-w/2,h,b),col,[0,0,s]);
    }
  }
  function box(x,d,w,l,y,h,col) {
    shell(x,d,w,l,y,h,col);
    deck(x,d,h,w,l,col);
  }

  // The large wordmark is placed separately on the white band.
  m.glow=-1;
  box(0,0,11.4,15.8,4.55,6.02,WHITE);
  deck(0,0,6.04,11.25,15.65,[.82,.83,.81]);
  deck(0,0,4.55,11.4,15.8,[.88,.88,.85],DOWN);
  if (!far) {
    for (const d of [-3.3,3.3]) {
      shell(0,d,11.22,.31,4.35,4.55,WHITE);
      deck(0,d,4.35,11.22,.31,METAL,DOWN);
    }
    for (const x of [-2.9,2.9]) for (const d of [-5.6,-1.8,1.8,5.6]) {
      deck(x,d,4.52,.83,.83,METAL,DOWN);
      m.glow=.12;
      deck(x,d,4.49,.69,.69,WHITE,DOWN);
      m.glow=-1;
    }
  }

  // Compact service kiosk. Leave clear driving lanes on both sides.
  const base = grade(0,0);
  box(0,0,1.75,2.58,base-.24,base+.99,BLUE);
  box(0,0,1.74,2.57,base+.99,base+2.27,[.21,.32,.37]);
  box(0,0,2.04,2.86,base+2.27,base+2.46,[.08,.15,.32]);
  if (!far) {
    for (const y of [.08, .97, 2.21]) shell(0,0,1.83,2.64,base+y,base+y+.065,METAL);
    for (const side of [-1,1]) {
      for (const z of [-1.28,0,1.28]) box(side*.87,z,.063,.062,base,base+2.27,WHITE);
      box(0,side*1.29,.064,.07,base+.99,base+2.27,WHITE);
      box(0,side*1.41,1.73,.3,base+.94,base+1.01,METAL);
      for (const u of [-.42,.42]) m.quad(p(u-.32,base+1.71,side*1.307),
        p(u+.32,base+1.83,side*1.307),p(u+.32,base+2.18,side*1.307),
        p(u-.32,base+2.18,side*1.307),[.4,.54,.61],[0,0,side]);
    }
  }

  for (const row of [-4.42,4.42]) for (const s of [-1,1]) {
    const d=s*3.85, pump=s*4.49, pillar=s*3.3;
    const samples = [grade(row,d)];
    for (const x of [-.79,.79]) for (const z of [d-2.59,d+2.59]) samples.push(grade(row+x,z));
    const y=Math.max(...samples)+.14;
    box(row,d,1.58,5.18,Math.min(...samples)-.21,y,[.72,.72,.68]);
    shell(row,pillar,.5,.5,y+2.88,4.55,WHITE);
    shell(row,pillar,.5,.5,y,y+2.88,BLUE);
    box(row,pump,.74,1.42,y,y+.72,WHITE);
    shell(row,pump,.76,1.43,y+.19,y+.72,BLUE);
    box(row,pump,.76,1.43,y+.72,y+1.6,GREY);
    for (const j of [-1,1]) shell(row,pump+j*.655,.71,.12,y+1.6,y+2.18,METAL);
    deck(row,pump,y+2.18,.95,1.59,WHITE,DOWN);
    box(row,pump,.95,1.59,y+2.18,y+2.8,WHITE);
    if (far) continue;
    box(row,pillar,.56,.56,y,y+.64,BLUE);
    box(row,s*2.35,.68,.64,y,y+.94,GREY);
    box(row,s*2.35,.74,.72,y+.94,y+1.06,METAL);
    for (const j of [-1,1]) {
      for (const z of [d-2.28,d+2.28]) {
        box(row+j*.5,z,.17,.17,y,y+.98,BLUE);
        shell(row+j*.5,z,.18,.18,y+.78,y+.86,WHITE);
      }
      // Front and back control panels with a short loop of hose.
      const at = (u,h,t)=>p(row+j*t,y+h,pump-j*u);
      const face = (a,b,l,r,t,col)=>m.quad(at(a,l,t),at(b,l,t),at(b,r,t),at(a,r,t),col,[j,0,0]);
      face(-.4,.4,.76,1.54,.4,BLACK);
      m.glow=.16;
      face(-.31,.31,1.31,1.47,.42,[.78,.92,.89]);
      face(-.19,.19,1.02,1.24,.42,[.24,.62,.83]);
      m.glow=-1;
      for (const u of [-.24,0,.24]) face(u-.093,u+.093,.81,.94,.42,[1,.75,.12]);
      face(.47,.63,.85,1.25,.41,RED);
      const loop=[[.57,2.19],[.79,1.21],[.86,.47],[.78,.2],[.64,.16],[.49,.29],[.54,1.04]];
      for (let i=1;i<loop.length;i++) {
        const [a,b]=loop[i-1], [u,v]=loop[i], len=Math.hypot(u-a,v-b);
        const dx=.029*(v-b)/len, dy=.029*(a-u)/len;
        for (const n of [-1,1]) m.quad(at(a+dx,b+dy,.45),at(a-dx,b-dy,.45),
          at(u-dx,v-dy,.45),at(u+dx,v+dy,.45),BLACK,[n,0,0]);
      }
      // The red M is repeated on the upper valance and lower blue cabinet.
      for (const [h,t] of [[.45,.39],[2.525,.5]]) {
        face(-.31,.31,h-.216,h+.216,t,BLUE);
        face(-.28,.28,h-.19,h+.19,t+.012,WHITE);
        for (const k of [-1,1]) {
          face(k*.21,k*.13,h-.144,h+.144,t+.023,RED);
          m.quad(at(k*.13,h+.144,t+.023),at(0,h+.025,t+.023),
            at(0,h-.088,t+.023),at(k*.13,h+.027,t+.023),RED,[j,0,0]);
        }
      }
    }
  }
}
