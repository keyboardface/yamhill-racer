// Main Street shopfronts. Local x runs along the storefront, d toward the street.
const FRONT = [.08, 0, 1], RIGHT = [1, 0, -.08], UP = [0, 1, 0];
const CREAM = [.91,.85,.70], WHITE = [.93,.94,.90], IRON = [.19,.20,.21], SILVER = [.68,.69,.66];
const RED = [.79,.13,.12], GOLD = [.98,.72,.16], WOOD = [.46,.27,.15];

// A sunset over a logging road, painted on the alley wall.
function timber(m, p) {
  const at = (x,y,z) => p(7 + .45*z, y, -x);
  const panel = (a,b,y,h,z,c) => m.quad(at(a,y,z), at(b,y,z), at(b,h,z), at(a,h,z), c, RIGHT);
  const hill = (x,w,y,h,z,c) => m.tri(at(x-w,y,z), at(x+w,y,z), at(x,h,z), c, RIGHT);
  panel(.35,13.6,.63,4.84,.04,WOOD);
  panel(.53,13.42,.8,4.67,.06,[.96,.76,.53]);
  panel(.53,13.42,.8,1.86,.08,[.61,.43,.22]);
  const sun = t => at(8 + .84*Math.cos(t), 3.37 + .84*Math.sin(t), .09);
  for (let i=0;i<16;i++) m.tri(at(8,3.37,.09), sun(i*Math.PI/8), sun((i+1)*Math.PI/8), WHITE, RIGHT);
  hill(4,3.4,1.85,4.12,.11,[.45,.52,.54]);
  hill(9.7,3.7,1.85,3.46,.13,[.32,.45,.48]);
  hill(4,.86,3.55,4.12,.15,WHITE);
  for (const x of [1.4,2.55,3.65,5.3,9.8,11.24,12.5]) {
    const y = 1.1 + .15*(x%3), h = 1.2 + (x%2);
    panel(x-.08,x+.08,y,y+.93,.17,WOOD);
    hill(x,.78,y+.55,y+h,.19,[.11,.30,.25]);
    hill(x,.62,y+.92,y+h+.46,.21,[.15,.37,.29]);
  }
  // Loaded red timber truck.
  panel(4.5,9.7,1.37,1.64,.23,IRON);
  panel(4.32,6.04,1.55,2.32,.25,RED);
  panel(4.23,4.94,1.55,2.4,.27,[.66,.15,.09]);
  panel(5.05,5.9,1.96,2.28,.27,[.64,.80,.85]);
  for (let i=0;i<3;i++) panel(6.23,9.55,1.64+i*.26,1.87+i*.26,.25,WOOD);
  for (const x of [5,7.81,8.83]) {
    const tyre = t => at(x+.36*Math.cos(t),1.36+.36*Math.sin(t),.29);
    for (let i=0;i<8;i++) m.tri(at(x,1.36,.29),tyre(i*Math.PI/4),tyre((i+1)*Math.PI/4),IRON,RIGHT);
    panel(x-.12,x+.12,1.24,1.48,.31,SILVER);
  }
}

export function shopFront(m, p, far, kind) {
  m.glow = -1;
  const tj = kind === 'tj', trim = tj ? WHITE : CREAM;
  const rect = (a,b,y,h,d,c) => m.quad(p(a,y,d),p(b,y,d),p(b,h,d),p(a,h,d),c,FRONT);
  const box = (a,b,y,h,d,e,c) => {
    rect(a,b,y,h,e,c);
    m.quad(p(a,h,d),p(b,h,d),p(b,h,e),p(a,h,e),c,UP);
    for (const x of [a,b]) m.quad(p(x,y,d),p(x,y,e),p(x,h,e),p(x,h,d),c,x===a?[-1,0,0]:RIGHT);
    if (y > 0) m.quad(p(a,y,d),p(b,y,d),p(b,y,e),p(a,y,e),c,[0,-1,0]);
    if (d>0) m.quad(p(a,y,d),p(b,y,d),p(b,h,d),p(a,h,d),c,[0,0,-1]);
  };
  if (tj) rect(-7,7,3.8,5.94,.05,[.98,.85,.51]);
  else rect(-7,7,-.2,2.76,.04,[.40,.40,.38]);
  rect(-7,7,5.82,6,.13,trim);
  rect(-3,3,5.86,6,.17,trim);
  box(-2.3,2.3,3.98,5.62,0,.55,tj ? WOOD : IRON);

  function window(a,b,count,door=false) {
    const y = door ? 0 : .45;
    m.pane(p((a+b)/2,y,.09));
    rect(a,b,y,2.77,.09,[.12,.21,.23]);
    m.glow = -1;
    if (far) return;
    rect(a,b,2.26,2.77,.115,[.26,.35,.37]);
    const c = tj || door ? SILVER : IRON;
    for (let i=0;i<=count;i++) {
      const x = a + i*(b-a)/count;
      rect(x-.045,x+.045,y,2.77,.14,c);
    }
    rect(a,b,2.24,2.31,.165,c);
    rect(a,b,y,y + (door ? .18 : .064),.165,c);
    if (door) {
      rect(a,b,.88,.95,.18,SILVER);
      rect(a+.24,a+.31,.78,1.33,.2,WHITE);
      rect(a+.28,b-.28,1.49,1.83,.19,WHITE);
      rect(a+.31,b-.31,1.70,1.8,.21,RED);
    }
  }
  if (tj) {
    window(-5.78,3.25,6); window(3.27,5.13,2,true);
  } else {
    window(-6.57,-2.75,4); window(-2.3,-.6,2); window(-.59,.69,1,true); window(.7,2.3,2);
    rect(2.75,6.57,2.28,2.72,.09,[.20,.30,.31]);
  }
  const lip = tj ? 1.94 : .49, high = tj ? 3.91 : 3.54, low = 2.86;
  const roof = (a,b,color) => m.quad(p(a,high,.06),p(b,high,.06),p(b,low,lip),p(a,low,lip),color,UP);
  const ribs = far ? 1 : tj ? 52 : 1;
  for (let i=0;i<ribs;i++) roof(-7+i*14/ribs,-7+(i+1)*14/ribs,
    tj ? (i%2 ? [.51,.34,.24] : [.57,.39,.28]) : [.32,.33,.34]);
  rect(-7,7,2.72,low,lip,tj ? WHITE : IRON);
  if (far) return;
  for (const x of [-7,7]) m.tri(p(x,high,.06),p(x,low,.06),p(x,low,lip),tj?WOOD:IRON,[x,0,0]);
  m.quad(p(-7,low,0),p(7,low,0),p(7,low,lip),p(-7,low,lip),IRON,[0,-1,0]);

  if (!tj) {
    for (const x of [-6.8,-2.52,2.52,6.8]) box(x-.2,x+.2,-.18,5.8,0,.24,CREAM);
    for (const x of [-4.66,4.66]) {
      for (const y of [4.11,5.29]) rect(x-1.49,x+1.49,y,y+.075,.09,CREAM);
      for (const s of [-1.49,1.42]) rect(x+s,x+s+.07,4.11,5.29,.09,CREAM);
    }
    box(-2.6,2.6,2.57,2.73,0,1.95,IRON);
    for (const x of [-2,-.67,.67,2]) m.quad(p(x,3.89,.08),p(x+.045,3.89,.08),p(x+.045,2.73,1.89),p(x,2.73,1.89),IRON,UP);
    // Gift display, shelves and a pair of pale pharmacy crosses.
    for (const y of [.65,1.15,1.65]) {
      rect(-5.43,-3.9,y,y+.055,.12,CREAM);
      for (let i=0;i<6;i++) {
        const x = -5.35+i*.23;
        rect(x,x+.16,y+.055,y+.28+.06*(i%3),.13,[RED,GOLD,WHITE][i%3]);
      }
    }
    for (const x of [1.2,1.89]) {
      rect(x-.22,x+.22,1.37,1.51,.20,CREAM);
      rect(x-.07,x+.07,1.22,1.66,.22,CREAM);
    }
    return;
  }

  for (let i=0;i<40;i++) rect(-7+i*.35,-6.973+i*.35,3.93,5.82,.084,[.88,.73,.41]);
  for (let i=0;i<6;i++) {
    const a=-5.72+i*1.5;
    rect(a,a+1.36,.53,1.25,.17,WHITE);
    rect(a+.12,a+1.24,1,1.16,.19,i%2 ? RED : IRON);
    rect(a+.31,a+1.05,.73,.86,.19,[.15,.32,.57]);
  }
  // Metal picnic sets, newspaper boxes and the red-lidded bin.
  for (const x of [-4.45,-1.42]) {
    box(x-1,x+1,.73,.81,.87,1.56,SILVER);
    for (const z of [.59,1.84]) {
      box(x-1,x+1,.42,.49,z-.16,z+.16,SILVER);
      for (const side of [-.76,.76]) box(x+side-.04,x+side+.04,-.18,.42,z-.05,z+.05,IRON);
    }
    for (const side of [-.71,.71]) box(x+side-.05,x+side+.05,-.18,.73,1.13,1.27,IRON);
  }
  for (const [x,c] of [[.83,GOLD],[1.47,RED],[2.11,IRON]]) {
    box(x,x+.57,-.1,1.21,.23,.85,c);
    rect(x+.06,x+.51,.44,1.04,.88,WHITE);
    rect(x+.1,x+.47,.82,.97,.90,IRON);
  }
  box(5.84,6.49,-.14,.86,.29,.98,IRON);
  box(5.8,6.53,.86,1.12,.25,1.02,RED);
  timber(m,p);
}
