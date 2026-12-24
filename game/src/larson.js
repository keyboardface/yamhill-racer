// School tour, hs_14_LarsonHall photos 03 (valley) and 04 (entrance).
// u grows downhill, v across the hall. Heights use the building's middle floor.
import { larsonEntry } from './larsonentry.js';
import { larsonWindows } from './larsonwindows.js';
import { larsonRoof } from './larsonroof.js';

const steel = [.23, .28, .29], zinc = [.78, .81, .8], trim = [.33, .39, .43];
export const terrace = [.58, .34, .25];

export function larsonDetail(m, part, floor, ground, far, box) {
  const { c, a, L, W } = part.rect, t = a * Math.PI / 180, x = Math.cos(t), z = Math.sin(t);
  const point = (u, v, h) => [c[0] + u*x - v*z, floor + h, c[1] + u*z + v*x];
  const block = (u, v, length, width, y0, y1, color) => {
    const [px, , pz] = point(u, v, 0);
    box(m, { c: [px, pz], L: length, W: width, a, y0, y1, color }, floor);
  };
  const land = (u, v) => {
    const [px, , pz] = point(u, v, 0);
    return ground(px, pz) - floor;
  };
  larsonEntry(m, point, far);
  larsonWindows(m, point, far);
  larsonRoof(m, point, far);
  if (far) return;

  // Thin lap joints above the buff masonry, with a deeper shadow under the eaves.
  for (const side of [-1, 1]) {
    const face = (h, height, color) => {
      const v = side * (W / 2 + .009), u = side * (L / 2 + .009);
      m.quad(point(-L/2,v,h), point(L/2,v,h), point(L/2,v,h+height), point(-L/2,v,h+height), color, [-side*z,0,side*x]);
      m.quad(point(u,-W/2,h), point(u,W/2,h), point(u,W/2,h+height), point(u,-W/2,h+height), color, [side*x,0,side*z]);
    };
    for (let h = 3.58; h < 6.94; h += .24) face(h, .019, [.48,.53,.57]);
    face(6.97, .22, trim);
    face(3.4, .12, zinc);
  }

  // Follow the outer edge of the existing sloping porch canopy. Leave
  // the uphill end open where it meets the lawn and entry walk.
  function rail(u, v, du, dv, h) {
    const n = Math.ceil(Math.hypot(du,dv) / 2);
    for (let i = 0; i <= n; i++) {
      block(u + du*i/n, v + dv*i/n, .065, .065, h, h+1, steel);
    }
    for (const y of [.26,.49,.72,.97]) block(u+du/2, v+dv/2, Math.abs(du)+.04, Math.abs(dv)+.04,
      h+y, h+y+(y > .9 ? .065 : .022), y > .9 ? steel : zinc);
  }
  for (const side of [-1, 1]) {
    block(2, side*10.14, 31.8, .12, 2.7, 2.97, part.wall);
    rail(-13.9, side*10.13, 31.8, 0, 2.96);
    // Lower doors lead onto the narrow service gallery above the walkout.
    block(6.1, side*9.04, 18.8, 1.68, -.16, .01, trim);
    rail(.2, side*9.82, 15.3, 0, .01);
    rail(15.5, side*8.2, 0, side*1.62, .01);
    for (const u of [1,6,11,15.3]) block(u, side*9.75, .13, .13, land(u,side*9.75)-.1, -.15, steel);
  }
  block(17.84, 0, .12, 20.2, 2.7, 2.97, part.wall);
  rail(17.89, -10.13, 0, 20.26, 2.96);

  // A short paver walk follows the cross slope and stops before the gravel drive.
  const tile = (u,v) => point(u,v,land(u,v)+.045);
  for (let i=0; i<6; i++) for (let j=0; j<16; j++) {
    const u = -19.5 + i*.6, v = -7.2 + j*.6;
    m.quad(tile(u,v), tile(u+.6,v), tile(u+.6,v+.6), tile(u,v+.6), (i+j)%2 ? terrace : [.61,.37,.28], [0,1,0]);
  }
  for (const v of [-6.8, 1.9]) {
    const u = -19, y = land(u,v);
    block(u,v,.31,.31,y,y+.2,zinc);
    block(u,v,.09,.09,y+.2,y+3.45,zinc);
    m.glow = .15;
    block(u,v,.25,.25,y+3.45,y+3.86,[.94,.9,.74]);
    m.glow = -1;
    block(u,v,.46,.46,y+3.86,y+3.94,steel);
  }
}
