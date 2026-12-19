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
    x0: 35.3, bays: 8, zoneName: "电气·管道·五金专区（店面）",
    rows: mkRows(SOUTH_Z, SOUTH_STAND, [
      ["电气柜和断路器", 'breaker'],
      ["电线和接线设备", 'wire'],
      ["LED 灯泡和灯", 'led'],
      ["水管接头、阀门、水泵", 'plumb'],
      ["电工和专业工具", 'tool'],
      ["螺母、螺钉、硬件和安全", 'screw'],
      ["加仑油漆、胶水和化学品", 'paint'],
      ["延长线、风扇和热水器", 'appliance'],
    ]),
  },
  TG: {
    x0: -9.0, bays: 7, zoneName: "机械工具专区·农业",
    rows: mkRows(SOUTH_Z, SOUTH_STAND, [
      ["钻头、磨石、电动工具", 'tool'],
      ["锤子、扳手、螺丝刀、手动工具", 'handtool'],
      ["卷尺、水位、切割刀片、钻头", 'screw'],
      ["焊接柜、气泵、喷水器", 'machine'],
      ["锄头、铁锹、铲子、修枝剪", 'garden'],
      ["喷雾器、农用水泵、胶管", 'hose'],
      ["肥料、种植土、种植材料", 'sack'],
      ["网、slan、帆布、绳子", 'roll'],
    ]),
  },
  GD: {
    x0: 20.3, bays: 3, zoneName: "花园区·户外·家居用品",
    rows: mkRows(SOUTH_Z, SOUTH_STAND, [
      ["花盆和花园装饰品", 'pot'],
      ["软管、喷嘴、喷头", 'hose'],
      ["太阳能场灯和装饰灯", 'led'],
      ["垃圾桶和储物箱", 'home'],
      ["扫帚、拖把、清洁设备", 'clean'],
      ["清洁液和灭蚁剂", 'bottle'],
      ["梯子、手推车、移动设备", 'machine'],
      ["电池、手电筒和一般物品", 'screw'],
    ]),
  },
  HM: {
    x0: 9.9, bays: 8, zoneName: "家电区·厨房·卫生间·门",
    rows: mkRows(MID_Z, MID_STAND, [
      ["风扇及家用电器", 'appliance'],
      ["热水器和水过滤器", 'appliance'],
      ["水槽、煤气灶、抽油烟机", 'machine'],
      ["水龙头、花洒、卫浴挂件", 'faucet'],
      ["旋钮、钥匙、铰链", 'lock'],
      ["把手、抽屉滑轨、家具配件", 'screw'],
      ["架子、橱柜和储物箱", 'home'],
      ["胶水、硅胶、胶带、止漏材料", 'bottle'],
      ["蚊帐、窗帘、门窗配件", 'roll'],
      ["装饰灯和吊扇", 'led'],
    ]),
  },
};

/** โชว์รูมสุขภัณฑ์-กระเบื้อง (แผงโชว์ 2 ด้าน กว้างช่องละ 2 ม.) */
export const SHOWROOM = {
  x0: -24.2, bays: 5, zoneName: "卫浴展厅瓷砖",
  rows: mkRows([-1.0, -4.0, -7.0, -10.0, -13.0, -16.0], [-2.5, -5.5, -8.5, -11.5, -14.5, -14.5], [
    ["地砖60×60和花岗岩", 'tile'],
    ["卫生间及卫生洁具", 'toilet'],
    ["墙砖和马赛克", 'tile'],
    ["洗脸盆和浴室柜台", 'basin'],
    ["木纹砖、石纹砖、SPC", 'tile'],
    ["浴缸和淋浴屏", 'bath'],
  ]),
};

/** จุดกึ่งกลางหน้าตู้ + จุดยืนบนซอยเดิน ของเชลฟ์/โชว์รูม (row และ bay เริ่มนับที่ 1) */
export function shelfSpot(block, row, bay) {
  const b = block === 'TS' ? SHOWROOM : SHELF_BLOCKS[block];
  const r = b && b.rows[row - 1];
  if (!r || bay < 1 || bay > b.bays) throw new Error(`没有货架位置。 ${block}${row}-${pad2(bay)}`);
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
