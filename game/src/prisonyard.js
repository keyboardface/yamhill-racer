// Decorative grounds around the Sheridan landmarks. Each half stops at the
// z=3000 tile seam, so only the owning tile ever supplies a ground sample.
// The outlines and recreation markings are approximations for the game.
const NORTH = [
  [[4000,3000],[4068,2929],[4114,2937],[4139,3000]],
  [[4434,3000],[4484,2913],[4571,2889]],
  [[4603,2880],[4727,2849],[4890,2926],[4920,2984],[4920,3000]],
];
const SOUTH = [
  [[4000,3000],[3975,3027],[4003,3058],[4115,3058],[4143,3034],[4139,3000]],
  [[4434,3000],[4419,3034],[4452,3147],[4487,3178],[4521,3188],[4636,3177]],
  [[4657,3175],[4794,3155],[4855,3133],[4920,3000]],
];
const METAL = [.45,.48,.49], WIRE = [.61,.64,.64], POST = [.32,.36,.37];
const WHITE = [.95,.93,.83], CLAY = [.73,.51,.34], UP = [0,1,0];

export function prisonYard(m, ground, far, tz) {
  const on = (x,z,h) => [x,ground(x,z)+h,z];
  function fence([x,z],[u,v]) {
    const dx=u-x, dz=v-z, length=Math.hypot(dx,dz);
    const n=Math.ceil(length/(far ? 13 : 4.8)), nx=dz/length, nz=-dx/length;
    const a=[nx,0,nz], b=[-nx,0,-nz];
    const point = (i,h) => on(x+dx*i/n,z+dz*i/n,h);
    function strip(p,q,r,s,c) {
      m.quad(p,q,r,s,c,a);
      m.quad(p,q,r,s,c,b);
    }
    for (let i=0;i<n;i++) {
      const j=i+1;
      strip(point(i,3.26),point(j,3.26),point(j,3.39),point(i,3.39),METAL);
      const step=.075*n/length;
      strip(point(i,-.14),point(i+2*step,-.14),point(i+2*step,3.85),point(i,3.85),POST);
      if (far) continue;
      strip(point(i,.24),point(j,.24),point(j,.32),point(i,.32),METAL);
      strip(point(i,3.72),point(j,3.72),point(j,3.78),point(i,3.78),WIRE);
      // Crossed strands suggest wire without a transparent material.
      for (const t of [0,.5]) for (const s of [1,-1]) {
        const h=s>0 ? .29 : 3.26, k=s>0 ? 3.26 : .29;
        strip(point(i+t,h),point(i+t+.5,k),point(i+t+.5,k+.05),point(i+t,h+.05),WIRE);
      }
    }
  }
  for (const path of tz===1 ? NORTH : SOUTH) {
    for (let i=1;i<path.length;i++) fence(path[i-1],path[i]);
  }

  function box(x,z,y,w,d,h,col) {
    const corners = [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
    const level = k => corners.map(([a,b])=>[a,y+k,b]);
    const lo=level(0), hi=level(h);
    m.quad(...hi,col,UP);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4;
      m.quad(lo[i],lo[j],hi[j],hi[i],col,[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][i]);
    }
  }
  const lights = tz===1 ? [[4067,2940],[4123,2974],[4510,2920],[4670,2890],[4844,2926]]
    : [[4000,3047],[4124,3040],[4479,3111],[4539,3167],[4625,3128],[4747,3143],[4874,3062]];
  for (const [x,z] of lights) {
    const y=ground(x,z);
    box(x,z,y-.15,.21,.21,12.25,METAL);
    box(x,z,y+11.94,2.18,.26,.19,POST);
    m.glow=.16;
    for (const s of [-1,1]) box(x+.57*s,z,y+11.52,.83,.38,.55,WHITE);
    m.glow=-1;
  }

  // Follow the hills beneath each painted line with short strips.
  function line(x,z,u,v,w,col,h=.082) {
    const dx=u-x,dz=v-z,L=Math.hypot(dx,dz),n=Math.ceil(L/2);
    const pt=(i,t)=>on(x+dx*i/n+t*dz*w/(2*L),z+dz*i/n-t*dx*w/(2*L),h);
    for (let i=0;i<n;i++) m.quad(pt(i,1),pt(i+1,1),pt(i+1,-1),pt(i,-1),col,UP);
  }
  function circle(x,z,r,w,col,h) {
    const n=32;
    const p=(i,t)=>on(x+(r+t)*Math.sin(i*2*Math.PI/n),z+(r+t)*Math.cos(i*2*Math.PI/n),h);
    for (let i=0;i<n;i++) m.quad(p(i,0),p(i,w),p(i+1,w),p(i+1,0),col,UP);
  }
  if (tz===1) {
    // Short outdoor court by the red-roofed range.
    for (let x=4589;x<4617;x+=2) for (let z=2978;z<2994;z+=2)
      m.quad(on(x,z,.045),on(x+2,z,.045),on(x+2,z+2,.045),on(x,z+2,.045),[.41,.49,.47],UP);
    if (far) return;
    for (const z of [2978.4,2993.6]) line(4589.4,z,4616.6,z,.14,WHITE,.11);
    for (const x of [4589.4,4603,4616.6]) line(x,2978.4,x,2993.6,.14,WHITE,.11);
    circle(4603,2986,1.75,.13,WHITE,.12);
    for (const s of [-1,1]) {
      const x=4603+s*14, y=ground(x,2986);
      box(x,2986,y-.1,.16,.16,3.58,POST);
      box(x-s*.18,2986,y+2.96,.18,1.86,1.08,WHITE);
      box(x-s*.52,2986,y+3,.55,.48,.067,[.95,.29,.15]);
    }
    return;
  }

  // Infield, dirt base paths and pale bases. The grass in the centre is
  // the streamed terrain, so it follows the rest of the grounds in winter.
  const bases=[[4523,3113],[4528,3131],[4510,3136],[4505,3118]];
  for (let i=0;i<4;i++) {
    const [x,z]=bases[i], [u,v]=bases[(i+1)%4];
    line(x,z,u,v,3.2,CLAY,.064);
    if (!far) box(x,z,ground(x,z)+.076,.82,.82,.065,WHITE);
  }
  circle(4516.5,3124.5,.15,2.4,CLAY,.069);
  if (far) return;
  // Low path curving around the ball field, clear of the vehicle loop.
  const loop = [[4470,3104],[4519,3093],[4531,3095],[4538,3107],[4549,3153],
    [4546,3163],[4534,3171],[4512,3171],[4492,3165],[4476,3151],[4465,3133],
    [4460,3114],[4462,3109]];
  for (let i=0;i<loop.length;i++) line(...loop[i],...loop[(i+1)%loop.length],2.12,[.63,.62,.57],.075);
  // Recreation field between the infield and the industrial buildings.
  for (const z of [3127,3167]) line(4567,z,4625,z,.17,WHITE);
  for (const x of [4567,4596,4625]) line(x,3127,x,3167,.17,WHITE);
  circle(4596,3147,6,.18,WHITE,.10);
  for (const x of [4567,4625]) {
    const y=ground(x,3147);
    for (const z of [3144,3150]) box(x,z,y-.45,.14,.14,2.9,WHITE);
    box(x,3147,y+2.43,.14,6.15,.14,WHITE);
  }
}
