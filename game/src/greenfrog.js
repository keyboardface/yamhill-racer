// Sheridan, Main Street. The stepped brick fan and the green standing-seam
// awning anchor the facade. The projecting sign is attached separately.
const FRONT = [.08, 0, 1], UP = [0, 1, 0];
const BRICK = [.65, .39, .27], BUFF = [.81, .59, .42], JOINT = [.41, .24, .17];
const GREEN = [.06, .36, .26], ROOF = [.12, .52, .43], SHADE = [.08, .19, .15];
const TRIM = [.92, .90, .82], CREAM = [.91, .80, .60], GLASS = [.17, .23, .26];

export function greenFrog(m, p, far) {
  const panel = (l, r, b, t, d, col) => m.quad(p(l,b,d), p(r,b,d), p(r,t,d), p(l,t,d), col, FRONT);
  const pane = (l, r, b, t, d, col) => {
    m.pane(p((l + r) / 2, b, d));
    panel(l, r, b, t, d, col);
    m.glow = -1;
  };
  const side = (x, b, t, d0, d1, k, col) => m.quad(p(x,b,d0), p(x,b,d1), p(x,t,d1), p(x,t,d0), col, [k,0,-.08*k]);

  // Two-sided parapet rising in steps above the roof. Each course starts
  // exactly where the previous one ended, leaving the central fan unbroken.
  let y = 8.7;
  for (const [w, t] of [[3.65,9.03],[3.2,9.43],[1.9,9.82],[1.5,10.2],[1.1,10.56],[.56,10.72],[.36,10.88],[.17,11.02]]) {
    const l = 1 - w, r = 1 + w;
    panel(l, r, y, t, .06, BRICK);
    m.quad(p(l,y,-.22), p(r,y,-.22), p(r,t,-.22), p(l,t,-.22), BRICK, [-.08,0,-1]);
    if (!far) {
      side(l, y, t, -.22, .06, -1, BRICK);
      side(r, y, t, -.22, .06, 1, BRICK);
      m.quad(p(l,t,-.22), p(r,t,-.22), p(r,t,.06), p(l,t,.06), BUFF, UP);
    }
    y = t;
  }
  if (!far) {
    for (const k of [-1,1]) {
      for (const [w, b, t] of [[2,6.85,8.02],[2,7.43,8.79],[1.85,8,9.38],[1.46,8.66,9.98],[1,9.34,10.37]]) {
        const x = 1 + k * w;
        m.quad(p(1,b,.11), p(x,t,.11), p(x,t+.08,.11), p(1,b+.08,.11), JOINT, FRONT);
        m.quad(p(1,b+.08,.11), p(x,t+.08,.11), p(x,t+.17,.11), p(1,b+.17,.11), BUFF, FRONT);
      }
    }
    for (const [l, r] of [[-12,-1.05],[3.05,12]]) {
      panel(l, r, 8.57, 8.7, .065, TRIM);
      for (const h of [6.88,7.51,8.13]) {
        panel(l, r, h, h+.055, .045, JOINT);
        panel(l, r, h+.055, h+.15, .045, BUFF);
      }
    }
    for (const x of [-11.1,-1.6,3.6,11.2]) {
      const h = Math.abs(x) > 10 ? 8.78 : 9.43;
      panel(x-.48, x+.48, 4, h, .12, BRICK);
      for (let i = -2; i <= 2; i++) {
        const s = x + i * .22;
        panel(s-.045, s+.045, 4, h+.08, .16, BUFF);
      }
    }
  }

  // Five pairs of upper sashes, each with white louvred shutters.
  for (const x of [-8.56,-4.44,1,5.88,9.05]) {
    panel(x-1.08, x+1.08, 4.63, 6.81, .085, TRIM);
    for (const k of [-1,1]) {
      const a = x + k * .53;
      pane(a-.45, a+.45, 4.73, 6.69, .13, [.34,.41,.46]);
      if (far) continue;
      panel(a-.45, a+.45, 5.65, 5.72, .17, TRIM);
      const s = x + k * 1.32;
      panel(s-.18, s+.18, 4.79, 6.54, .1, TRIM);
      for (let i = 0; i < 6; i++) panel(s-.14, s+.14, 4.91+i*.27, 4.95+i*.27, .135, [.70,.69,.63]);
    }
    if (!far) panel(x-1.12, x+1.12, 6.81, 6.89, .12, JOINT);
  }

  // Folded metal awning, dark soffit and end caps.
  const slope = (l, r, lift, col) => m.quad(p(l,4.18+lift,.01), p(r,4.18+lift,.01),
    p(r,2.87+lift,1.69), p(l,2.87+lift,1.69), col, UP);
  slope(-12, 12, 0, ROOF);
  panel(-12, 12, 2.76, 2.87, 1.69, GREEN);
  if (!far) {
    for (let i = -23; i <= 23; i++) slope(i*.5-.018, i*.5+.018, .035, GREEN);
    m.quad(p(-12,2.76,0), p(12,2.76,0), p(12,2.76,1.69), p(-12,2.76,1.69), SHADE, [0,-1,0]);
    for (const k of [-1,1]) {
      const x = 12*k;
      m.quad(p(x,2.76,0), p(x,2.76,1.69), p(x,2.87,1.69), p(x,4.18,0), GREEN, [k,0,-.08*k]);
    }
  }

  // Street level display windows, curtains, cream panels and recessed doors.
  for (const [l,r] of [[-11.45,-7.75],[-6.19,-2.7],[4.52,6.94],[8.38,10.54]]) {
    panel(l, r, .56, 2.76, .07, GREEN);
    pane(l+.11, r-.11, .71, 2.47, .13, GLASS);
    if (far) continue;
    panel(l+.11, r-.11, 2.31, 2.47, .16, TRIM);
    for (const [a,k] of [[l+.11,1],[r-.11,-1]]) {
      m.quad(p(a,.71,.17), p(a+k*.23,.71,.17), p(a+k*.47,2.36,.17), p(a,2.36,.17), TRIM, FRONT);
    }
  }
  // The little OPEN tube in the left display. Only the strokes light at dusk.
  if (!far) {
    panel(-4.65, -3.44, 1.79, 2.24, .18, [.07,.10,.16]);
    const red = [.99,.16,.13];
    m.glow = .19;
    for (const [i, glyph] of [...'OPEN'].entries()) {
      const x = -4.58 + i*.28;
      panel(x, x+.035, 1.86, 2.17, .22, red);
      if (glyph !== 'N') panel(x, x+.21, 2.135, 2.17, .22, red);
      if (glyph === 'O' || glyph === 'N') panel(x+.175, x+.21, 1.86, 2.17, .22, red);
      if (glyph === 'O' || glyph === 'E') panel(x, x+.21, 1.86, 1.895, .22, red);
      if (glyph === 'P' || glyph === 'E') panel(x, x+.21, 2, 2.035, .22, red);
      if (glyph === 'P') panel(x+.175, x+.21, 2, 2.17, .22, red);
      if (glyph === 'N') m.quad(p(x,2.17,.22), p(x+.035,2.17,.22), p(x+.21,1.86,.22), p(x+.175,1.86,.22), red, FRONT);
    }
    m.glow = -1;
  }
  for (const [l,r] of [[-7.75,-6.19],[-2.04,.89],[6.94,8.38]]) {
    panel(l, r, -.2, 2.76, .06, GREEN);
    panel(l+.08, r-.08, -.1, 2.49, .1, CREAM);
  }
  for (const [l,r] of [[.89,3.85],[10.79,11.86]]) {
    panel(l, r, -.15, 2.76, .05, SHADE);
    const x = (l+r)/2;
    panel(x-.49, x+.49, 0, 2.26, .09, GREEN);
    pane(x-.39, x+.39, .34, 2.13, .14, GLASS);
    if (!far) {
      panel(x+.29, x+.34, .91, 1.23, .18, CREAM);
      for (const k of [-1,1]) side(k < 0 ? l : r, 0, 2.76, .05, .45, -k, JOINT);
    }
  }
}
