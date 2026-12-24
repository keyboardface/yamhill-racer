// Northeast Pacific Highway West, McMinnville. Survey positions from
// © OpenStreetMap contributors (ODbL), https://www.openstreetmap.org/#map=16/45.2274/-123.1810
// Each anchor is on a baked wall, with an outward normal toward the road or parking lot.
// Photo and tenant references
// https://www.loc8nearme.com/oregon/mcminnville/harbor-freight-tools/544034/
// https://images1.showcase.com/d2/6gHsoo58yXssjdSIH6_qRtF0f67kdYbOM_oKTTOxVjg/document.pdf
// https://www.loopnet.com/Listing/2490-NE-Highway-99w-Mcminnville-OR/16718997/
// https://millerconsultinggroup.net/wp-content/uploads/2023/11/2640-NE-HIGHWAY-99W-McMinnville-OR-97128-32124.pdf
// https://www.mapquest.com/us/oregon/safeway-304801576
// https://www.loc8nearme.com/oregon/mcminnville/winco/543947/
// https://www.loc8nearme.com/oregon/mcminnville/walmart/543935/
// https://fjellandfloors.squarespace.com/contact-us
// https://www.macnorthliquor.com/
function shop(name, sub, x, z, nx, nz, width, style, color, trim, text) {
  return { name, sub, x, z, nx, nz, width, style, color, trim, text };
}

export default [
  // Baker Creek to McDonald Lane
  shop("Oregon Express", "LAUNDRY", 19662.96, -12670.92, -0.019, 1, 5.6, "market", "#216885", "#f2d490", "#ffffff"),
  shop("Mikey's", "PIZZERIA", 19711.79, -12690.33, -0.009, 1, 11, "awning", "#8f2528", "#f8d793", "#fff5df"),
  shop("The Merri Artist", "ART SUPPLIES", 19749, -12780.69, -0.007, 1, 24, "modern", "#473e6e", "#bc553e", "#fff6cf"),
  shop("Momiji", "SUSHI BAR", 19798.72, -12719.6, 0, 1, 11, "brick", "#2a2523", "#b83829", "#fff6db"),
  shop("Nature's Pet", "MARKET", 19802.92, -12683.8, 0, -1, 13, "market", "#397958", "#d4b64c", "#ffffff"),
  shop("Taco Bell", "DRIVE THRU", 19823.53, -12730.76, -0.014, 1, 8, "modern", "#562487", "#c449b5", "#ffffff"),
  shop("Fjelland Floors", "TILE & CARPET", 19830.61, -12686.25, 0.012, -1, 17, "market", "#23455d", "#c6ab83", "#fff8e7"),
  shop("Shell", "FOOD MART", 19891.5, -12703.43, -0.261, -0.965, 12, "market", "#f8ce31", "#c83722", "#941c1a"),
  shop("Ruby's Mart", "MARKET", 19896.68, -12832.04, 1, -0.016, 13, "awning", "#963042", "#e7ac50", "#ffffff"),
  shop("GameStar", "VIDEO GAMES", 19887.41, -12762.55, 0.264, 0.965, 8.4, "modern", "#151b26", "#5b94ad", "#f7bc26"),
  shop("Papa Murphy's", "TAKE 'N' BAKE", 19896.37, -12765, 0.264, 0.965, 8.4, "market", "#b51f28", "#216041", "#ffffff"),
  shop("H&R Block", "TAX SERVICES", 19901.08, -12672.64, 1, 0.005, 14, "modern", "#155e3b", "#7ebf50", "#ffffff"),
  shop("IHOP", "PANCAKES", 19949.4, -12766.73, 0.263, 0.965, 21, "diner", "#186f9a", "#c0343c", "#ffffff"),
  shop("Kearns", "CHIROPRACTIC", 19953.99, -12688.2, -0.005, -1, 13, "brick", "#e5dcc3", "#688785", "#233d3c"),
  // McMinnville Town Center
  shop("OnPoint", "CREDIT UNION", 19963.06, -12847.9, 0.315, 0.949, 15, "modern", "#114754", "#84b835", "#ffffff"),
  shop("Planet Fitness", "GYM", 19987.53, -12853.65, 0.316, 0.949, 31, "modern", "#522479", "#fbc838", "#ffffff"),
  shop("Harbor Freight", "QUALITY TOOLS", 20018.94, -12864.1, 0.316, 0.949, 32, "garage", "#f5f1df", "#20528c", "#bd2822"),
  shop("The UPS Store", "SHIP & PRINT", 20038.01, -12878.48, 0.316, 0.949, 9, "market", "#492f20", "#ffbd28", "#ffffff"),
  shop("T-Mobile", "WIRELESS", 20048.01, -12881.81, 0.316, 0.949, 11, "modern", "#d20d75", "#f7f3f0", "#ffffff"),
  shop("Perfect Look", "HAIR SALON", 20058.96, -12885.46, 0.316, 0.949, 11, "awning", "#27414e", "#71a0a2", "#ffffff"),
  shop("Hallmark", "CARDS & GIFTS", 20068.96, -12888.79, 0.316, 0.949, 9, "brick", "#5c386d", "#d8ab58", "#fcf3da"),
  shop("McMinnville", "VISION CLINIC", 20077.53, -12891.64, 0.316, 0.949, 8, "modern", "#225379", "#c1dcdf", "#ffffff"),
  shop("Parkway", "HEALTH FOODS", 20086.11, -12894.5, 0.316, 0.949, 9, "market", "#365c32", "#deb974", "#ffffff"),
  shop("Goodwill", "STORE & DONATIONS", 20110.1, -12895.35, 0.316, 0.949, 34, "market", "#1754a3", "#eceadc", "#ffffff"),
  shop("Staples", "PRINT & MARKETING", 19993, -12717.15, -0.322, -0.947, 16, "market", "#c62028", "#edede6", "#ffffff"),
  shop("Impact", "JIU JITSU", 20052.24, -12732.99, -0.274, -0.962, 17, "modern", "#202332", "#c03234", "#ffffff"),
  shop("Dodds", "COMPUTER SERVICE", 20099.02, -12783.52, 0.014, -1, 14, "brick", "#2f5163", "#e2c19b", "#ffffff"),
  // Drive-throughs and services along NE 99W
  shop("Dutch Bros", "COFFEE", 20121.67, -12832.38, 0.301, 0.954, 4.8, "diner", "#13529a", "#d91b31", "#ffffff"),
  shop("Jimmy John's", "SANDWICHES", 20214.14, -12872.17, 0.299, 0.954, 12, "diner", "#231f21", "#b32122", "#ffffff"),
  shop("Starbucks", "COFFEE", 20248.96, -12874.8, 0.298, 0.955, 10, "awning", "#12513b", "#bca980", "#ffffff"),
  shop("Chase", "BANK", 20313.07, -12898.01, 0.322, 0.947, 15, "modern", "#183964", "#208ada", "#ffffff"),
  shop("Mac Cleaners", "LAUNDRY", 20352.28, -12775.01, -0.591, -0.807, 18, "awning", "#336178", "#8cc4be", "#ffffff"),
  shop("McDonald's", "DRIVE THRU", 20357.76, -12914.97, 0, 1, 14, "modern", "#4a4340", "#d33426", "#ffcd20"),
  shop("Wendy's", "HAMBURGERS", 20446.76, -12890.19, 0, -1, 8, "diner", "#bb2032", "#2c3031", "#ffffff"),
  shop("Yan's", "CHINESE RESTAURANT", 20507.78, -12910.48, 0.001, -1, 14, "brick", "#8d2427", "#d8b66b", "#fff0b6"),
  shop("Chuck Colvin", "FORD SERVICE CENTER", 20547.38, -12978.89, -0.002, 1, 33, "garage", "#174375", "#cad1d6", "#ffffff"),
  // 27th Street and the west end of McMinnville Plaza
  shop("Valvoline", "OIL CHANGE", 20795.41, -13124.39, 0.371, 0.928, 14, "garage", "#10447d", "#ca242b", "#ffffff"),
  shop("Meineke", "CAR CARE", 20802.01, -13076.97, 0.36, 0.933, 12, "garage", "#f7bf16", "#2e3437", "#242424"),
  shop("Super Wash", "CAR WASH", 20807.97, -13185.17, 0.083, 0.997, 7.2, "garage", "#146893", "#e69b3a", "#ffffff"),
  shop("Wingstop", "WINGS", 20838.34, -13146.52, 0.101, 0.995, 12, "market", "#176445", "#a9c2a6", "#ffffff"),
  shop("Edward Jones", "INVESTMENTS", 20851.46, -13147.85, 0.101, 0.995, 11, "brick", "#353731", "#bba465", "#f5dd8c"),
  shop("Gentle Dental", "DENTIST", 20865.09, -13149.24, 0.101, 0.995, 13, "modern", "#147e86", "#b5d3c2", "#ffffff"),
  shop("Burger King", "FLAME GRILLED", 20863.81, -13017.69, -0.276, -0.961, 13, "diner", "#fbe6bd", "#e87a2b", "#b3271b"),
  shop("HomeGoods", "HOME DECOR", 20823.88, -12958.18, -0.332, -0.943, 42, "market", "#efe3d0", "#976747", "#b9273a"),
  shop("Marshalls", "FASHION", 20889.96, -12945.92, -0.318, -0.948, 42, "market", "#184976", "#c5a07a", "#ffffff"),
  shop("Petco", "PET SUPPLIES", 20955.27, -12962.44, -0.326, -0.945, 26, "market", "#e5d7c0", "#8c6959", "#123969"),
  shop("Ross", "DRESS FOR LESS", 20983.55, -12972.19, -0.326, -0.945, 31, "market", "#155193", "#cfaa89", "#ffffff"),
  shop("Aspen Dental", "DENTIST", 20979.04, -13049.36, -0.317, -0.949, 10, "modern", "#174682", "#76bbd6", "#ffffff"),
  shop("Panda Express", "CHINESE KITCHEN", 21005.69, -13045.17, 0.946, -0.324, 12, "diner", "#b82523", "#2f2625", "#ffffff"),
  shop("Walmart", "MARKET", 20931.41, -13257.24, 0.108, 0.994, 12, "market", "#695549", "#f0b426", "#ffffff"),
  shop("Pharmacy", "WALMART", 20963, -13269.66, 0.097, 0.995, 25, "market", "#705449", "#266bb5", "#ffffff"),
  shop("Saver-E-Smoke", "VAPE SHOP", 21017.25, -13243.4, 0, 1, 10, "market", "#322e38", "#c6552f", "#ffde66"),
  shop("Great Clips", "HAIR SALON", 21030.57, -13243.4, 0, 1, 12, "modern", "#212129", "#9497a3", "#ffffff"),
  shop("Big 5", "SPORTING GOODS", 21024.15, -13143.07, 0, 1, 30, "brick", "#ae1d25", "#272b36", "#ffffff"),
  // Safeway, WinCo and the Doran Drive junction
  shop("Safeway", "FOOD & PHARMACY", 21060.96, -12997.11, -0.313, -0.95, 41, "brick", "#e6d4b4", "#97543f", "#be1d2d"),
  shop("Jack in the Box", "DRIVE THRU", 21069.29, -13160.26, -0.006, 1, 11, "diner", "#c01832", "#74453a", "#ffffff"),
  shop("KFC", "FRIED CHICKEN", 21118.11, -13094.45, -0.293, -0.956, 11, "diner", "#e6dfcd", "#c52a31", "#262321"),
  shop("WinCo Foods", "EMPLOYEE OWNED", 21118.78, -13320.28, 0.005, 1, 34, "market", "#f4f1e7", "#a3322f", "#c51e25"),
  shop("Famous Footwear", "SHOES", 21152.29, -13022, -0.312, -0.95, 19, "market", "#b92432", "#715647", "#ffffff"),
  shop("Mac North", "LIQUOR", 21167.7, -13027.06, -0.312, -0.95, 12, "brick", "#5d2e38", "#b69573", "#f4e0bc"),
  shop("Top Salon", "NAILS", 21178.42, -13034.56, -0.781, -0.625, 9, "awning", "#7e4356", "#e3b99a", "#ffffff"),
  shop("Cricket", "WIRELESS", 21185.55, -13043.47, -0.781, -0.625, 9, "modern", "#202020", "#80c64a", "#ffffff"),
  shop("Maurices", "FASHION", 21193, -13052.78, -0.781, -0.625, 10, "modern", "#28797c", "#b4e4d7", "#ffffff"),
  shop("Embold", "CREDIT UNION", 21200.76, -13062.48, -0.781, -0.625, 10, "modern", "#17385f", "#469896", "#ffffff"),
  shop("Enterprise", "RENT-A-CAR", 21208.21, -13071.79, -0.781, -0.625, 9, "market", "#147651", "#172822", "#ffffff"),
  shop("O'Reilly", "AUTO PARTS", 21179.69, -13123.09, -0.317, -0.948, 12, "garage", "#15693a", "#bd2d23", "#ffffff"),
  shop("Arby's", "ROAST BEEF", 21183.64, -13191.26, 0.31, 0.951, 18, "diner", "#f4ede1", "#793727", "#b62326"),
  shop("Chipotle", "MEXICAN GRILL", 21222.03, -13139.41, -0.329, -0.944, 9, "modern", "#472b24", "#b63327", "#ffffff"),
  shop("Wilco", "FARM STORE", 21272.28, -13242.8, -0.008, 1, 14, "garage", "#0e4d31", "#e38b28", "#ffffff"),
  shop("Mazatlan", "MEXICAN RESTAURANT", 21287.71, -13182.1, -0.308, -0.951, 21, "awning", "#9b392b", "#2a744f", "#ffe687"),
  shop("Subway", "SANDWICHES", 21357.18, -13188.74, -0.303, -0.953, 15, "market", "#087545", "#f8c01c", "#ffffff"),
];
