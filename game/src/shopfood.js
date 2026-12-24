// Cut-paper window illustrations. All shapes share the wall batch.
const cream=[1,.96,.81], gold=[1,.69,.2], red=[.92,.17,.14], leaf=[.47,.81,.22];
const brown=[.48,.22,.13], amber=[.83,.4,.1], ink=[.11,.16,.18];

export function foodDisplay(w,s,mid,y,width) {
  const size=Math.min(1.12,width*.94), base=y+(1.13-size)/2;
  const normal=[w.e.ox,0,w.e.oz], dish=s.name+' '+s.sub;
  function rect(col,z,l,b,r,t) {
    w.rect(mid+l*size,mid+r*size,base+b*size,base+t*size,z,col);
  }
  // Convex polygons, in fractions of the poster width.
  function shape(col,z,...xy) {
    const at=i=>w.at(mid+xy[i]*size,base+xy[i+1]*size,z);
    for(let i=4;i<xy.length;i+=2) w.m.tri(at(0),at(i-2),at(i),col,normal);
  }
  const dot=(col,z,x,h,r)=>shape(col,z,x-r,h,x-r*.5,h+r,x+r*.5,h+r,x+r,h,x+r*.5,h-r,x-r*.5,h-r);
  rect(cream,.161,-.49,.01,.49,.99);
  rect(ink,.165,-.46,.04,.46,.96);
  if (/pizza|domino|caesars/i.test(dish)) {
    shape(gold,.17,-.36,.75,.36,.75,0,.1);
    shape(amber,.176,-.37,.73,-.4,.82,-.21,.88,.21,.88,.4,.82,.37,.73);
    for(const [x,h] of [[-.16,.62],[.13,.58],[0,.34]]) dot(red,.182,x,h,.075);
    rect(cream,.188,-.1,.41,-.065,.475);
  } else if (/dairy queen|ice cream|frozen|yogurt/i.test(dish)) {
    shape(gold,.17,-.24,.56,.24,.56,0,.085);
    for(const h of [.31,.42]) rect(amber,.175,-(h-.13)*.5,h,(h-.13)*.5,h+.03);
    dot([.98,.47,.53],.178,-.14,.58,.17);
    dot([.54,.87,.72],.182,.14,.58,.17);
    dot(cream,.185,0,.75,.15);
    dot(red,.189,.075,.87,.055);
  } else if (/coffee|cafe|espresso|starbucks|dutch bros/i.test(dish)) {
    rect(cream,.17,.14,.3,.35,.56);
    rect(ink,.174,.16,.36,.29,.5);
    shape(cream,.178,-.33,.61,.2,.61,.17,.32,.09,.21,-.21,.21,-.3,.32);
    rect(gold,.182,-.35,.14,.34,.18);
    rect(brown,.182,-.29,.55,.16,.58);
    for(const x of [-.18,-.035,.11]) {
      shape(cream,.178,x,.66,x+.045,.66,x+.005,.76,x-.04,.76);
      shape(cream,.178,x-.04,.76,x+.005,.76,x+.04,.86,x-.005,.86);
    }
  } else if (/sushi|chinese|huie|panda|noodle/i.test(dish)) {
    for(const x of [.15,.22]) shape(gold,.17,-.05,.41,.01,.41,x+.13,.88,x+.09,.9);
    for(const x of [-.17,0,.17]) dot(cream,.176,x,.55,.12);
    shape(red,.181,-.39,.55,.39,.55,.29,.32,.13,.21,-.13,.21,-.29,.32);
    rect(gold,.186,-.37,.48,.37,.52);
    rect(cream,.186,-.15,.16,.15,.21);
  } else if (/taco|mexican|mazatlan|mariscos|chipotle/i.test(dish)) {
    shape(leaf,.17,-.4,.29,-.32,.66,0,.78,.31,.65,.4,.29);
    for(const x of [-.22,0,.22]) dot(red,.175,x,.68-Math.abs(x)*.42,.085);
    shape(gold,.18,-.41,.26,-.37,.46,-.23,.61,0,.68,.23,.61,.37,.46,.41,.26);
    rect(amber,.186,-.38,.28,.38,.32);
  } else if (/pancakes|ihop/i.test(dish)) {
    rect(cream,.17,-.39,.15,.39,.2);
    for(const h of [.21,.36,.51]) {
      rect(amber,.176,-.31,h,.31,h+.13);
      rect(gold,.181,-.32,h+.08,.32,h+.14);
    }
    rect(brown,.185,-.21,.58,.19,.67);
    rect(brown,.185,.11,.32,.17,.58);
    rect(cream,.189,-.08,.67,.08,.76);
  } else if (/chicken|wingstop|kfc/i.test(dish)) {
    for(const x of [-.16,0,.16]) dot(gold,.17,x,.68-Math.abs(x)*.4,.14);
    shape(cream,.176,-.34,.62,.34,.62,.24,.16,-.24,.16);
    for(const x of [-.19,0,.19]) rect(red,.182,x-.044,.16,x+.044,.62);
    rect(cream,.187,-.36,.58,.36,.64);
  } else {
    const sub=/sandwich|subs|subway/i.test(dish);
    rect(gold,.17,-.34,.19,.34,.31);
    rect(brown,.174,-.37,.32,.37,.45);
    rect(leaf,.174,-.39,.46,.39,.51);
    rect(red,.174,-.33,.52,.33,.58);
    shape(gold,.18,-.29,.45,-.17,.34,-.06,.45);
    shape(gold,.18,-.37,.59,-.32,.71,-.18,sub?.74:.8,.18,sub?.74:.8,.32,.71,.37,.59);
    for(const x of [-.19,0,.19]) rect(cream,.186,x-.026,.66,x+.026,sub?.727:.695);
  }
}
