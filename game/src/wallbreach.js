// Ground-level wall openings. The roof, the terrain and the original footprint stay intact.
import { inPoly, partPts } from './campus.js';
import { planBuilding, roadContext } from './townbuild.js';

const keys = new WeakMap(), roads = new WeakMap();
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));

// Streaming recreates buildings. Identify an outline by its undirected edges, in centimetres.
export function breachKey(b) {
  if (keys.has(b)) return keys.get(b);
  const pts = b.pts.map(([x, z]) => Math.round(x * 100) + ',' + Math.round(z * 100));
  const edges = pts.map((a, i) => {
    const c = pts[(i + 1) % pts.length];
    return a === c ? '' : a < c ? a + ':' + c : c + ':' + a;
  });
  const key = edges.filter(Boolean).sort().join('/');
  keys.set(b, key);
  return key;
}

function shell(b, world) {
  if (Number.isFinite(b.bottom) || b.reinforced || b.h > 12 || b.pts.length < 3) return null;
  let plan = b.roofBuilding;
  if (!plan && world.tiles) {
    for (const td of world.tiles.values()) {
      if (!td.buildings?.includes(b)) continue;
      if (!roads.has(td)) roads.set(td, roadContext(td.renderRoads));
      plan = planBuilding(b, { roads: roads.get(td) });
      break;
    }
  }
  const part = plan?.parts?.[0], height = part?.h ?? b.h ?? 5;
  if (height < 2.3 || height > 12 || plan?.reinforced || part?.reinforced ||
      part?.openWalls || /FCI Sheridan|penitentiary/i.test(plan?.name)) return null;
  // No cutting through a physics proxy, adjoining wings, or an attached garage.
  if (plan && (plan.parts?.length !== 1 || !(part.pts || part.rect) ||
      breachKey({ pts: partPts(part) }) !== breachKey(b))) return null;
  const material = b.material || part?.material || plan?.material || plan?.kind || '';
  if (/reinforced|concrete|bunker/i.test(material)) return null;
  const timber = /wood|timber|^house$|outbuilding|barn|shed/i.test(material);
  const edges = [];
  let area = 0;
  for (let i = 0; i < b.pts.length; i++) {
    const [x, z] = b.pts[i], [a, c] = b.pts[(i + 1) % b.pts.length];
    const length = Math.hypot(a - x, c - z);
    if (length > 0) edges.push({ x, z, length, ux: (a - x) / length, uz: (c - z) / length });
    area += x * c - z * a;
  }
  if (!area || Math.abs(area) > 6000) return null;
  for (const e of edges) {
    e.nx = e.uz * Math.sign(area);
    e.nz = -e.ux * Math.sign(area);
  }
  return { edges, height, material: timber ? 'timber' : 'masonry', cost: timber ? 32 : 50 };
}

// Clip each wall into solid runs. The ends of each run are solid jambs.
function runs(edges, openings) {
  const result = [];
  for (const e of edges) {
    const cuts = [];
    for (const h of openings) {
      const x = h.x - e.x, z = h.z - e.z;
      if (h.nx * e.nx + h.nz * e.nz < .9999 || Math.abs(x * e.nx + z * e.nz) > .02) continue;
      const s = x * e.ux + z * e.uz;
      cuts.push([s - h.width / 2, s + h.width / 2]);
    }
    let lo = 0;
    for (const [a, b] of cuts.sort((a, b) => a[0] - b[0])) {
      if (a > lo) result.push({ e, lo, hi: Math.min(a, e.length) });
      lo = Math.max(lo, b);
      if (lo >= e.length) break;
    }
    if (lo < e.length) result.push({ e, lo, hi: e.length });
  }
  return result;
}

// Sweep a disc against both faces and rounded ends of each solid run.
function firstHit(walls, from, p, r) {
  const dx = p.x - from.x, dz = p.z - from.z, travel2 = dx * dx + dz * dz;
  let best = null;
  function take(t, e, s, nx, nz, face) {
    if (best && t >= best.t) return;
    const x = e.x + s * e.ux, z = e.z + s * e.uz;
    const depth = r - (p.x - x) * nx - (p.z - z) * nz;
    if (depth > 1e-7) best = { t, e, s, nx, nz, x, z, depth, face };
  }
  for (const { e, lo, hi } of walls) {
    const x = from.x - e.x, z = from.z - e.z;
    const d = x * e.nx + z * e.nz, dn = dx * e.nx + dz * e.nz;
    const side = d < 0 ? -1 : 1;
    if (side * (d + dn) >= r) continue;
    const t = Math.abs(d) <= r ? 0 : (side * r - d) / dn;
    const s = (x + t * dx) * e.ux + (z + t * dz) * e.uz;
    if (s >= lo && s <= hi) {
      take(t, e, s, side * e.nx, side * e.nz, true);
      continue;
    }
    const end = s < lo ? lo : hi;
    const ax = x - end * e.ux, az = z - end * e.uz;
    const a = ax * dx + az * dz, c = ax * ax + az * az - r * r;
    const disc = a * a - c * travel2;
    if (c > 0 && (a >= 0 || disc < 0)) continue;
    const u = c <= 0 ? 0 : (-a - Math.sqrt(disc)) / travel2;
    if (u > 1) continue;
    const bx = ax + u * dx, bz = az + u * dz, len = Math.hypot(bx, bz);
    if (len) take(u, e, end, bx / len, bz / len, false);
  }
  return best;
}

export function createBreaches(world) {
  const holes = [], shells = new WeakMap();
  const ground = (x, z) => world.terrainAt?.(x, z) ?? world.groundAt?.(x, z) ?? world.heightAt(x, z);
  let revision = 0;

  function collide(v, b, R) {
    const p = v.pos, vel = v.vel;
    if (v.kind !== 'car' || !b.pts) return;
    const slow = vel.x ** 2 + vel.z ** 2 < 32 ** 2;
    if (!holes.length && slow) return;
    const key = breachKey(b), open = holes.some(h => h.key === key);
    if (!open && slow) return;
    if (v.glide?.active || v.world?.recentRoof?.(b) || Math.abs(p.y - ground(p.x, p.z)) > 2.2) return;
    if (!shells.has(b)) shells.set(b, shell(b, world));
    const building = shells.get(b);
    if (!building) return;
    if (building.revision !== revision) {
      building.walls = runs(building.edges, holes.filter(h => h.key === key));
      building.revision = revision;
    }
    // The terrain solver records the physical start of the step, even when
    // a headless driver skips saving the render interpolation pose.
    let from = v._terrainSweep?.pos || v.prevPos;
    if (!from || Math.hypot(from.x - p.x, from.z - p.z) > 4)
      from = { x: p.x - vel.x / 120, z: p.z - vel.z / 120 };
    const hit = firstHit(building.walls, from, p, R);
    if (!hit) return open ? 0 : undefined;
    const { e, nx, nz, s } = hit, speed = -(vel.x * nx + vel.z * nz);
    const slide = vel.x * e.nz - vel.z * e.nx;
    if (hit.face && speed > building.cost && s > R && e.length - s > R &&
        (open || nx * e.nx + nz * e.nz > 0)) {
      // Aim along the outgoing trajectory, keeping the impact point clear too.
      const remaining = Math.sqrt(speed * speed - building.cost ** 2);
      const half = Math.min(e.length / 2, R + 1 + Math.min(.75, speed / 120));
      const offset = R * (vel.x * e.ux + vel.z * e.uz) / remaining;
      const mid = clamp(s + clamp(offset, R - half, half - R), half, e.length - half);
      const x = e.x + e.ux * mid, z = e.z + e.uz * mid;
      const hole = { x, y: ground(x, z), z, nx: e.nx, nz: e.nz, width: 2 * half,
        height: Math.min(3.25, building.height - .1), b, key, wallHeight: building.height, material: building.material };
      const victim = holes.length < 12 ? null : holes.findIndex(h => h.key !== key &&
        !inPoly(h.b.pts, p.x, p.z) && !inPoly(h.b.pts, from.x, from.z));
      if (victim !== -1) {
        if (victim !== null) holes.splice(victim, 1);
        holes.push(hole);
        revision++;
        v.recordImpact?.(hit.x, p.y, hit.z, nx, 0, nz, speed, 'building');
        vel.x += nx * (speed - remaining);
        vel.z += nz * (speed - remaining);
        v.hit = Math.max(v.hit || 0, speed);
        world.onBreach?.(v, hole, speed, slide);
        return speed;
      }
    }
    // Leave untouched buildings to the ordinary solid/roof solver. Once opened,
    // never use its inside-to-outside ejection, even at rest or while reversing.
    if (!open) return;
    p.x += nx * hit.depth;
    p.z += nz * hit.depth;
    if (speed <= 0) return 0;
    v.recordImpact?.(hit.x, p.y, hit.z, nx, 0, nz, speed, 'building');
    if (speed > 2) world.onBuildingImpact?.(v, hit.x, p.y, hit.z, nx, nz, speed, vel.x * nz - vel.z * nx);
    vel.x = (vel.x + nx * speed * 1.3) * .85;
    vel.z = (vel.z + nz * speed * 1.3) * .85;
    vel.y *= .85;
    v.hit = Math.max(v.hit || 0, speed);
    return speed;
  }
  return { collide, holes, clear() { holes.length = 0; revision++; } };
}
