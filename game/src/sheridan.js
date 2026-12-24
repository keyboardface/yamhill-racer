// Sheridan's north frontage, measured along the baked Main St centreline.
// These lots have no footprint in the tile. Fit the shop widths between the
// existing cross streets and alleys. Dimensions and neighbouring shops are estimates.
const cos = 1 / Math.hypot(1, .08), sin = -.08 * cos;
export function storefront(x, floor = 0) {
  const z = 1291 - .08 * (x - 3599) - 12;
  return (u, y, d) => [x + cos*u - sin*d, floor + y, z + sin*u + cos*d];
}

function store(kind, name, x, width, depth, h, wall) {
  const p = storefront(x);
  const lot = (u,d) => { const [a,,b] = p(u,0,d); return [a,b]; };
  const half = width / 2;
  const pts = [lot(-half,0), lot(half,0), lot(half,-depth), lot(-half,-depth)];
  return { name, shop:kind, floorAt: lot(0,0), dy:.06,
    parts:[{ pts, wall, h, roof:{ type:'flat', color:[.36,.35,.32], parapet:.3, trim:wall } }] };
}

// At Main and Bridge the mapped rectangle is the pump canopy, not a house.
// Match its centroid and move the solid footprint back to the market wall.
export const MAIN_FUEL = {
  shop:'marathon', name:'American Market Marathon Gas Station', osm:[[3575.22,1270.78]],
  floorAt:[3576.7,1255], dy:.04,
  parts:[{ rect:{c:[3576.45,1250.01],L:20,W:10,a:-2.86}, wall:[.91,.85,.72], h:4.55,
    roof:{type:'flat',color:[.55,.54,.51],parapet:.2,trim:[.35,.32,.26]} }],
};

export const SHERIDAN = [
  MAIN_FUEL,
  store('west', 'West Main shops', 3516, 20, 14, 5, [.65,.44,.34]),
  store('tj', "TJ's Superette", 3549, 14, 14, 5.7, [.65,.35,.25]),
  store('pharmacy', 'Sheridan Pharmacy', 3618, 14, 18, 5.7, [.79,.65,.49]),
  store('frog', "Lee's Green Frog", 3637.15, 24, 18, 8.4, [.72,.48,.34]),
  store('east', 'East Main shops', 3679, 20, 14, 6.9, [.77,.62,.49]),
  store('eastEnd', 'Main Street storefronts', 3723, 20, 15, 5, [.67,.45,.34]),
];

// Highway 18 south shoulder. Match the two existing tile outlines by centre.
// First two corners are the highway-facing wall, left to right from the road.
function roadside(shop, name, pts, wall, h, wallTop) {
  const [a,b,,d] = pts;
  const osm = [[(b[0]+d[0])/2,(b[1]+d[1])/2]];
  const floorAt = [(a[0]+b[0])/2,(a[1]+b[1])/2];
  return { shop, name, osm, floorAt, dy:.055, parts:[{pts, wall, wallTop, h,
    roof:{type:'flat',color:[.39,.38,.36],parapet:.08,trim:shop==='dq' ? [.52,.06,.07] : [.23,.24,.25]}}] };
}
export const HIGHWAY = [
  roadside('market','Valley Market Chevron',[[6810.69,1449.76],[6792.3,1454.27],[6796.01,1469.39],[6814.4,1464.88]],
    [.43,.37,.33],5.7,{y:3.4,color:[.23,.24,.25]}),
  roadside('dq','Dairy Queen',[[6847.8,1441.74],[6832.82,1444.92],[6836.18,1460.7],[6851.15,1457.53]],
    [.89,.84,.73],5.65),
];
export function highwayFrame(b) {
  const [a,c] = b.parts[0].pts;
  const angle = Math.atan2(c[1]-a[1], c[0]-a[0]), u = Math.cos(angle), v = Math.sin(angle);
  const p = (x,y,d) => [b.floorAt[0]+x*u-d*v,b.floor+y,b.floorAt[1]+x*v+d*u];
  return { p, angle };
}
