// SW Baker and the Booth Bend shopping centers. Locations from OpenStreetMap
// contributors, https://www.openstreetmap.org/#map=16/45.198/-123.215
// Photos: https://www.radtron.studio/archive/tommys-bicycle-shop
// https://alfshomemadeicecreamburgers.shop/ and https://www.loc8nearme.com/oregon/mcminnville/roths-fresh-markets/2397859/
const shop=(name,sub,x,z,nx,nz,style,color,trim,text='#fffaf0',width)=>
  ({name,sub,x,z,nx,nz,style,color:'#'+color,trim:'#'+trim,text,width});
export default [
  shop("Tommy’s Bicycle Shop","McMINNVILLE  •  EST. 1949",19085,-10841,1,0,'garage','005563','acd7c6','#ffda88'),
  shop('Walgreens','PHARMACY',19000,-10447,-.95,-.32,'modern','a91c32','f0e7d4'),
  shop('Gallery at Ten Oaks','FINE ART',18814,-10242,.8,.7,'awning','4a4432','d9bc87'),
  shop('El Primo','MEXICAN FOOD',18785,-10210,0,1,'awning','8d2421','ffc846'),
  shop('7-ELEVEN','',18717.5,-10158,1,0,'market','006c52','f77720'),
  shop('Chevron','FOOD MART',18564,-9952,.33,.93,'modern','005189','e53339'),
  shop("Alf’s","HOMEMADE ICE CREAM  •  BURGERS",18544,-9845,-.84,-.54,'diner','b92c21','ffdea3','#fff3cd',19),
  shop("ROTH’S",'FRESH MARKETS',18276,-9597,0,1,'market','1a533c','d9c194'),
  shop('SNAP FITNESS','24 / 7',18542,-9613,-1,0,'modern','b51e2b','313438'),
  shop('The Yogurt Shop','FROZEN YOGURT',18541.5,-9602,-1,0,'awning','932a55','d3e690'),
  shop('AT&T','',18541,-9591,-1,0,'modern','006eab','f6f6f6'),
  shop("ODD MOE’S",'PIZZA',18537,-9577,-.86,-.52,'brick','722017','e9ae39','#fff3c3',13),
  shop('DUTCH BROS','COFFEE',18320,-9562,.5,-.86,'modern','00578f','ed4547'),
  shop('BI-MART','EMPLOYEE OWNED',18194,-9517,0,1,'market','b2212c','f1ddac'),
  shop('us bank','',18516,-9539,-.86,-.52,'modern','133d77','d41c35'),
  shop('Albertsons','',18506,-9525,-.86,-.52,'market','005795','f3e8d3'),
  shop('Sav-on','PHARMACY',18489,-9502,-.86,-.52,'modern','b42431','f9edda'),
  shop('Jacksons','FOOD STORES',18111,-9237,.3,.9,'market','9b191e','ffc637'),
  shop('Shell','',18114,-9231,.87,.5,'modern','ffce16','c82822','#ad1514'),
  shop('Motel 6','OFFICE',18077,-9140,1,0,'modern','075398','e13826'),
  shop('TACO DEL MAR','BAJA STYLE',18033,-9115,.5,.85,'awning','007e83','ffb83b'),
  shop('SUBWAY','',18015,-9108,.25,.96,'modern','00683e','ffca21'),
  shop("Carl’s Jr.",'',17957,-9102,.68,.72,'diner','bb1b2b','ffc826'),
  shop('BURGER KING','',18106,-9074,.54,.86,'diner','ae2218','efa249'),
  shop('Hometown Dental','',18112,-9004,1,0,'modern','326871','f3e9d6'),
  shop("LOWE’S",'HOME IMPROVEMENT',17940,-8964,-.09,-1,'market','153e74','efefef')
];
