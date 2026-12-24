// The tile baker uses web Mercator with a fixed metres-per-map-metre scale at the image centre.
import { R_EARTH as R } from './geo.js';
const CX = -13741389.263012484, CY = 5639013.4780115215, K = 1 / Math.cosh(CY/R), D = Math.PI/180;
// Metres in the map projection to the game's local metres.
export function mercatorToValley(mx,my) { return [(mx-CX)*K,(CY-my)*K]; }
export function coordinates(x,z) {
  return {lat:Math.atan(Math.sinh((CY-z/K)/R))/D, lon:(CX+x/K)/R/D};
}
export function valley(lat,lon) {
  return mercatorToValley(lon*D*R,R*Math.asinh(Math.tan(lat*D)));
}

export function capture(v,world) {
  const {x,y,z}=v.pos;
  return {v,clearance:y-world.heightAt(x,z),quat:v.quat.clone(),vel:v.vel.clone(),ang:v.ang?.clone()};
}
export function restore(state,world,x,z) {
  const {v,clearance,quat,vel,ang}=state;
  v.pos.set(x,world.heightAt(x,z)+clearance,z);
  v.quat.copy(quat); v.vel.copy(vel); if (ang) v.ang.copy(ang);
  v._lastLoaded=null; v.savePrev(); v.interpolate?.(0);
}
