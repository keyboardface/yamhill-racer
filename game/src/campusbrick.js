// Close-up Main Building only. Project courses along each wall so the bond
// follows the angled wings and continues across the inset window bays.
import * as THREE from '../vendor/three/three.module.js';

const materials = new WeakMap();
export function brickMaterial(base) {
  if (materials.has(base)) return materials.get(base);
  const mat = base.clone();
  mat.customProgramCacheKey = () => base.customProgramCacheKey() + '|campus-brick';
  mat.onBeforeCompile = (shader, renderer) => {
    base.onBeforeCompile(shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      attribute float masonry;
      varying vec3 vCourse;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vCourse = vec3(dot(position.xz, vec2(normal.z, -normal.x)) / .265, position.y / .092, masonry);`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vCourse;`).replace('#include <color_fragment>', `#include <color_fragment>
      // Filter the mortar lines and fade the brick variation below pixel size.
      vec2 footprint = max(fwidth(vCourse.xy), vec2(.001));
      float detail = vCourse.z * (1.0 - smoothstep(.36, 1.25, max(footprint.x, footprint.y)));
      if (detail > .0) {
        vec2 cell = vCourse.xy;
        cell.x += .5 * mod(floor(cell.y), 2.);
        vec3 key = fract(floor(cell).xyx * vec3(.1031, .1030, .0973));
        key += dot(key, key.yzx + 33.33);
        float tone = fract((key.x + key.y) * key.z) - .5;
        vec2 edge = .5 - abs(fract(cell) - .5);
        vec2 joint = clamp(.5 + (vec2(.018, .052) - edge) / footprint, .0, 1.);
        vec3 clay = diffuseColor.rgb * (vec3(1., 1.10, 1.19) + vec3(.45,.59,.66) * tone);
        vec3 brick = mix(clay, vec3(.74,.57,.4), max(joint.x, joint.y) * .72);
        diffuseColor.rgb = mix(diffuseColor.rgb, brick, detail);
      }`);
  };
  materials.set(base, mat);
  return mat;
}

// Clay colours include the wall and the darker panels between windows.
// Mark whole triangles so no pattern bleeds onto stone, glazing or trim.
export function markMasonry(geometry, wall) {
  const colors = [1, .86].map(k => new THREE.Color().setRGB(...wall.map(v => v * k), THREE.SRGBColorSpace));
  colors.push(new THREE.Color().setRGB(.68, .43, .30, THREE.SRGBColorSpace)); // recessed central bays
  const { color, normal } = geometry.attributes;
  const mask = new Float32Array(color.count);
  for (let i = 0; i < color.count; i += 3) {
    if (Math.abs(normal.getY(i)) < .01 && colors.some(c =>
      Math.abs(color.getX(i) - c.r) + Math.abs(color.getY(i) - c.g) + Math.abs(color.getZ(i) - c.b) < .0001)) {
      mask.fill(1, i, i + 3);
    }
  }
  geometry.setAttribute('masonry', new THREE.BufferAttribute(mask, 1));
  return geometry;
}
