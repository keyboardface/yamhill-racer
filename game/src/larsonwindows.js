// Larson Hall's valley-facing curtain wall and the smaller punched openings
// below the terrace. All panes of a window share its night-light threshold.
const ALUMINIUM = [.78, .79, .74], SILL = [.66, .64, .57], STEEL = [.15, .20, .21];
const GLASS = [[.16, .25, .26], [.18, .28, .32], [.21, .29, .30]];
const SKY = [[.31, .41, .47], [.37, .46, .50], [.27, .37, .40]];

function wall(m, at, normal, far) {
  const rect = (a, b, lo, hi, d, color) =>
    m.quad(at(a, lo, d), at(b, lo, d), at(b, hi, d), at(a, hi, d), color, normal);
  return (a, b, lo, hi, lights, door = false) => {
    const index = Math.abs(Math.round(a * 11 + lo * 7)) % GLASS.length;
    const bar = hi - .62;
    m.pane(at((a + b) / 2, lo, .052));
    rect(a, b, lo, far ? hi : bar, .052, GLASS[index]);
    if (!far) {
      rect(a, b, bar, hi, .052, SKY[index]);
      const horizon = lo + .46 * (bar - lo);
      m.quad(at(a,horizon,.061), at(b,horizon+.14,.061), at(b,bar,.061), at(a,bar,.061),
        SKY[(index + 1) % SKY.length], normal);
    }
    m.glow = -1;
    if (far) return;
    rect(a, b, bar - .035, bar + .035, .085, ALUMINIUM);
    rect(a, b, hi - .06, hi, .085, ALUMINIUM);
    rect(a, b, lo, lo + (door ? .22 : .08), .085, ALUMINIUM);
    for (let i = 0; i <= lights; i++) {
      const x = a + (b - a) * i / lights;
      rect(x - .035, x + .035, lo, hi, .106, ALUMINIUM);
    }
    if (door) {
      const mid = (a + b) / 2;
      rect(mid - .075, mid + .075, lo, bar, .128, ALUMINIUM);
      for (const s of [-1, 1]) {
        const x = mid + s * .12;
        rect(x - .034, x + .034, lo + .92, lo + 1.23, .15, STEEL);
      }
    } else if (lo < 3) {
      rect(a - .09, b + .09, lo - .12, lo, .137, SILL);
    }
  };
}

export function larsonWindows(m, point, far) {
  for (const side of [-1, 1]) {
    const opening = wall(m, (u, h, d) => point(u, side * (8.2 + d), h), [-.964 * side, 0, .266 * side], far);
    // Uphill entrance, two small windows, then the broad bands facing the valley.
    opening(-12.5, -9.4, 3.85, 6.65, 4, true);
    opening(-8.5, -6.1, 4.36, 6.51, 3);
    opening(-3.2, -2.22, 5.16, 6.22, 1);
    opening(.4, 4.2, 3.85, 6.65, 3);
    opening(4.65, 9.98, 3.85, 6.65, 4, true);
    opening(10.2, 15.55, 3.85, 6.65, 4);
    opening(-3.24, -.76, 0, 2.9, 2, true);
    for (const centre of [1.35, 5.28, 9.12, 14.46]) {
      const half = centre > 13 ? 1 : 1.33;
      opening(centre - half, centre + half, .55, 2.9, 3);
    }
    opening(11.11, 12.89, 0, 2.9, 2, true);
    opening(10.65, 12.65, -2.6, -.42, 2);
    opening(13.48, 15.48, -2.6, -.42, 2);
  }
  const end = wall(m, (v, h, d) => point(15.9 + d, v, h), [.266, 0, .964], far);
  for (const centre of [-5.2, 0, 5.2]) {
    end(centre - 2.42, centre + 2.42, 3.85, 6.65, 4);
    end(centre - 1.55, centre + 1.55, .55, 2.9, 3);
    end(centre - 1.55, centre + 1.55, -2.6, -.42, 3);
  }
}
