// Sheridan Dairy Queen. Coordinates in metres from the centre of the highway
// wall. The two end signs attach to the cream panels in the red roof skirt.
const RED = [.77,.13,.14], RIDGE = [.95,.28,.24], RIM = [.46,.09,.10];
const CREAM = [.95,.88,.73], METAL = [.73,.72,.65], DARK = [.18,.19,.18];
const GLASS = [.20,.27,.28], SKY = [.42,.53,.58], WOOD = [.62,.33,.17];
const FRONT = [-.207,0,-.978], RIGHT = [-.978,0,.207], UP = [0,1,0];
const opposite = n => n.map(v => -v);

export function dairyQueen(m, p, far) {
  // Each wall has its own left-to-right drawing coordinates as seen from outside.
  for (const [end, flip, normal] of [[true,1,FRONT],[true,-1,opposite(FRONT)],
    [false,1,RIGHT],[false,-1,opposite(RIGHT)]]) {
    const a = (s,y,z) => end ? p(s*flip,y,flip === 1 ? z : -16.14-z) : p((7.65+z)*flip,y,-8.07-s*flip);
    const w = end ? 7.65 : 8.07;
    const rect = (l,r,b,t,z,col) => m.quad(a(l,b,z),a(r,b,z),a(r,t,z),a(l,t,z),col,normal);
    const slope = (l,r,l2,r2,lift,col) => m.quad(a(l,3.13,.59+lift),a(r,3.13,.59+lift),
      a(r2,5.72,.04+lift),a(l2,5.72,.04+lift),col,normal);
    slope(-w-.59,w+.59,-w-.04,w+.04,0,RED);
    rect(-w-.59,w+.59,3.02,3.13,.59,RIM);
    m.quad(a(-w-.59,3.02,.59),a(w+.59,3.02,.59),a(w,3.02,0),a(-w,3.02,0),DARK,[0,-1,0]);
    if (!far) for (let i = -19; i <= 19; i++) {
      const x = i*(w+.59)/20, top = i*(w+.04)/20;
      slope(x-.02,x+.02,top-.02,top+.02,.026,i%2 ? RIM : RIDGE);
    }
    if (end) {
      // A projecting, vertically ribbed sign face with two flared rake boards.
      m.quad(a(-3.06,3.24,.61),a(3.06,3.24,.61),a(2.14,6.03,.42),a(-2.14,6.03,.42),CREAM,normal);
      m.quad(a(-2.14,6.03,.42),a(2.14,6.03,.42),a(2.14,5.71,0),a(-2.14,5.71,0),METAL,UP);
      rect(-3.06,3.06,3.16,3.24,.61,METAL);
      for (const k of [-1,1]) {
        m.quad(a(k*3.06,3.16,.62),a(k*3.24,3.16,.62),a(k*2.17,6.24,.44),a(k*1.99,6.24,.44),RIM,normal);
        m.quad(a(k*2.17,6.24,.44),a(k*2.17,5.7,0),a(k*3.24,3.16,.58),a(k*3.24,3.16,.62),RED,
          k*flip === 1 ? RIGHT : opposite(RIGHT));
      }
      if (!far) for (let i = -12; i <= 12; i++) {
        const x = i*.17;
        m.quad(a(x,3.25,.625),a(x+.03,3.25,.625),a(x+.03,6,.445),a(x,6,.445),METAL,normal);
      }
    }

    rect(-w,w,-.18,.17,.04,METAL);
    const window = (l,r,door = false) => {
      const b = door ? .04 : 1.33;
      rect(l,r,b,2.84,.065,door ? DARK : METAL);
      m.pane(a((l+r)/2,b,.11));
      rect(l+.09,r-.09,b+.12,2.74,.11,GLASS);
      if (!far) rect(l+.09,r-.09,2.08,2.74,.14,SKY);
      m.glow = -1;
      if (far) return;
      if (door) {
        rect(l+.12,r-.12,1.03,1.12,.16,METAL);
        rect(l+.12,r-.12,.12,.36,.16,METAL);
      } else {
        rect(l-.05,r+.05,b-.09,b,.15,CREAM);
        const mid = (l+r)/2;
        rect(mid-.033,mid+.033,b,2.8,.17,METAL);
      }
    };
    if (end && flip === -1) {
      window(-6.65,-4.35);
      window(.93,2.12,true);
      window(2.26,6.75);
      // Takeout shelf, aluminium service grille and menu posters.
      rect(2.18,6.86,1.12,1.22,.54,DARK);
      m.quad(a(2.18,1.22,0),a(6.86,1.22,0),a(6.86,1.22,.54),a(2.18,1.22,.54),METAL,UP);
      if (!far) {
        rect(2.38,3.32,1.24,1.84,.51,METAL);
        for (let i=0;i<5;i++) rect(2.47,3.23,1.31+i*.09,1.35+i*.09,.55,DARK);
        rect(-3.83,-.67,1,2.85,.09,CREAM);
        for (let i=0;i<3;i++) {
          const x=-3.7+i;
          rect(x,x+.9,1.12,2.73,.13,[RED,SKY,WOOD][i]);
          for (let j=0;j<5;j++) rect(x+.1,x+.75,1.28+j*.21,1.32+j*.21,.18,CREAM);
        }
      }
    } else {
      for (const k of [-1,1]) {
        window(k*4.15-3,k*4.15-.13);
        window(k*4.15+.13,k*4.15+3);
      }
      window(-.73,.73,true);
    }
    if (!far) {
      for (const x of [-.94,.94]) {
        rect(x-.09,x+.09,2.31,2.74,.17,DARK);
        m.glow = .16;
        rect(x-.065,x+.065,2.36,2.66,.21,CREAM);
        m.glow = -1;
      }
      // Staggered block joints in the low wall under the windows.
      for (const x of [-7.4,1.15]) for (let i=0;i<4;i++) {
        const y = .31+i*.23;
        rect(x,x+6.25,y,y+.016,.024,METAL);
        for (let j=0;j<10;j++) {
          const s = x + j*.6 + (i%2 ? .17 : .47);
          rect(s,s+.016,y,y+.23,.024,METAL);
        }
      }
    }
  }
  // The front apron is a driving lane. Put the seating on the east patio.
  if (!far) for (const offset of [-5,-9]) picnicTable(m,(x,y,d)=>p(x-4.85,y,d-1.6+offset));
}

function picnicTable(m,p) {
  const plank = (d,w,h) => {
    const l = -6.03, r = -3.87, f = d+w/2, b = d-w/2;
    m.quad(p(l,h,f),p(r,h,f),p(r,h,b),p(l,h,b),WOOD,UP);
    for (const z of [f,b]) m.quad(p(l,h,z),p(r,h,z),p(r,h-.09,z),p(l,h-.09,z),WOOD,z===f?FRONT:opposite(FRONT));
    for (const x of [l,r]) m.quad(p(x,h,f),p(x,h,b),p(x,h-.09,b),p(x,h-.09,f),WOOD,x===r?RIGHT:opposite(RIGHT));
  };
  plank(1.6,.78,.81);
  for (const k of [-1,1]) {
    plank(1.6+k*.68,.33,.47);
    for (const x of [-5.73,-4.17]) for (const face of [RIGHT,opposite(RIGHT)]) {
      const d = 1.6+k*.63, t = 1.6+k*.19;
      m.quad(p(x,-.16,d-.07),p(x,-.16,d+.07),p(x,.77,t+.07),p(x,.77,t-.07),DARK,face);
      m.quad(p(x,.38,1.6),p(x,.38,d),p(x,.29,d),p(x,.29,1.6),DARK,face);
    }
  }
}
