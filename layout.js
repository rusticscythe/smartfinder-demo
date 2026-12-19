/**
 * layout.js — พิกัดเชลฟ์ โชว์รูม กองโปรโมชัน และซอยเดินของโซนหน้าร้าน
 * ใช้ร่วมกัน 3 ที่ให้ตรงกันเสมอ: ฉาก 3 มิติ (warehouse3d.js) · กราฟทางเดิน (app.js) · ตำแหน่งสินค้า (catalog.js)
 * ไฟล์นี้ไม่มี dependency (ไม่แตะ DOM/WebGL) เพื่อให้ตรวจข้อมูลด้วย node ได้
 */
export const pad2 = (n) => String(n).padStart(2, '0');

/** ความกว้างตู้เชลฟ์ 1 ตู้ (เมตร) */
export const SHELF_BAY = 2.0;

const mkRows = (zs, stands, defs) => defs.map(([title, style], i) => ({ z: zs[i], standZ: stands[i], title, style }));

// แถวเชลฟ์ฝั่งหน้าร้าน (ทิศใต้ของทางเดินหลัก) ใช้ระยะซอยชุดเดียวกันทุกบล็อก
const SOUTH_Z = [6.2, 8.1, 8.7, 10.6, 11.2, 13.1, 13.7, 15.6];
const SOUTH_STAND = [5.35, 7.15, 9.65, 9.65, 12.15, 12.15, 14.65, 14.65];
// แถวเชลฟ์โซนกลางคลัง (ทิศเหนือของทางเดินหลัก ระหว่างเลน 2 กับเลน 3)
const MID_Z = [-4.3, -6.2, -6.8, -8.7, -9.3, -11.2, -11.8, -13.7, -14.3, -16.2];
const MID_STAND = [-5.25, -5.25, -7.75, -7.75, -10.25, -10.25, -12.75, -12.75, -15.25, -15.25];

/** บล็อกเชลฟ์ 5 ชั้น: x0 = ขอบซ้ายของตู้แรก, style = รูปแบบสินค้าบนชั้น (ดู SHELF_STYLES ใน warehouse3d.js) */
export const SHELF_BLOCKS = {
  SH: {
    x0: 35.3, bays: 8, zoneName: "Electrical · Plumbing · Hardware zone (storefront)",
    rows: mkRows(SOUTH_Z, SOUTH_STAND, [
      ["Electrical cabinets and breakers", 'breaker'],
      ["Wires and wiring equipment", 'wire'],
      ["LED bulbs and lamps", 'led'],
      ["Water pipe connectors, valves, water pumps", 'plumb'],
      ["Electrician and professional tools", 'tool'],
      ["Nuts, screws, hardware and safety", 'screw'],
      ["Gallon paint, glue and chemicals", 'paint'],
      ["Extension cord, fan, and water heater", 'appliance'],
    ]),
  },
  TG: {
    x0: -9.0, bays: 7, zoneName: "Mechanical tools zone · Agriculture",
    rows: mkRows(SOUTH_Z, SOUTH_STAND, [
      ["Drill, grinding stone, power tools", 'tool'],
      ["Hammer, wrench, screwdriver, hand tools", 'handtool'],
      ["Measuring tape, water level, cutting blade, drill bit", 'screw'],
      ["Welding cabinet, air pump, water sprayer", 'machine'],
      ["Hoe, spade, shovel, pruning shears", 'garden'],
      ["Sprayer, agricultural water pump, rubber hose", 'hose'],
      ["Fertilizer, planting soil, planting materials", 'sack'],
      ["net, slan, canvas, rope", 'roll'],
    ]),
  },
  GD: {
    x0: 20.3, bays: 3, zoneName: "Garden zone · Outdoor · Household items",
    rows: mkRows(SOUTH_Z, SOUTH_STAND, [
      ["Plant pots and garden decorations", 'pot'],
      ["Hose, nozzle, sprinkler", 'hose'],
      ["Solar field lights and decorative lights", 'led'],
      ["Trash cans and storage boxes", 'home'],
      ["Brooms, mops, cleaning equipment", 'clean'],
      ["Cleaning solution and termite exterminator", 'bottle'],
      ["Ladders, carts, moving equipment", 'machine'],
      ["Batteries, flashlights and general items", 'screw'],
    ]),
  },
  HM: {
    x0: 9.9, bays: 8, zoneName: "Appliance zone · Kitchen · Bathroom · Door",
    rows: mkRows(MID_Z, MID_STAND, [
      ["Fans and household appliances", 'appliance'],
      ["Water heater and water filter", 'appliance'],
      ["Sink, gas stove, range hood", 'machine'],
      ["Faucet, shower, bathroom accessories", 'faucet'],
      ["knobs, keys, hinges", 'lock'],
      ["Handles, drawer runners, furniture accessories", 'screw'],
      ["Shelves, cabinets and storage boxes", 'home'],
      ["Glue, silicone, tape, leak-stopping material", 'bottle'],
      ["Mosquito nets, curtains, door and window accessories", 'roll'],
      ["Decorative lamps and ceiling fans", 'led'],
    ]),
  },
};

/** โชว์รูมสุขภัณฑ์-กระเบื้อง (แผงโชว์ 2 ด้าน กว้างช่องละ 2 ม.) */
export const SHOWROOM = {
  x0: -24.2, bays: 5, zoneName: "Sanitary ware showroom tiles",
  rows: mkRows([-1.0, -4.0, -7.0, -10.0, -13.0, -16.0], [-2.5, -5.5, -8.5, -11.5, -14.5, -14.5], [
    ["Floor tiles 60×60 and granite", 'tile'],
    ["Toilet and sanitary ware", 'toilet'],
    ["Wall tiles and mosaics", 'tile'],
    ["Wash basin and bathroom counter", 'basin'],
    ["Wood pattern tiles, stone pattern tiles and SPC", 'tile'],
    ["Bathtub and shower screen", 'bath'],
  ]),
};

/** จุดกึ่งกลางหน้าตู้ + จุดยืนบนซอยเดิน ของเชลฟ์/โชว์รูม (row และ bay เริ่มนับที่ 1) */
export function shelfSpot(block, row, bay) {
  const b = block === 'TS' ? SHOWROOM : SHELF_BLOCKS[block];
  const r = b && b.rows[row - 1];
  if (!r || bay < 1 || bay > b.bays) throw new Error(`There is no shelf position. ${block}${row}-${pad2(bay)}`);
  const x = b.x0 + (bay - 0.5) * SHELF_BAY;
  return { code: `${block}${row}-${pad2(bay)}`, zoneName: b.zoneName, title: r.title, x, z: r.z, standX: x, standZ: r.standZ };
}

/** กองพาเลทสินค้าโปรโมชัน (standZ = null คือพาเลทแถวในของบล็อก ไม่มีซอยติดหน้า จึงไม่ผูกสินค้าใน catalog) */
export const PROMO_SPOTS = [];
const addPromoRow = (z, standZ, xs, types) => xs.forEach((x, i) => PROMO_SPOTS.push({
  code: `PM-${pad2(PROMO_SPOTS.length + 1)}`, x, z, standX: x, standZ, type: types[i % types.length],
}));
const cols = (x0, step, n) => Array.from({ length: n }, (_, i) => Math.round((x0 + i * step) * 100) / 100);
// ลานโปรโมชันกลางคลัง (ติดทางเดินหลัก)
addPromoRow(-0.6, -1.8, cols(10.2, 1.35, 12), ['paint', 'paint', 'tile', 'tile', 'cement', 'cement', 'tilefix', 'tilefix', 'sanitary', 'sanitary', 'mixed', 'mixed']);
addPromoRow(-3.0, -1.8, cols(10.2, 1.35, 12), ['mixed', 'mixed', 'sanitary', 'sanitary', 'mortar', 'mortar', 'cement', 'cement', 'tile', 'tile', 'paint', 'paint']);
// ลานโปรโมชันข้างทางเข้าลูกค้า
addPromoRow(6.25, 5.35, cols(10.0, 1.3, 6), ['paint', 'paint', 'mixed', 'mixed', 'tile', 'tile']);
addPromoRow(8.4, 7.15, cols(10.0, 1.3, 6), ['tilefix', 'tilefix', 'sanitary', 'sanitary', 'mixed', 'mixed']);
addPromoRow(10.9, 12.15, cols(10.0, 1.3, 6), ['cement', 'cement', 'mortar', 'mortar', 'paint', 'paint']);
addPromoRow(13.4, 12.15, cols(10.0, 1.3, 4), ['tile', 'tile', 'sanitary', 'sanitary']);
addPromoRow(14.6, null, cols(10.0, 1.3, 4), ['tile', 'tile', 'sanitary', 'sanitary']);
addPromoRow(15.8, null, cols(10.0, 1.3, 4), ['mixed', 'mixed', 'paint', 'paint']);
// หัวซอยเชลฟ์ไฟฟ้า (ระหว่างเลน 3 กับเชลฟ์ SH)
addPromoRow(6.25, 5.35, [31.5, 32.8], ['mixed']);
addPromoRow(8.4, 7.15, [31.5, 32.8], ['paint']);
addPromoRow(10.9, 9.65, [31.5, 32.8], ['sanitary']);
addPromoRow(13.4, 12.15, [31.5, 32.8], ['tile']);
addPromoRow(15.75, 14.65, [31.5, 32.8], ['mixed']);

export const PROMO_BY_CODE = new Map(PROMO_SPOTS.map((s) => [s.code, s]));

/** ซอยเดินเท้าของโซนเชลฟ์/โชว์รูม/โปรโมชัน — แต่ละรายการคือ [x1, z1, x2, z2] */
export const SHELF_WALK_SEGMENTS = [
  // ซอยเชลฟ์หน้าร้านยาวตลอดแนว: เครื่องมือช่าง-เกษตร → โปรโมชัน → ทางเข้า → สวน → ไฟฟ้า-ประปา
  ...[5.35, 7.15, 9.65, 12.15].map((z) => [-11.2, z, 52.15, z]),
  [-11.2, 14.65, 7.2, 14.65],
  // ซอยลานโปรโมชัน + เชลฟ์เครื่องใช้ไฟฟ้า-ครัว-ห้องน้ำ (ระหว่างเลน 2 กับเลน 3)
  ...[-1.8, -5.25, -7.75, -10.25, -12.75, -15.25].map((z) => [7.2, z, 28.6, z]),
  // ซอยโชว์รูมสุขภัณฑ์-กระเบื้อง (ต่อจากทางเดินเลียบกองพื้น x = -12.6)
  ...[-2.5, -5.5, -8.5, -11.5, -14.5].map((z) => [-24.6, z, -12.6, z]),
];
