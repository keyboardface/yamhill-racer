// Architectural details baked into the existing coloured mesh. All dimensions in metres.
const STONE = [.92, .85, .70], IRON = [.15, .21, .24], BRASS = [.94, .69, .29];
const GLASS = [[.44, .62, .74], [.36, .53, .65], [.49, .65, .72]];
const CLAY = [[.77, .48, .32], [.91, .66, .45], [.81, .52, .34]];

// Double-hung sash. Both panes share one night threshold. The lighter upper
// pane catches the sky, with a dark reveal under the lintel and a warm sill.
const SKY = [[.45, .52, .54], [.56, .60, .58], [.39, .46, .48], [.62, .64, .59]];
const REVEAL = [.37, .22, .16], SASH = [.72, .69, .60];
export function glazing(m, at, face, s, bottom, top, width, off, glass) {
  const a = s - width / 2, b = s + width / 2;
  const key = Math.round(Math.abs(s * 7 + bottom * 3));
  const bar = bottom + (top - bottom) * .48;
  const rect = (l, r, lo, hi, d, color) => {
    m.quad(at(l, lo, d), at(r, lo, d), at(r, hi, d), at(l, hi, d), color, face);
  };
  rect(a, b, bottom, bar, off, glass);
  rect(a, b, bar, top, off, SKY[key % SKY.length]);
  m.glow = -1;
  rect(a, b, bar - .035, bar + .035, off + .026, SASH);
  if (width > 2) rect(s - .064, s + .064, bottom, top, off + .047, IRON);
  // Keep the narrow border inside each opening, including the setback bays.
  if (face[2] < -.6) return;
  rect(a, a + .085, bottom, top, off + .042, REVEAL);
  rect(b - .085, b, bottom, top, off + .042, REVEAL);
  rect(a, b, top - .11, top, off + .057, [.24, .16, .13]);
  rect(a - .07, b + .07, bottom - .09, bottom, off + .10, [.62, .39, .29]);
  m.quad(at(a - .07, bottom, off), at(b + .07, bottom, off),
    at(b + .07, bottom, off + .10), at(a - .07, bottom, off + .10), STONE, [0, 1, 0]);
}

function panels(m, e, floor) {
  const at = (s, y, d) => [e.p[0] + e.ux * s + e.ox * d, floor + y, e.p[1] + e.uz * s + e.oz * d];
  return (a, b, y, h, d, col) => m.quad(at(a, y, d), at(b, y, d), at(b, y + h, d), at(a, y + h, d), col, [e.ox, 0, e.oz]);
}

// On either side of the tower the three upper storeys share tall, deeply
// inset window bays. Match the ordinary grid in windowsOn, skipping the
// two openings hidden by the tower. Build real returns for oblique views.
function centreBays(m, e, floor, part, put) {
  const { every, margin, w } = part.win;
  const n = Math.floor((e.L - 2 * margin) / every) + 1;
  const lo = 3.93, hi = part.h - 1.15, d = .44;
  const at = (s, y, depth) => [e.p[0] + e.ux * s + e.ox * depth, floor + y, e.p[1] + e.uz * s + e.oz * depth];
  const side = (s, dir) => {
    const outer = s === 0 || s === e.L, low = outer ? lo - .13 : lo, high = outer ? part.h : hi;
    m.quad(at(s, low, 0), at(s, high, 0), at(s, high, d), at(s, low, d),
      part.wall, [dir * e.ux, 0, dir * e.uz]);
  };
  const pier = (a, b) => {
    if (b <= a) return;
    put(a, b, lo, hi - lo, d, part.wall);
    side(a, -1); side(b, 1);
  };
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const offset = (i - (n - 1) / 2) * every;
    if (Math.abs(offset) < 3.7) continue;
    const s = e.L / 2 + offset, a = s - w / 2 - .22, b = s + w / 2 + .22;
    pier(prev, a);
    put(a, b, lo, hi - lo, .019, [.68, .43, .30]);
    put(a, b, hi - .19, .19, .037, REVEAL);
    prev = b;
  }
  pier(prev, e.L);
  put(0, e.L, hi, part.h - hi - .36, d, part.wall);
  put(0, e.L, lo - .13, .13, d + .025, [.45, .35, .28]);
  for (const [y, normal] of [[hi, -1], [lo, 1], [lo - .13, -1], [part.h, 1]]) {
    m.quad(at(0, y, 0), at(e.L, y, 0), at(e.L, y, d), at(0, y, d), part.wall, [0, normal, 0]);
  }
  return d;
}

export function mainDetail(m, e, floor, part) {
  const put = panels(m, e, floor), L = e.L;
  let d = part.win?.bays && e.oz > .8 ? .21 : .035;
  if (part.name === 'centre' && e.oz > .8) {
    d = centreBays(m, e, floor, part, put);
    // Double doors just in front of the projecting tower, below the name sign.
    for (const side of [-1, 1]) {
      const c = L / 2 + side * .625;
      put(c - .45, c + .45, 1.24, 1.74, 1.06, GLASS[1]);
      put(c - .46, c + .46, 2.48, .075, 1.09, IRON);
      const handle = c - side * .39;
      put(handle - .035, handle + .035, 1.28, .56, 1.12, BRASS);
      const jamb = L / 2 + side * 1.56;
      put(jamb - .09, jamb + .09, .1, 3.14, 1.055, BRASS);
    }
  }
  if (part.name === 'east wing' || part.name === 'penthouse') return;
  // Soldier course and recessed shadow under the coping. Keep below roof height.
  put(0, L, part.h - .36, .25, d, CLAY[0]);
  put(0, L, part.h - .11, .11, d, [.55, .34, .25]);
}

export function gymDetail(m, e, floor) {
  const put = panels(m, e, floor), L = e.L;
  const green = [.09, .30, .24];
  put(0, L, 0, 1.15, .05, [.59, .38, .28]);
  put(0, L, 1.15, .15, .05, STONE);
  put(0, L, 6.30, .4, .05, green);
  put(0, L, 6.7, .12, .05, BRASS);
  put(0, L, 9.9, .6, .05, green);
  // Repeat the rhythm of the clerestory windows along the drive.
  const n = Math.floor((L - 6) / 6) + 1;
  for (let i = 1; i < n; i++) {
    const x = L / 2 + (i - n / 2) * 6;
    put(x - .32, x + .32, 0, 9.9, .10, STONE);
    put(x + .32, x + .52, 0, 9.9, .10, [.64, .55, .43]);
  }
}

// The little L-shaped building beside the running track is a generated town
// footprint. Keep its walls and its door clear, dress the existing windows.
export function trackHouse(walls, front) {
  const green = [.11, .36, .30];
  for (const w of walls) {
    const f = w.floor;
    w.rect(0, w.L, w.top - .22, w.top, .045, green);
    w.rect(0, w.L, w.top - .28, w.top - .22, .045, BRASS);
    for (const s of [0, w.L - .15]) w.rect(s, s + .15, f + .3, w.top - .28, .045, green);
    if (w === front) continue;
    for (let i = 0; i < 3; i++) w.rect(0, w.L, f + .3 + i * .15, f + .435 + i * .15, .035, CLAY[i]);
  }
}

export function trackWindow(w, s, y, width, height) {
  if (y < w.soil(s) + .3) return;
  const a = s - width / 2, b = s + width / 2;
  w.m.pane(w.at(s, y, .07));
  w.rect(a, b, y + height * .53, y + height, .085, GLASS[2]);
  w.m.glow = -1;
  w.rect(s - .03, s + .03, y, y + height, .11, STONE);
  w.ledge(a - .1, b + .1, y - .34, y - .12, .29, [.54, .28, .16]);
  w.ledge(a - .07, b + .07, y - .12, y, .25, [.22, .49, .18]);
  for (let i = 0; i < 7; i++) {
    const x = a + (i + .5) * width / 7, h = y - .09 + .08 * (i % 2);
    w.rect(x - .06, x + .06, h, h + .12, .265, i % 2 ? BRASS : [.94, .29, .27]);
  }
}
