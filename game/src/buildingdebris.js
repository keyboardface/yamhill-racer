// One shared set of impact particles for every building. Positions are world
// metres, velocities m/s. Only the active prefix of each batch is drawn.
import * as THREE from 'three';
import { CHIP_G } from './fxpool.js';

const random = Math.random;
const tint = new THREE.Color(0xceeefa), powder = new THREE.Color(0xd5c7b2);

// Smooth, translucent puffs shaded by the scene's lights. Soften the edges
// and suppress near-camera fill when the chase camera crosses the plume.
function dustMaterial() {
  const mat = new THREE.MeshLambertMaterial({ transparent:true, depthWrite:false });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float density; varying float vDensity;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDensity = density;');
    shader.fragmentShader = 'varying float vDensity;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        float edge = max(dot(normal, normalize(vViewPosition)), 0.0);
        diffuseColor.a *= vDensity * edge * edge * smoothstep(.4, 2.2, vViewPosition.z);
        #include <opaque_fragment>`);
  };
  return mat;
}

function batch(group, name, capacity, geometry, material) {
  const mesh = new THREE.InstancedMesh(geometry,material,capacity);
  mesh.name = name;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3),3).setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.count = 0;
  group.add(mesh);
  const slots = Array.from({ length:capacity }, () => ({
    pos:new THREE.Vector3(), vel:new THREE.Vector3(), size:new THREE.Vector3(),
    axis:new THREE.Vector3(), color:new THREE.Color(), angle:0, spin:0,
    age:0, life:0, ground:0, drag:0, still:false,
  }));
  return { mesh, slots, count:0, next:0 };
}

export function createBuildingDebris() {
  const group = new THREE.Group();
  group.name = 'building-debris';
  const stone = batch(group,'masonry',112,new THREE.DodecahedronGeometry(1),
    new THREE.MeshLambertMaterial({flatShading:true}));
  // A flattened tetrahedron gives the shard a sharp silhouette and differing
  // glints from each face without needing two-sided transparent polygons.
  const shard = new THREE.TetrahedronGeometry(1);
  const vertices = shard.attributes.position;
  for (let i=0; i<vertices.count; i++) {
    // Narrow one end into a point instead of a square when viewed face-on.
    if (vertices.getX(i)>0) vertices.setZ(i,vertices.getZ(i)*.18);
  }
  shard.computeVertexNormals();
  const glass = batch(group,'glass-shards',144,shard,
    new THREE.MeshPhongMaterial({flatShading:true,specular:0xffffff,shininess:25,transparent:true,opacity:.78}));
  const dust = batch(group,'impact-dust',36,new THREE.IcosahedronGeometry(1,1),dustMaterial());
  const density = new THREE.InstancedBufferAttribute(new Float32Array(dust.slots.length),1).setUsage(THREE.DynamicDrawUsage);
  dust.mesh.geometry.setAttribute('density',density);
  const batches = [stone,glass,dust];
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), scale = new THREE.Vector3();

  function emit(pool, hit, count, energy) {
    const smoke = pool === dust, shard = pool === glass;
    const {x,y,z,nx,nz,ground,strength,slide=0} = hit;
    const carry = THREE.MathUtils.clamp(slide*.32,-14,14);
    for (let i=0; i<count; i++) {
      // When saturated, replace particles in turn without growing the batch.
      const k = pool.count < pool.slots.length ? pool.count++ : pool.next++ % pool.slots.length;
      const q = pool.slots[k];
      q.still = false;
      q.age = 0;
      q.life = smoke ? .64 + random()*.75 + strength*.52 : 1.3 + random()*1.2 + strength*.7;
      const heavy = !smoke && !shard && i%5 === 0;
      const size = smoke ? .32 + random()*.48 : (.035 + random()*.10) * (.6+strength) * (heavy ? 1.7 : 1);
      q.size.set(size, size*(smoke ? .8 : shard ? .056 : .4+.45*random()), size*(.47+.53*random()));
      q.ground = ground + (smoke ? .18 : q.size.y*.75);
      // When the hit is near the edge, keep the emission on its own pane.
      const spread = THREE.MathUtils.clamp((random()-.5)*(.55+strength*1.6),-(hit.left ?? Infinity),hit.right ?? Infinity);
      const offset = THREE.MathUtils.clamp((random()-.35)*(.5+strength),-(hit.down ?? Infinity),hit.up ?? Infinity);
      q.pos.set(x + nx*size + nz*spread, Math.max(q.ground,y+offset), z + nz*size - nx*spread);
      // Glancing strikes trail along the wall. Small splinters travel farther
      // than the heavier pieces and drag brings fine dust nearly to rest.
      const speed = energy * (smoke ? .42 : heavy ? .63 : 1);
      const out = speed*(.12+.68*random()), along = speed*(random()-.5)*1.3 + carry*(.35+.65*random());
      q.vel.set(nx*out+nz*along, speed*(random()*.89-.12), nz*out-nx*along);
      q.drag = smoke ? 3.6 : shard ? .83 : heavy ? .32 : .54;
      q.axis.set(random()-.5,random()-.5,random()-.5).normalize();
      q.angle = random()*Math.PI*2;
      q.spin = smoke ? .5 : (5 + 20*random())*(heavy ? .45 : 1);
      q.color.copy(hit.color);
      if (smoke) q.color.lerp(hit.glass ? tint : powder,.67);
      else if (shard) q.color.lerp(tint,.4+.6*random());
      else q.color.multiplyScalar(.58+random()*.7);
    }
  }

  function burst(hit) {
    if (!(hit.strength > 0)) return;
    const energy = 2 + Math.min(14,hit.speed*.24) * (.42+.58*hit.strength);
    emit(hit.glass ? glass : stone,hit,Math.ceil(7+hit.strength*(hit.glass ? 49 : 32)),energy);
    emit(dust,hit,Math.ceil((hit.glass ? 3 : 12)*hit.strength),energy);
    update(0);
  }

  function advance(q,pool,dt) {
    const smoke = pool === dust;
    // Integrate constant acceleration and exponential drag together, keeping
    // the same launch trajectory at different rendering frame rates.
    const decay = Math.exp(-q.drag*dt), travel = (1-decay)/q.drag;
    const terminal = (smoke ? 1.8 : -CHIP_G)/q.drag;
    q.pos.addScaledVector(q.vel,travel);
    q.pos.y += terminal*(dt-travel);
    q.vel.multiplyScalar(decay);
    q.vel.y += terminal*(1-decay);
    q.angle += q.spin*dt;
    if (q.pos.y <= q.ground && q.vel.y < 0) {
      q.pos.y = q.ground;
      if (smoke) { q.vel.y = 0; return; }
      q.vel.x *= .56; q.vel.z *= .56;
      q.vel.y *= pool === glass ? -.24 : -.34;
      q.spin *= .55;
      if (q.vel.y < .68) {
        q.still = true;
        q.axis.set(0,1,0);
      }
    }
  }

  function update(dt) {
    for (const pool of batches) {
      if (!pool.count) continue;
      const { mesh,slots } = pool;
      for (let i=0; i<pool.count;) {
        const q = slots[i];
        q.age += dt;
        if (q.age >= q.life) {
          slots[i] = slots[--pool.count];
          slots[pool.count] = q;
          continue;
        }
        if (dt && !q.still) advance(q,pool,dt);
        rotation.setFromAxisAngle(q.axis,q.angle);
        if (pool === dust) {
          const t = q.age/q.life;
          scale.copy(q.size).multiplyScalar(1+3*t*(2-t));
          density.setX(i,.46*(1-t)**2);
        } else {
          scale.copy(q.size).multiplyScalar(Math.min(1,(q.life-q.age)*3));
        }
        mesh.setMatrixAt(i,matrix.compose(q.pos,rotation,scale));
        mesh.setColorAt(i,q.color);
        i++;
      }
      mesh.count = pool.count;
      mesh.visible = !!pool.count;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      if (pool === dust) density.needsUpdate = true;
    }
  }

  function clear() {
    for (const pool of batches) {
      pool.mesh.visible = false;
      pool.mesh.count = pool.count = pool.next = 0;
    }
  }
  return { group, burst, update, clear };
}
