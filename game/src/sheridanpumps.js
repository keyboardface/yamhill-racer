// The Valley Market forecourt. Pump faces point across the lanes, while
// the forecourt canopy faces the highway. All heights relative to its floor.
const SIDE = [-.971, 0, .238], FRONT = [-.238, 0, -.971], UP = [0, 1, 0];
const flip = n => n.map(v => -v);
const BACK = flip(FRONT), LEFT = flip(SIDE), DOWN = flip(UP);
const BLUE = [.025, .26, .71], CYAN = [.04, .63, .81], RED = [.89, .09, .14];
const WHITE = [.96, .96, .94], CONCRETE = [.72, .71, .66], STEEL = [.65, .68, .69];
const RUBBER = [.08, .09, .11], GRAPHITE = [.22, .25, .29], GOLD = [1, .75, .06];

export function pumps(m, p, far, ground) {
  const floor = p(0, 0, 0)[1];
  function grade(x, d) {
    const [wx, , wz] = p(x, 0, d);
    return ground(wx, wz) - floor;
  }
  function deck(x, y, d, w, length, color, normal = UP) {
    const a = x - w/2, b = x + w/2, l = d - length/2, r = d + length/2;
    m.quad(p(a,y,l), p(b,y,l), p(b,y,r), p(a,y,r), color, normal);
  }
  function shell(x, d, w, length, lo, hi, color) {
    const a = x - w/2, b = x + w/2, l = d - length/2, r = d + length/2;
    for (const z of [l,r]) m.quad(p(a,lo,z), p(b,lo,z), p(b,hi,z), p(a,hi,z), color, z === l ? BACK : FRONT);
    for (const u of [a,b]) m.quad(p(u,lo,l), p(u,lo,r), p(u,hi,r), p(u,hi,l), color, u === a ? LEFT : SIDE);
  }
  function block(x, d, w, length, lo, hi, color) {
    shell(x, d, w, length, lo, hi, color);
    deck(x, hi, d, w, length, color);
  }

  m.glow = -1;
  shell(0, 0, 23, 10.4, 5, 5.25, BLUE);
  block(0, 0, 23, 10.4, 5.25, 6, WHITE);
  deck(0, 5, 0, 23, 10.4, [.84, .84, .80], DOWN);
  if (!far) {
    for (const d of [-4.8, 4.8]) {
      shell(0, d, 22.8, .21, 4.78, 5, WHITE);
      deck(0, 4.78, d, 22.8, .21, STEEL, DOWN);
    }
    for (const x of [-10, -6, -2, 2, 6, 10]) for (const d of [-2.4, 2.4]) {
      deck(x, 4.97, d, .86, .86, STEEL, DOWN);
      m.glow = .12;
      deck(x, 4.94, d, .72, .72, WHITE, DOWN);
      m.glow = -1;
    }
  }

  for (const x of [-8, 0, 8]) {
    // Run the skirt down past the lowest corner. Keep the pump plinth level.
    const samples = [grade(x,0)];
    for (const dx of [-.8,.8]) for (const d of [-3.7,3.7]) samples.push(grade(x + dx, d));
    const y = Math.max(...samples) + .13;
    block(x, 0, 1.6, 7.4, Math.min(...samples) - .24, y, CONCRETE);
    shell(x, 0, .53, .53, y, 5, WHITE);
    if (!far) {
      block(x, 0, .66, .66, y, y + .42, STEEL);
      for (const sign of [-1, 1]) {
        block(x, sign * 3.39, .17, .17, y, y + .84, GOLD);
        shell(x, sign * 3.39, .18, .18, y + .64, y + .72, GRAPHITE);
        block(x, sign * .77, .68, .53, y, y + 1, GRAPHITE);
        block(x, sign * .77, .72, .56, y + 1, y + 1.09, STEEL);
      }
    }
    for (const d of [-2.15, 2.15]) {
      if (far) {
        block(x, d, .75, 1.38, y, y + 2.47, WHITE);
        shell(x, d, .78, 1.4, y + .65, y + 1.55, GRAPHITE);
        continue;
      }
      block(x, d, .76, 1.37, y, y + .68, WHITE);
      block(x, d, .78, 1.37, y + .68, y + 1.56, GRAPHITE);
      for (const s of [-1,1]) shell(x, d + s*.63, .73, .13, y + 1.56, y + 2.19, STEEL);
      deck(x, y + 2.19, d, .96, 1.65, BLUE, DOWN);
      shell(x, d, .96, 1.65, y + 2.19, y + 2.34, BLUE);
      block(x, d, .96, 1.65, y + 2.34, y + 2.79, WHITE);
      for (const side of [-1, 1]) pumpFace(m, (u,h,r) => p(x + side*r, y + h, d - side*u), side === 1 ? SIDE : LEFT);
    }
  }
}

function pumpFace(m, at, normal) {
  const rect = (a,b,y,h,r,c) => m.quad(at(a,y,r), at(b,y,r), at(b,h,r), at(a,h,r), c, normal);
  rect(-.39, .39, .77, 1.49, .41, RUBBER);
  m.glow = .16;
  rect(-.27, .27, 1.26, 1.42, .43, [.72,.91,.91]);
  rect(-.14, .14, 1.02, 1.19, .43, CYAN);
  m.glow = -1;
  for (const u of [-.21, 0, .21]) rect(u-.077, u+.077, .81, .92, .43, GOLD);
  for (const [h,r] of [[.27,.405], [2.39,.505]]) {
    for (const s of [-1,1]) for (const dy of [0,.14]) {
      const color = dy ? (s === 1 ? CYAN : BLUE) : (s === 1 ? RED : [.71,.09,.19]);
      m.quad(at(0,h+dy,r), at(s*.2,h+dy+.06,r), at(s*.2,h+dy+.17,r), at(0,h+dy+.11,r), color, normal);
    }
  }
  // One hose on each side. Extrude a thin ribbon along the hanging loop
  // and show its back face where the loop crosses the edge of the cabinet.
  rect(.46, .62, .85, 1.15, .45, RED);
  const loop = [[.54,2.2],[.72,1.27],[.84,.39],[.81,.21],[.7,.12],[.55,.17],[.49,.32],[.54,.91]];
  for (let i=1;i<loop.length;i++) {
    const [u,v] = loop[i], [a,b] = loop[i-1], l = Math.hypot(u-a,v-b);
    const dx = .026*(b-v)/l, dy = .026*(u-a)/l;
    const corners = [at(a+dx,b+dy,.47),at(u+dx,v+dy,.47),at(u-dx,v-dy,.47),at(a-dx,b-dy,.47)];
    m.quad(...corners, RUBBER, normal);
    if (u > .68 || a > .68) m.quad(...corners, RUBBER, flip(normal));
  }
}
