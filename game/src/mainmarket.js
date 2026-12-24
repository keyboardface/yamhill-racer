// American Market, Sheridan. The service station photo shows only part of
// the store, so the glazing, fixtures and colours are a plausible treatment.
// Local coordinates in metres, front wall at d=0 facing Main Street.
const BLUE = [.02,.25,.68], RED = [.91,.08,.13], WHITE = [.96,.95,.90];
const METAL = [.64,.67,.68], DARK = [.17,.20,.23], IRON = [.32,.34,.37];
const BRICK = [.63,.42,.32], CLAY = [.76,.53,.39], GLASS = [.21,.30,.37];
const SOUTH = [0,0,1], UP = [0,1,0];

export function mainMarket(m,p,far) {
  const panel = (l,r,b,t,d,col) => m.quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),col,SOUTH);
  const side = (x,b,t,d0,d1,col,k) => m.quad(p(x,b,d0),p(x,b,d1),p(x,t,d1),p(x,t,d0),col,[k,0,0]);
  const lid = (l,r,h,d0,d1,col) => m.quad(p(l,h,d0),p(r,h,d0),p(r,h,d1),p(l,h,d1),col,UP);
  const cabinet = (l,r,b,t,d,col,edge) => {
    panel(l,r,b,t,d,col);
    side(l,b,t,0,d,edge,-1);
    side(r,b,t,0,d,edge,1);
    lid(l,r,t,0,d,col);
  };

  // Parapet coping and continuous fascia, wrapping both street corners.
  panel(-12,12,4.55,4.75,.05,DARK);
  panel(-12,12,3.08,4.55,.04,WHITE);
  for (const [b,t,c] of [[3.72,4.15,BLUE],[3.47,3.59,RED],[0,.52,BRICK]]) {
    panel(-12,12,b,t,.08,c);
    for (const k of [-1,1]) side(12.04*k,b,t,-10,0,c,k);
  }
  cabinet(-4.42,4.42,3.19,4.37,.25,BLUE,DARK);
  panel(-4.31,4.31,3.26,4.30,.28,WHITE);

  // Glazed storefront with a central pair of doors and a shaded transom.
  panel(-7.75,7.75,.45,2.94,.07,DARK);
  panel(-1.24,1.24,-.17,2.94,.10,IRON);
  for (const k of [-1,1]) {
    cabinet(k*7.96-.19,k*7.96+.19,-.18,3.03,.27,BRICK,CLAY);
    for (let i=0;i<4;i++) {
      const x = k*(2.06+1.6*i);
      m.pane(p(x,1.1,.11));
      panel(x-.75,x+.75,.59,2.83,.11,GLASS);
      if (!far) {
        panel(x-.75,x+.75,1.68,2.36,.14,[.34,.46,.54]);
        panel(x-.75,x+.75,2.43,2.83,.14,[.46,.58,.64]);
      }
      m.glow = -1;
      if (far) continue;
      panel(x-.78,x+.78,2.36,2.43,.18,METAL);
      // Two rows of merchandise silhouettes behind the glass.
      for (const y of [.69,1.01]) {
        panel(x-.67,x+.67,y,y+.055,.15,DARK);
        for (let j=0;j<5;j++) {
          const a = x-.64+j*.26;
          panel(a,a+.2,y+.055,y+.2+(j%2)*.05,.15,[IRON,BRICK,METAL][(j+i)%3]);
        }
      }
    }
    const c = k*.58;
    panel(c-.56,c+.56,.02,2.81,.14,METAL);
    m.pane(p(c,1,.17));
    panel(c-.49,c+.49,.23,2.32,.17,GLASS);
    panel(c-.49,c+.49,2.42,2.73,.17,[.36,.49,.55]);
    m.glow = -1;
    if (!far) {
      panel(c-.49,c+.49,.91,1.02,.20,IRON);
      panel(k*.18-.032,k*.18+.032,.92,1.46,.24,WHITE);
      for (let j=0;j<7;j++) {
        const d=-8.8+j*1.3;
        side(k*12.04,1.77,2.85,d,d+1.08,DARK,k);
        m.pane(p(k*12.09,2,d+.5));
        side(k*12.09,1.88,2.76,d+.1,d+.98,GLASS,k);
        m.glow=-1;
      }
    }
  }
  cabinet(-8.4,8.4,2.96,3.13,1.02,DARK,IRON);
  m.quad(p(-8.4,2.96,0),p(8.4,2.96,0),p(8.4,2.96,1.02),p(-8.4,2.96,1.02),METAL,[0,-1,0]);
  if (far) return;

  // Ice chest on the west end, cold-drink machine on the east.
  cabinet(-10.78,-8.32,-.1,1.53,.98,WHITE,METAL);
  panel(-10.75,-8.35,1.44,1.50,1.01,BLUE);
  for (const x of [-10.13,-8.97]) {
    panel(x-.56,x+.56,.07,.92,1.01,IRON);
    panel(x-.51,x+.51,.12,.87,1.04,METAL);
    panel(x-.11,x+.11,.70,.76,1.05,DARK);
  }
  cabinet(8.74,10.04,-.08,2.04,.85,BLUE,DARK);
  panel(8.82,9.96,.21,1.97,.89,RED);
  panel(8.93,9.85,.31,.56,.93,DARK);
  panel(9.55,9.86,.86,1.70,.93,IRON);
  for (let i=0;i<5;i++) panel(9.59,9.82,.95+i*.14,1.02+i*.14,.97,WHITE);
  for (const k of [-1,1]) {
    const x = 11.23*k;
    cabinet(x-.15,x+.15,2.38,2.92,.24,DARK,IRON);
    m.glow=.14;
    panel(x-.11,x+.11,2.42,2.77,.28,WHITE);
    m.glow=-1;
  }
  // Rear service door and louvres. Flat roof paint keeps the landing surface.
  const rear = (x,w,b,t,d,c) => m.quad(p(x,b,d),p(x+w,b,d),p(x+w,t,d),p(x,t,d),c,[0,0,-1]);
  rear(-8,1.6,-.12,2.5,-10.06,IRON);
  rear(-7.92,1.44,-.12,2.42,-10.1,METAL);
  for (const x of [1,5,9]) {
    rear(x,1.9,1.8,2.75,-10.06,DARK);
    for (let i=0;i<5;i++) rear(x,1.9,1.94+i*.16,2+i*.16,-10.10,METAL);
  }
  for (const x of [-6.5,4.1]) {
    lid(x,x+2.2,4.572,-7.1,-5.2,METAL);
    lid(x+.12,x+2.08,4.588,-6.98,-5.32,IRON);
    for (let j=0;j<7;j++) lid(x+.2,x+2,4.598,-6.9+j*.22,-6.8+j*.22,METAL);
  }
}
