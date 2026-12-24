// Main tower, in metres from the centre of its front face. The old stone
// shaft stands 0.50 m proud and the six far-model openings reach 0.59 m.
// Keep the entrance sign clear below the new cast-stone facing.
const STONE = [.87, .81, .69], REVEAL = [.68, .57, .45], BRICK = [.86, .58, .38];
const CAP = [.22, .22, .20], SHADOW = [.15, .12, .11];

export function towerDetail(m, pts, floor, top) {
  const [, b, c, d] = pts;
  const width = Math.hypot(c[0] - d[0], c[1] - d[1]), half = width / 2;
  const depth = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const ux = (c[0] - d[0]) / width, uz = (c[1] - d[1]) / width, h = top - floor;
  const point = (x, y, z) => [d[0] + (x + half) * ux - z * uz, floor + y, d[1] + (x + half) * uz + z * ux];
  const front = [-uz, 0, ux];
  const face = (x0, x1, y0, y1, z, color) => m.quad(point(x0, y0, z), point(x1, y0, z),
    point(x1, y1, z), point(x0, y1, z), color, front);
  const side = (sign, x, z0, z1, y0, y1, color) => m.quad(point(x, y0, z0), point(x, y0, z1),
    point(x, y1, z1), point(x, y1, z0), color, [sign * ux, 0, sign * uz]);

  // Deep jambs with a narrow dark return where the masonry meets the stone.
  face(-1.8, 1.8, 4.45, h, .66, STONE);
  for (const k of [-1, 1]) {
    face(k * 1.8, k * half, -.3, h, 1.28, BRICK);
    side(k, k * half, 0, 1.28, -.3, h, BRICK);
    side(-k, k * 1.8, .02, 1.28, -.3, h, REVEAL);
    face(k * 1.66, k * 1.8, 4.45, h, .69, REVEAL);
    face(k * 1.8, k * 1.91, 0, h, 1.31, [.63, .39, .25]);
    side(k, k * (half + .04), -depth, 1.28, h - .17, h, CAP);
    side(k, k * (half + .04), -depth, 0, h + 1.6, h + 1.9, CAP);
  }
  face(-half, half, h - .17, h, 1.32, CAP);
  face(-half, half, h + 1.6, h + 1.9, .04, CAP);
  m.quad(point(-half, h, 0), point(half, h, 0), point(half, h, 1.32),
    point(-half, h, 1.32), CAP, [0, 1, 0]);
  m.quad(point(-half, h - .17, 0), point(half, h - .17, 0), point(half, h - .17, 1.28),
    point(-half, h - .17, 1.28), REVEAL, [0, -1, 0]);

  // Stacked stairwell glazing with pale mullions and shaded lintels.
  for (const y of [4.9, 8.5, 13.1]) {
    face(-1.25, 1.25, y - .08, y + 2.51, .70, SHADOW);
    m.pane(point(0, y, .74));
    face(-1.15, 1.15, y, y + 1.68, .74, [.24, .30, .33]);
    face(-1.15, 1.15, y + 1.76, y + 2.25, .74, [.39, .46, .48]);
    m.glow = -1;
    for (const x of [-.58, .58]) face(x - .04, x + .04, y, y + 2.25, .78, STONE);
    face(-1.15, 1.15, y + 1.68, y + 1.76, .78, STONE);
    face(-1.28, 1.28, y - .15, y, .79, STONE);
  }

  // Three by four square vents on each side, and a smaller matching grid in stone.
  for (let row = 0; row < 4; row++) for (let col = -1; col <= 1; col++) {
    const y = h - 5.2 + row * .75, z = -depth / 2 + col * .92;
    for (const k of [-1, 1]) side(k, k * (half + .05), z - .18, z + .18, y, y + .34, SHADOW);
    face(col * .53 - .12, col * .53 + .12, y, y + .25, .72, SHADOW);
  }
}
