// FCI Sheridan, visual overrides for existing town footprints. Identify just
// the surveyed buildings by their mean vertex positions, never a whole block
// of town. Keep roofs, heights, floors and the collision plans unmodified.
import { buildCampusGeometry, edges } from './campusmodel.js';

const RED = [.77,.31,.25], CAP = [.52,.18,.16], WHITE = [.91,.91,.86];
const CONCRETE = [.76,.73,.66], DARK = [.28,.32,.34], BLUE = [.31,.46,.54];
const SITES = [
  [4843,2970,'wings'], [4755,2909,'wings'], [4837,3064,'wings'], [4756,3081,'wings'],
  [4080,2715,'camp'], [4177,2743,'camp'], [4090,2811,'hall'], [4050,2996,'gray'],
  [4388,2900,'hall'], [4375,2990,'camp'], [4466,3060,'hall'], [4688,2993,'camp'],
  [4497,2873,'camp'], [4587,2874,'camp'], [4671,2920,'camp'],
];

// Inset pale triangles in the two ends of each angular red roof. Paint at
// roof level rather than adding height above the driveable surface.
function roofInsets(m, pts, top) {
  for (const indices of [[0,2,12],[6,8,10]]) {
    const corners = indices.map(i => pts[i]);
    const x = (corners[0][0]+corners[1][0]+corners[2][0])/3;
    const z = (corners[0][1]+corners[1][1]+corners[2][1])/3;
    const inset = (k, y, color) => m.tri(...corners.map(([a,b]) => [x+(a-x)*k,top+y,z+(b-z)*k]), color, [0,1,0]);
    inset(.52, .018, CAP);
    inset(.46, .036, WHITE);
  }
}

function facade(m, part, pts, floor, top, ground, kind, far) {
  if (kind === 'wings' && pts.length === 13) roofInsets(m, pts, top);
  if (far) return;
  const hall = kind === 'hall', gray = kind === 'gray';
  const rows = Math.max(1, Math.floor(part.h/2.65)), step = part.h/rows;
  for (const e of edges(pts)) {
    const at = (s,y,d) => [e.p[0]+s*e.ux+d*e.ox,y,e.p[1]+s*e.uz+d*e.oz];
    const face = [e.ox,0,e.oz];
    const panel = (l,r,b,t,d,color) => m.quad(at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),color,face);
    const L = e.L;
    panel(0,L,top-.36,top-.1,.05,hall || gray ? DARK : CAP);
    panel(0,L,top-.1,top,.05,WHITE);
    if (L < 3) continue;
    panel(0,L,floor-.4,floor+.42,.05,[.49,.49,.46]);
    const count = Math.floor(L/(hall ? 6.3 : 3.65));
    const middle = Math.floor(count/2);
    for (let i = 0; i < count; i++) {
      const s = (i+.5)*L/count, p = at(s,0,.3), soil = ground(p[0],p[2]);
      if (i && !(i%3)) {
        const joint = i*L/count;
        panel(joint-.09,joint+.09,floor+.42,top-.36,.06,CONCRETE);
      }
      for (let j = 0; j < rows; j++) {
        const base = floor+j*step;
        if (j === 0 && i === middle && count > 2 && soil < floor+.24) {
          panel(s-.8,s+.8,soil-.1,base+2.23,.08,DARK);
          panel(s-.64,s+.64,soil,base+2.08,.12,[.37,.46,.48]);
          panel(s-.40,s+.40,base+1.12,base+1.86,.16,BLUE);
          panel(s-.97,s+.97,base+2.23,base+2.38,.11,gray ? DARK : CAP);
          continue;
        }
        const y = base+step*.43, h = Math.min(step*.38,1.22), w = hall ? 1.08 : .47;
        if (soil+.23 > y) continue;
        panel(s-w-.09,s+w+.09,y-.1,y+h+.1,.06,DARK);
        m.pane(at(s,y,.1));
        panel(s-w,s+w,y,y+h,.1,BLUE);
        m.glow = -1;
        panel(s-.04,s+.04,y,y+h,.14,DARK);
        panel(s-w-.14,s+w+.14,y-.17,y-.09,.13,WHITE);
      }
    }
  }
}

export function prisonMeshes(plan, floor, ground) {
  const part = plan.parts[0], pts = part.pts;
  if (pts[0][0]<3950 || pts[0][0]>4900 || pts[0][1]<2650 || pts[0][1]>3150 || plan.parts.length !== 1) return null;
  let x = 0, z = 0;
  for (const p of pts) { x += p[0]; z += p[1]; }
  x /= pts.length; z /= pts.length;
  const site = SITES.find(([a,b]) => Math.abs(x-a)<1 && Math.abs(z-b)<1);
  if (!site) return null;
  const kind = site[2], color = kind === 'hall' ? WHITE : kind === 'gray' ? [.55,.58,.61] : RED;
  const shell = { ...part, wall: [.87,.84,.76], roof: {...part.roof, color, trim:color},
    win: null, doors: [], porch: null };
  const mesh = far => buildCampusGeometry({ floor, parts:[shell], dress: (...args) => facade(...args,kind,far) }, ground, far);
  return {near:mesh(false), far:mesh(true)};
}
