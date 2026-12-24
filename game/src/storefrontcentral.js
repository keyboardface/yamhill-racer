// McMinnville, NE Hwy 99W through the Baker/Adams couplet to Third Street.
// Business locations and wall alignments from © OpenStreetMap contributors.
// https://www.openstreetmap.org/#map=16/45.2214/-123.1950
// https://www.openstreetmap.org/#map=16/45.2140/-123.1975
// Signs are local drawings. Palette and retail categories are approximations.
const east = [1,0], west = [-1,0], north = [0,-1], south = [0,1];
function shop(name,sub,x,z,[nx,nz],width,style,color,trim,text='#fffaf0') {
  return {name,sub,x,z,nx,nz,width,style,color,trim,text};
}
export default [
  // Highway bend by the creamery, sandwich shop and the shared pizza row.
  // https://chanschineserestaurant.com/contact-us/
  shop('Organic Valley','CREAMERY',19611.7,-12598.6,north,29,'brick','#26502e','#e3c986'),
  shop('Sandwich Express','HOT SUBS & DELI',19586.6,-12650.9,south,13.6,'diner','#9a2a1e','#f9c544'),
  shop("Domino's",'PIZZA',19521.3,-12642.8,south,10.6,'modern','#006690','#dc1638'),
  shop("Gandalf's",'SMOKE & VAPE',19532.3,-12642.8,south,10.5,'awning','#392747','#cfb974'),
  shop('Jackson Hewitt','TAX SERVICE',19545.9,-12642.8,south,14.8,'modern','#0b3990','#ffc628'),
  shop("Chan's",'CHINESE RESTAURANT',19498.1,-12574.5,north,13.6,'awning','#9b2117','#365844','#ffe29a'),
  shop('Builders FirstSource','LUMBER & BUILDING SUPPLIES',19419.3,-12578.3,south,19.8,'garage','#263e56','#c42331'),

  // The three bays face the parking lot on the opposite side from the highway.
  shop('Miracle-Ear','HEARING CENTER',19455.5,-12532.3,[.49,.87],10,'modern','#125286','#72bdd5'),
  shop('Sport Clips','HAIRCUTS',19446,-12526.9,[.49,.87],10,'modern','#242629','#d3322f'),
  shop('Firehouse Subs','HOT SPECIALTY SUBS',19436.7,-12521.6,[.49,.87],10,'brick','#a0201a','#eab746'),

  // North-facing shopping centre opposite the eastern end of Baker Creek Rd.
  shop('Little Caesars','PIZZA',19385.1,-12472.8,north,15,'diner','#e85910','#26201f'),
  shop('At Home Mattress','SLEEP CENTER',19404.7,-12472.6,north,21,'market','#1b4778','#88c2df'),
  shop('ATI','PHYSICAL THERAPY',19422.3,-12472.5,north,11,'modern','#bd2722','#3f4349'),
  shop('Grocery Outlet','BARGAIN MARKET',19441.9,-12472.3,north,27,'market','#ad142d','#efb025'),
  shop('Sherwin-Williams','PAINTS & STAINS',19465.8,-12472.2,north,19,'market','#004e8f','#ce202b'),

  // 448 NE Hwy 99W changed tenants in 2026. The map still lists Rite Aid.
  // https://investors.naturalgrocers.com/2026-06-17-Natural-Grocers-R-Opens-Its-Doors-in-McMinnville%2C-Oregon%2C-With-a-Grand-Opening-Celebration-on-July-1%2C-2026
  // https://www.mapquest.com/us/oregon/new-to-you-12367013
  shop('Natural Grocers','ORGANIC PRODUCE',19313.2,-12412.1,[-.733,-.68],33,'market','#2d582e','#99573c','#ffe269'),
  shop('New To You','CONSIGNMENT',19219.4,-12301.3,west,31,'awning','#1d4e75','#a4372d'),
  shop('Rip N Card Trick','TRADING CARDS',19158.9,-12281,east,14,'modern','#262330','#a55dce','#f9ce56'),
  shop('Chevron','FOOD MART',19142.6,-12239.3,east,10.8,'market','#005a9b','#ce2038'),
  shop('Les Schwab','TIRE CENTER',19200.9,-12248.1,west,37,'garage','#be2029','#ffd04b'),
  shop('AutoZone','AUTO PARTS',19103.1,-12179.3,east,35,'garage','#c92e19','#ff8620'),

  // Baker Street Square. The recessed row shares a single long west wall.
  // https://www.loopnet.com/Listing/1250-1460-NE-Baker-St-Mcminnville-OR/38856520/
  // https://visitmcminnville.com/places/mi-lindo-nayarit
  // https://www.restaurantji.com/or/mcminnville/freddys-deli-and-pub-/
  // https://www.msd.k12.or.us/parents__students/family-resource-center/
  shop('Family Resource Center','McMINNVILLE SCHOOL DISTRICT',19159.7,-11953.3,west,22,'modern','#273952','#9e3736'),
  shop('Dollar Tree','',19127,-11902,west,36,'market','#167b3a','#66513e'),
  shop('Mac Nails','NAIL SALON',19163.5,-11873.3,west,12,'awning','#983e60','#66513e'),
  shop('Rent-A-Center','FURNITURE & APPLIANCES',19162.6,-11849,west,21,'market','#13447f','#66513e'),
  shop('Mi Lindo Nayarit','MARISCOS',19161.8,-11828,west,16,'diner','#126377','#66513e','#ffe795'),
  shop('McMinnville Liquor','SPIRITS',19161.2,-11811.6,west,14,'market','#831e2b','#66513e'),
  shop("Freddy's Pub",'DELI & PUB',19160.6,-11797,west,12.6,'brick','#2a4237','#66513e','#ffdfa5'),
  shop("Shaggy's Den",'SMOKE SHOP',19160,-11780,west,14,'awning','#24292f','#66513e','#b6e6ad'),
  shop('Wells Fargo','BANK',19060,-11863.7,east,18,'brick','#ad151b','#772023','#ffd56c'),

  // Adams Street and Baker Street south of the shopping centre.
  // https://muchasgraciasmexicanfood.com/page/locations
  // https://nancyjosburgers.com/locations/
  // https://www.dairyqueen.com/en-us/locations/or/mcminnville/1155-n-adams-st/16097/
  // https://www.incahoots.biz/about-us/
  // https://rhvmac.com/
  // https://www.restaurantji.com/or/mcminnville/the-chicken-shack-at-dave-s-station-/
  shop('Dairy Queen','GRILL & CHILL',19004.8,-11743.7,east,12,'diner','#c51e37','#137dbc'),
  shop('Muchas Gracias','MEXICAN FOOD',19108.2,-11727.9,west,13,'diner','#f6bd27','#155435','#93241d'),
  shop("Nancy Jo's",'BURGERS & FRIES',19076.8,-11645.6,east,14,'diner','#b72823','#f4e6c6'),
  shop('Reel Hollywood','VIDEO RENTALS',19003.5,-11542.5,east,10,'awning','#213559','#db343c','#ffe397'),
  shop('Incahoots','FLOWERS & GIFTS',19065.4,-11532.2,east,9.6,'awning','#205045','#b6736b','#fbe8bf'),
  shop('Express','EMPLOYMENT PROFESSIONALS',19077.4,-11411.8,east,12,'modern','#204d81','#94bbd5'),
  shop('Baker Street','REAL ESTATE',19108.1,-11372.4,west,16,'brick','#243849','#ac8b5a'),
  shop("Dave's Station",'FOOD CARTS',19004,-11320.6,east,8.5,'garage','#743426','#eeac4d'),
  shop('Center Market','GROCERIES',19077,-11220.9,east,19,'market','#a62926','#157351'),
  shop('Citizens Bank','',19061.7,-11156.7,[.72,.69],10,'brick','#1a4d3f','#c9b37a'),
  shop('Dutch Bros','COFFEE',19013.7,-11156.9,west,6.3,'diner','#045e9c','#44aace'),
  shop('McMinnville','AQUATIC CENTER',18984.9,-11089.6,east,28,'modern','#185570','#70b5bb'),

  // The two storefronts across Baker from Boersma's share a brick block.
  // https://visitmcminnville.com/places/wildwood-cafe
  // https://joe.coffee/locations/or/mcminnville/wildwood-cafe-mcminnville/
  // https://www.oregonstationers.biz/our-story
  // https://www.boersmas.com/
  // https://joysticks-arcade.com/
  // https://downtownmcminnville.com/contact/
  // https://www.oregon.gov/oha/HPA/DSI-Pharmacy/Documents/CAP-List.pdf#page=3
  shop('McMinnville','DOWNTOWN ASSOCIATION',19020.3,-11044.8,south,7,'awning','#31574c','#af915b'),
  shop('WildWood Cafe','BREAKFAST & LUNCH',19083.3,-11061.6,east,16.5,'brick','#a03625','#356082','#ffe4ac'),
  shop('Primisys','COMPUTERS',19083.4,-11046.1,east,13,'modern','#284463','#87b9cb'),
  shop("Boersma's",'SEWING CENTER',19100,-11054.2,west,23,'awning','#722630','#e2c78d'),
  shop('Joysticks','ARCADE',19121.9,-11041.2,south,5.5,'modern','#221936','#d22b84','#61f3ff'),
  shop('Oregon Stationers','SINCE 1896',19128,-11041.2,south,6.1,'brick','#244645','#c8ad7d'),
  shop('MAC','PRESCRIPTION SHOP',19134.3,-11041.2,south,5.6,'modern','#176789','#509d45'),
  shop('Harvest Fresh','GROCERY & DELI',19161.7,-11040.9,south,24,'awning','#3e5c34','#b2482f','#f2e1ab'),
];
