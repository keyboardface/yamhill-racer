// Main Street, Sheridan. Distances south of the road centre are positive.
// All details are visual only, in the same batch as the storefronts.
const south = x => 1290.45 - .08 * (x - 3599);
const IRON = [.13, .17, .16], SILVER = [.47, .51, .51], GLASS = [.98, .95, .84];
const UP = [0, 1, 0], DOWN = [0, -1, 0];

export function sheridanStreet(m, ground, far) {
  const height = (x, d) => ground(x, south(x) + d);
  const p = (x, d, y) => [x, y, south(x) + d];
  function block(x, d, y, w, depth, h, color, rise = 0) {
    const at = (i, j, k) => p(x + w * i, d + depth * j, y + h * k + rise * i);
    const ring = k => [at(-.5, -.5, k), at(.5, -.5, k), at(.5, .5, k), at(-.5, .5, k)];
    const bottom = ring(0), top = ring(1);
    m.quad(...top, color, UP);
    m.quad(...bottom, color, DOWN);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      m.quad(bottom[i], bottom[j], top[j], top[i], color, [[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][i]);
    }
  }

  // Leave the existing sidewalk meshes and side roads clear. The outer
  // concrete slabs are flush with the terrain, including the river slope.
  function walk(start, end, inner, outer) {
    const at = (x, d) => p(x, d, height(x, d) + .043);
    const n = Math.ceil((end - start) / 1.6);
    for (let i = 0; i < n; i++) {
      const a = start + i * (end - start) / n, b = start + (i + 1) * (end - start) / n;
      m.quad(at(a, inner), at(b, inner), at(b, outer), at(a, outer),
        i % 3 ? [.73, .72, .69] : [.71, .70, .67], UP);
    }
  }
  for (const [a, b] of [[3507,3527], [3542,3556], [3571,3589], [3608,3653], [3668,3688]]) walk(a,b,-10.35,-11.45);
  walk(3510,3586,9.93,12);
  walk(3527,3546,8.58,9.93);
  walk(3556,3575,8.58,9.93);
  walk(3612,3688,10.05,11.9);

  // Two black steel rail runs with a break around the riverside tree.
  function rail(a, b) {
    const d = 11.72, n = Math.ceil((b - a) / 2.45), step = (b - a) / n;
    for (let i = 0; i <= n; i++) {
      const x = a + i * step, y = height(x, d);
      block(x, d, y - .14, .09, .09, 1.41, IRON);
      if (i === n) break;
      const rise = height(x + step, d) - y;
      block(x + step / 2, d, y + rise / 2 + 1.16, step, .108, .08, IRON, rise);
      if (far) continue;
      block(x + step / 2, d, y + rise / 2 + .22, step, .06, .055, IRON, rise);
      for (let j = 1; j < 9; j++) {
        const u = x + step * j / 9, h = y + rise * j / 9;
        for (const side of [-1, 1]) m.quad(p(u-.021,d,h+.26), p(u+.021,d,h+.26),
          p(u+.021,d,h+1.17), p(u-.021,d,h+1.17), IRON, [0,0,side]);
      }
    }
  }
  rail(3510,3533);
  rail(3537,3586);

  // The tall globe lamps have a flared shoe and a suspended flower basket.
  function lamp(x, d) {
    const y = height(x, d);
    function ring(dx, dz, h, radius, top, r, color) {
      const at = (i, k, size) => p(x + dx + size * Math.cos(i), d + dz + size * Math.sin(i), y + k);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, b = (i + 1) * Math.PI / 3;
        m.quad(at(a,h,radius), at(b,h,radius), at(b,top,r), at(a,top,r), color, [Math.cos(a),0,Math.sin(a)]);
      }
    }
    ring(0,0,-.1,.19,.65,.125,IRON);
    ring(0,0,.65,.095,4.3,.062,IRON);
    ring(0,0,4.28,.09,4.53,.225,IRON);
    m.glow = .15;
    ring(0,0,4.53,.19,4.85,.295,GLASS);
    ring(0,0,4.85,.295,5.13,.07,GLASS);
    m.glow = -1;
    block(x,d,y+5.12,.15,.15,.11,IRON);
    block(x+.44,d,y+3.94,.94,.065,.075,IRON);
    block(x+.82,d,y+3.27,.045,.045,.68,IRON);
    ring(.82,0,2.87,.16,3.15,.42,[.46,.25,.17]);
    ring(.82,0,3.13,.49,3.37,.04,[.17,.42,.2]);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 2 * i / 7;
      block(x+.82+.37*Math.cos(a),d+.37*Math.sin(a),y+3.04+.1*Math.sin(3*a),.21,.22,.19,
        i % 3 ? [.94,.22,.43] : [1,.72,.32]);
    }
  }
  if (!far) {
    for (const x of [3513,3530,3550,3568,3583,3618,3650,3677]) lamp(x,10.6);
    for (const x of [3578,3613,3652,3668]) lamp(x,-10.4);
  }

  // The corner mast carries a pair of signal heads over Bridge Street and
  // another facing eastbound traffic. Only the crossarms extend over asphalt.
  const x = 3587, d = -10.7, y = height(x,d);
  block(x,d,y-.16,.32,.32,7.35,SILVER);
  block(x+7.45,d,y+6.52,14.9,.19,.19,SILVER);
  block(x,d+6.93,y+6.48,.19,13.86,.19,SILVER);
  function signal(u,v,eastbound) {
    const facing = eastbound ? [-1,0,0] : [0,0,1];
    const at = (a,h,t) => eastbound ? p(u-t,v+a,y+h) : p(u+a,v+t,y+h);
    block(u-(eastbound ? .24 : 0),v+(eastbound ? 0 : .24),y+5.72,
      eastbound ? .31 : .62,eastbound ? .62 : .31,1.68,IRON);
    if (far) return;
    for (let j = 0; j < 3; j++) {
      const h = 7.05 - .5 * j, active = j === (eastbound ? 2 : 0);
      const color = !active ? [.07,.08,.08] : eastbound ? [.09,.97,.54] : [1,.12,.12];
      const lens = a => at(.185*Math.cos(a),h+.185*Math.sin(a),.412);
      for (let i=0; i<8; i++) m.tri(at(0,h,.412),lens(i*Math.PI/4),lens((i+1)*Math.PI/4),color,
        facing);
      m.quad(at(-.21,h+.205,.39), at(.21,h+.205,.39), at(.21,h+.205,.59), at(-.21,h+.205,.59),IRON,DOWN);
    }
  }
  signal(3596.6,d,false);
  signal(3601.4,d,false);
  signal(x,2.8,true);
}
