// Valley Market. Local +d faces the pumps, +x runs to the right as viewed
// from the forecourt. The building and its large sign are supplied separately.
const FRONT = [-.238, 0, -.971], EAST = [.971, 0, -.238], UP = [0, 1, 0];
const DARK = [.105,.115,.125], STEEL = [.29,.31,.33], SILVER = [.72,.74,.72];
const WHITE = [.99,.94,.82], BLUE = [.025,.46,.68], AMBER = [.99,.62,.19];
const GLASS = [.16,.26,.3], SKY = [.32,.44,.49], BRICK = [.38,.31,.26];

export function market(m, p, far) {
  function panel(a,b,y,h,d,c) {
    m.quad(p(a,y,d),p(b,y,d),p(b,h,d),p(a,h,d),c,FRONT);
  }
  function side(x,a,b,y,h,c,normal = EAST) {
    m.quad(p(x,y,a),p(x,y,b),p(x,h,b),p(x,h,a),c,normal);
  }
  function box(a,b,y,h,back,d,c) {
    panel(a,b,y,h,d,c);
    side(a,back,d,y,h,c);
    side(b,back,d,y,h,c,[-.971,0,.238]);
    m.quad(p(a,y,back),p(b,y,back),p(b,h,back),p(a,h,back),c,[.238,0,.971]);
    for (const k of [y,h]) m.quad(p(a,k,back),p(b,k,back),p(b,k,d),p(a,k,d),c,k === h ? UP : [0,-1,0]);
  }

  // Black metal coping, brick piers and charcoal sign panel.
  box(-9.52,9.52,5.56,5.69,-15.63,.47,DARK);
  box(-3.18,3.18,3.26,5.57,0,.37,STEEL);
  for (const x of [-3.66,3.66]) {
    box(x-.48,x+.48,-.15,5.55,-.02,.38,BRICK);
    if (!far) for (let i=0; i<34; i++) {
      const y = .04 + i*.16;
      panel(x-.48,x+.48,y,y+.017,.393,[.24,.21,.19]);
      const seam = x + (i%2 ? -.16 : .16);
      panel(seam,seam+.019,y+.017,y+.16,.393,[.24,.21,.19]);
    }
  }
  if (!far) for (let x=-9.15; x<9.2; x+=.46) {
    if (Math.abs(x) > 3.17 && Math.abs(x)<4.16) continue;
    panel(x,x+.018,3.45,5.55,Math.abs(x)<3.17 ? .387 : .02,DARK);
  }

  // Ribbon glazing, double sliding doors and transoms.
  function windows(a,b,n,doors) {
    const bottom = doors ? -.04 : .49;
    panel(a,b,bottom,3.32,.04,DARK);
    const width = (b-a)/n;
    for (let i=0; i<n; i++) {
      const l = a+i*width+.045, r = a+(i+1)*width-.045;
      panel(l,r,bottom+.1,2.47,.07,GLASS);
      panel(l,r,2.6,3.24,.07,SKY);
      if (far) continue;
      m.glow = .18;
      panel(l+.21,r-.2,3.04,3.12,.09,WHITE);
      m.glow = -1;
      m.quad(p(l,1.71,.085),p(r,1.95,.085),p(r,2.36,.085),p(l,2.12,.085),SKY,FRONT);
      panel(l,r,1.01,1.10,.15,DARK);
      if (doors && (i===2 || i===3)) {
        panel(l,r,.03,.18,.14,STEEL);
        const x = i===2 ? r-.12 : l+.12;
        box(x-.025,x+.025,.86,1.48,.076,.23,SILVER);
        panel(l+.19,r-.19,1.56,1.77,.14,BLUE);
        panel(l+.24,r-.24,1.67,1.71,.16,WHITE);
      } else {
        // Stock behind the glass and a shelf label strip.
        const base = doors ? .58 : 1.16;
        panel(l,r,base-.055,base,.11,SILVER);
        for (let j=0;j<6;j++) {
          const x = l + (r-l)*j/6;
          panel(x+.03,x+(r-l)/6-.018,base,base+.21+.045*((i+j)%3),.12,
            [BLUE,AMBER,[.78,.26,.2],WHITE][(i+j)%4]);
        }
      }
    }
  }
  windows(-8.12,-4.17,3,false);
  windows(-3.15,3.15,6,true);
  windows(4.17,8.12,3,false);
  m.quad(p(-3.16,3.7,.35),p(3.16,3.7,.35),p(3.16,3.31,1.18),p(-3.16,3.31,1.18),DARK,UP);
  box(-3.16,3.16,3.2,3.31,.025,1.18,DARK);

  // Coffee pickup window and service counter on the east wall.
  side(-9.5,-6.65,-3.55,1,2.94,DARK);
  for (const d of [-6.55,-5.1]) side(-9.53,d,d+1.37,1.1,2.82,GLASS);
  box(-9.91,-9.45,1,1.11,-6.75,-3.45,SILVER);
  box(-10.2,-9.45,2.94,3.12,-6.9,-3.3,DARK);
  if (far) return;
  side(-9.56,-5.92,-4.28,2.09,2.75,BLUE);
  // Takeaway cup and lid.
  m.quad(p(-9.58,2.16,-5.24),p(-9.58,2.16,-4.96),p(-9.58,2.57,-4.91),p(-9.58,2.57,-5.29),WHITE,EAST);
  side(-9.58,-5.33,-4.87,2.59,2.65,WHITE);
  side(-9.59,-5.25,-4.95,2.29,2.46,AMBER);
  for (const x of [-8.76,-3.66,3.66,8.76]) {
    const d = Math.abs(x)<4 ? .38 : 0;
    box(x-.13,x+.13,2.66,2.79,d-.01,d+.21,DARK);
    m.glow = .15;
    box(x-.1,x+.1,2.57,2.66,d+.04,d+.19,WHITE);
    m.glow = -1;
  }
}
