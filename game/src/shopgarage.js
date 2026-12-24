// Painted shutter graphics share the building batch and cut away with the wall.
const ink=[.1,.14,.17], ivory=[1,.95,.81], chrome=[.73,.8,.82];
export function garageDetail(w,s,c,f,step,head,j) {
  const scale=Math.min((step-.2)/3.6,(head-.76-f)/1.55);
  if (scale<.35) return;
  const mid=(f+head-.72)/2, normal=[w.e.ox,0,w.e.oz];
  const point=(x,y,z)=>w.at(c+x*scale,mid+y*scale,z);
  const brand=[1,3,5].map(i=>parseInt(s.color.slice(i,i+2),16)/255);
  const bright=brand[0]+brand[1]+brand[2]>1.65;
  const paint=bright?ink:ivory;
  function line(a,b,x,y,width,col,z=.185) {
    const t=width*.5/Math.hypot(x-a,y-b), u=(y-b)*t,v=(a-x)*t;
    w.m.quad(point(a+u,b+v,z),point(x+u,y+v,z),point(x-u,y-v,z),point(a-u,b-v,z),col,normal);
  }
  function ring(x,y,r,width,col,z) {
    const pt=(i,d)=>point(x+Math.cos(i*Math.PI/7)*d,y+Math.sin(i*Math.PI/7)*d,z);
    for(let i=0;i<14;i++) w.m.quad(pt(i,r),pt(i+1,r),pt(i+1,r-width),pt(i,r-width),col,normal);
  }
  if (/bicycle/i.test(s.name)) {
    // Two spoked wheels, diamond frame, chainring, raised handlebars and saddle.
    const frame=j%2?[.76,.14,.08]:brand;
    for (const x of [-.79,.79]) {
      ring(x,-.16,.51,.081,ink,.178);
      for(let i=0;i<4;i++) {
        const dx=.44*Math.cos(i*Math.PI/4),dy=.44*Math.sin(i*Math.PI/4);
        line(x-dx,-.16-dy,x+dx,-.16+dy,.024,ivory,.174);
      }
    }
    for(const edge of [[-.79,-.16,-.28,.37],[-.79,-.16,-.08,-.16],[-.08,-.16,-.33,.55],
        [-.28,.37,.53,.4],[-.08,-.16,.53,.4],[.79,-.16,.45,.61]])
      line(...edge,.08,frame);
    line(-.52,.54,-.16,.54,.09,ink,.189);
    line(.42,.61,.74,.64,.07,ink,.189);
    ring(-.08,-.16,.14,.044,ink,.19);
    return;
  }
  // Fleet stripe with reflective slashes and a circular service medallion.
  w.rect(c-1.77*scale,c+1.77*scale,mid-.23*scale,mid+.23*scale,.17,brand);
  for(const k of [-1,1]) for(let i=0;i<3;i++) {
    const x=k*(1.12+i*.19);
    line(x-.09,-.22,x+.09,.22,.087,paint,.175);
  }
  if (/building|lumber|farm/i.test(s.sub)) {
    line(-.52,-.38,0,.43,.16,ink,.18);
    line(.52,-.38,0,.43,.16,ink,.18);
    line(-.64,-.42,.64,-.42,.13,ink,.18);
    for (let k=-1;k<=1;k++) line(.5*k,-.25,.5*k,.25,.11,paint);
  } else if (j%2 && !/tire/i.test(s.sub)) {
    // Open-end wrench.
    line(-.56,-.51,.27,.29,.23,ink,.18);
    ring(-.51,-.46,.22,.1,ink,.181);
    line(.15,.23,.38,.47,.14,chrome);
    line(.15,.23,.4,.01,.14,chrome);
    line(.36,.01,.65,.12,.14,chrome);
    line(.36,.47,.44,.65,.14,chrome);
  } else {
    ring(0,0,.65,.2,ink,.179);
    ring(0,0,.45,.07,chrome,.18);
    for(let i=0;i<5;i++) {
      const a=2*Math.PI*i/5;
      line(0,0,.39*Math.sin(a),.39*Math.cos(a),.093,chrome);
    }
    ring(0,0,.13,.067,ink,.19);
  }
}
