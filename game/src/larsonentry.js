// Uphill entrance to Larson Hall. Local u points downhill, v right as seen
// from the plaza. All trim is baked into the building's existing mesh.
const FRAME = [.91, .91, .86], METAL = [.67, .71, .71], DARK = [.13, .16, .18];
const GLASS = [.18, .26, .26], SKY = [.33, .43, .47], GOLD = [.94, .71, .31];
const NORTH = [-.266, 0, -.964], WEST = [-.964, 0, .266];

export function larsonEntry(m, point, far) {
  const panel = (l, r, b, t, u, color) => m.quad(point(u, l, b), point(u, r, b),
    point(u, r, t), point(u, l, t), color, NORTH);
  const glass = (l, r, b, t, color) => {
    m.pane(point(-15.98, (l + r) / 2, b));
    panel(l, r, b, t, -15.98, color);
    if (!far && b < 6) {
      const mid = b + (t - b) * .47;
      m.quad(point(-15.99, l, mid), point(-15.99, r, mid + .09), point(-15.99, r, t),
        point(-15.99, l, t), [.38,.48,.5], NORTH);
    }
    m.glow = -1;
  };
  const block = (front, back, l, r, b, t, color) => {
    panel(l, r, b, t, front, color);
    m.quad(point(back, r, b), point(back, l, b), point(back, l, t), point(back, r, t), color, [.266, 0, .964]);
    for (const v of [l, r]) m.quad(point(front, v, b), point(back, v, b), point(back, v, t),
      point(front, v, t), color, v === r ? WEST : [.964, 0, -.266]);
    for (const h of [b, t]) m.quad(point(front, l, h), point(front, r, h), point(back, r, h),
      point(back, l, h), color, [0, h === t ? 1 : -1, 0]);
  };

  // Slim metal eave, shaded soffit and the single pale post beside the walk.
  block(-18.4, -16.45, -7.2, 1.5, 6.84, 6.98, DARK);
  block(-18.11, -17.89, .69, .91, 3.35, 6.84, METAL);
  panel(-4.59, -1.41, 3.8, 6.83, -15.94, FRAME);
  for (const v of [-3.9, -2.94]) glass(v, v + .84, 4.08, 5.94, GLASS);
  for (const v of [-4.54, -2.0]) glass(v, v + .54, 3.87, 6.02, SKY);
  glass(-4.54, -1.46, 6.09, 6.77, GLASS);
  for (const [l, r, b, t] of [[-7, -6.1, 5.25, 6.17], [-1.25, -.65, 4.93, 6.33]]) {
    panel(l - .05, r + .05, b - .05, t + .05, -15.94, FRAME);
    glass(l, r, b, t, SKY);
  }
  // The lawn slopes across the upper door. Return the brick base into
  // the two sides of a shallow stepped landing.
  for (const [l, r] of [[-8.2, -4.59], [-1.41, 8.2]]) {
    block(-15.96, -15.9, l, r, 3.1, 4.32, [.72, .52, .40]);
    block(-16.01, -15.9, l, r, 4.32, 4.4, METAL);
  }
  block(-16.87, -15.9, -4.65, -1.35, 3.25, 3.8, [.58,.34,.25]);
  block(-17.23, -16.87, -4.65, -1.35, 3.25, 3.63, [.66,.41,.32]);
  if (far) return;

  for (const v of [-3.97, -2.03]) panel(v - .03, v + .03, 6.07, 6.8, -16.02, FRAME);
  panel(-1.25, -.65, 5.79, 5.85, -16.02, FRAME);
  for (const v of [-3.07, -2.93]) block(-16.08, -15.95, v - .05, v + .05, 4.76, 5.02, DARK);
  block(-16.05, -15.95, -3.95, -2.05, 3.82, 3.88, METAL);
  block(-18.1, -16.45, -7.12, 1.42, 6.80, 6.84, [.69, .65, .55]);
  // Raised brass numerals to the left of the sidelights.
  panel(-5.44, -5.40, 5.14, 5.37, -15.97, GOLD);
  panel(-5.48, -5.44, 5.30, 5.34, -15.97, GOLD);
  panel(-5.24, -5.20, 5.14, 5.37, -15.97, GOLD);
  for (const y of [5.14, 5.24, 5.34]) panel(-5.34, -5.24, y, y + .03, -15.97, GOLD);
}
