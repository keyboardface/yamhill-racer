// Sheridan, Main (OR 18 Business) and Bridge. Oregon Address Points, ZIP 97378:
// https://services8.arcgis.com/8PAo5HGmvRMlF2eU/ArcGIS/rest/services/Oregon_Address_Points/FeatureServer/0
// Business names and street numbers from https://sheridanoregonchamber.com/business-directory/
// Photo references for the Huntley and Heider blocks and the cafe:
// https://www.loopnet.com/Listing/124-E-Main-St-Sheridan-OR/32617246/
// https://www.loopnet.com/Listing/219-S-Bridge-St-Sheridan-OR/32707818/
// https://restaurantguru.com/Riverside-Cafe-Sheridan-Oregon
// Positions are snapped to the game roads. Missing shells are estimated to fit
// the space between the alleys and river. Sign palettes and trim are stylized.
const shop=(name,sub,x,z,nx,nz,style,color,trim,text='fff8e7',width)=>
  ({name,sub,x,z,nx,nz,style,color:'#'+color,trim:'#'+trim,text:'#'+text,width});

const main=[-.08,-.9968], west=[1,0], east=[-1,0];
const shells=[];
function site(name,sub,x,z,[nx,nz],width,depth,h,style,color,trim,text) {
  const point=(s,d)=>[x+s*nz-d*nx,z-s*nx-d*nz];
  const r=width/2;
  shells.push({pts:[point(-r,0),point(r,0),point(r,depth),point(-r,depth)],h});
  return {...shop(name,sub,x,z,nx,nz,style,color,trim,text,width),walk:true};
}

export default [
  // Existing west-end lots. https://www.bulletinboardwv.com/wp-content/uploads/2023/05/5.3.23.pdf#page=13
  // https://reviews.birdeye.com/3-d-auto-sales-166773598041769
  shop('The Hydration Station','WATER  •  941 W MAIN',2347.5,1348.53,.05,1,'modern','156379','8ad7dc'),
  shop('3 D AUTO SALES','SHERIDAN',2540.5,1397.08,-.01,-1,'garage','9f2e21','ece1bf','fff2cf',21),

  // South side of Main, across from the existing pharmacy and Lee's.
  // https://chooseataxpreparer.com/preparer/laura-wallace-or
  site('Wallace CPA','TAX SERVICES',3578,1304,main,14,5,5.8,'brick','233d54','b6905d'),
  site('HUNTLEY BUILDING','124 EAST MAIN',3644,1300,main,23,7,5.4,'brick','224b3d','a34a33','ffdba0'),
  site('Main Street Books','REVISITED',3682,1297,main,14,16,6.7,'awning','5a2537','e2b86e'),

  // South Bridge from the river to Monroe.
  // https://www.findglocal.com/US/Sheridan/163704970463279/Sheridan-IGA-Market
  // https://figaros.hungerrush.com/Order/Menu/2
  site('Riverside Cafe','BREAKFAST  •  LUNCH',3573,1400,west,14,15,5.3,'awning','262a29','f6f0de'),
  shop('Sheridan IGA','MARKET  •  DELI',3628.7,1402,-1,0,'market','b32027','f4e9ca','ffffff',25),
  site('WV Bounce House','PARTY RENTALS',3571,1421,west,12,16,4.6,'market','3d4495','ecac42'),
  site('Sheridan Museum','OF HISTORY',3571,1437,west,14,19,6.6,'brick','513d34','d2ab74'),
  site('SUBWAY','SANDWICHES',3570,1452,west,12,24,4.7,'modern','06783e','ffca0a','fff7af'),
  site("Figaro’s",'PIZZA',3570,1464,west,10,24,4.7,'diner','a92d26','185c42'),

  // Heider block and the bank. https://nafconline.com/contact-us/
  // https://firstfedweb.com/branch-sheridan.html
  // https://www.yellowpages.com/sheridan-or/restaurants
  site("Benny Huie’s",'RESTAURANT  •  LOUNGE',3597,1454,east,23,23,5.4,'diner','912522','e5ad57','fff3bd'),
  site('HEIDER BUILDING','1917',3597,1480,east,25,23,8.1,'brick','604435','ae563b','f3d8a5'),
  site('West Valley Realty','REAL ESTATE',3597,1501,east,13,22,5.6,'awning','204653','d5b073'),
  site('Red Lizard','RESALE',3597,1515,east,12,22,5.4,'awning','9b2a2a','9cb55d'),
  shop('NAFC','FITNESS',3572.46,1514,1,0,'modern','172f47','e69f2a'),
  site('First Federal','SAVINGS & LOAN',3568,1557,west,12,21,5.3,'modern','114a55','c4a459'),
  site('NAPA','DAVISON AUTO PARTS',3597,1590,east,17,19,5.5,'garage','143e8b','ffcc2c','ffdc42'),

  // https://www.sheridanbuildingmaterials.com/contact
  shop('Sheridan','BUILDING MATERIALS',3651.72,1654,-1,0,'garage','23513f','f5c155'),
  site('Coldwell Banker','PROFESSIONAL GROUP',3566,1699,west,14,19,4.8,'modern','103664','e6e2ce'),
];

// Only fill gaps on the downtown tile. Stable geometry is needed in both
// the off-thread tile builder and the main-thread physics world.
export function addSheridanStores(td) {
  if (td.tx===2 && td.tz===1)
    for (const {pts,h} of shells) td.buildings.push({pts,h,commercial:true});
}
