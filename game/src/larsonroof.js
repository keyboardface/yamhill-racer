// Larson Hall's folded metal roof. The underlying hip in campusmodel.js
// supplies all four roof planes, including the underside for views from below.
const PITCH = Math.tan(18 * Math.PI / 180);
const EAVE = 7.2 - .7 * PITCH;
const UP = [0, 1, 0], DOWN = [0, -1, 0];
const FASCIA = [.19, .185, .17], SOFFIT = [.32, .285, .245];
const SEAM = [.23, .25, .27], EDGE = [.47, .47, .45];

export function larsonRoof(m, point, far) {
  // s is distance along an eave, d the horizontal run up its roof plane.
  // The two long planes end on the ridge, the two short ones at a point.
  const centre = point(0, 0, 0);
  for (const side of [-1, 1]) for (const long of [false, true]) {
    const span = long ? 16.6 : 8.9;
    const at = (s, d, lift = 0) => {
      const t = side * ((long ? 8.9 : 16.6) - d);
      return point(long ? s : t, long ? t : s, EAVE + d * PITCH + lift);
    };
    const mid = at(0, 0), out = [mid[0] - centre[0], 0, mid[2] - centre[2]];
    const a = at(-span, 0, -.17), b = at(span, 0, -.17);
    m.quad(a, b, at(span, 0), at(-span, 0), FASCIA, out);
    if (far) continue;
    m.quad(a, b, at(span - .7, .7, -.17 - .7 * PITCH),
      at(.7 - span, .7, -.17 - .7 * PITCH), SOFFIT, DOWN);

    // Narrow folded seams stop just shy of the caps. Their crest is 23 mm
    // above the original surface, so the drawn roof still tracks tyre contact.
    const panels = Math.round(2 * span / .56);
    for (let i = 1; i < panels; i++) {
      const s = span * (2 * i / panels - 1), end = Math.min(8.9, span - Math.abs(s)) - .125;
      const foot = at(s, 0, .023), head = at(s, end, .023);
      m.quad(at(s - .045, 0, .006), foot, head, at(s - .045, end, .006), SEAM, UP);
      m.quad(foot, at(s + .026, 0, .006), at(s + .026, end, .006), head, EDGE, UP);
    }
    for (const sign of [-1, 1]) {
      const s = span * sign, top = (span - 8.9) * sign;
      m.quad(at(s, 0, .023), at(s - .11 * sign, 0, .009),
        at(top, 8.79, .009), at(top, 8.9, .023), SEAM, UP);
    }
    if (long) m.quad(at(-7.7, 8.9, .023), at(7.7, 8.9, .023),
      at(7.7, 8.79, .009), at(-7.7, 8.79, .009), SEAM, UP);
  }
}
