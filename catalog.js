/**
 * catalog.js — ฐานข้อมูลสินค้าตัวอย่างร้านวัสดุก่อสร้าง ไฟฟ้า ประปา ฮาร์ดแวร์ครบวงจร
 * ราคาทั้งหมดเก็บและคำนวณเป็นหน่วย "สตางค์" (จำนวนเต็ม integer) เท่านั้น ห้ามใช้ binary float คำนวณเงิน
 * สินค้า 2,000 รายการ = ชุดแรกที่เขียนมือ + ชุดที่สุ่มสร้างจาก template ตามตำแหน่งจริงใน layout.js (เชลฟ์ โชว์รูม แร็คพาเลท กองโปรโมชัน)
 */
import { pad2, SHELF_BLOCKS, SHOWROOM, PROMO_SPOTS, shelfSpot } from './layout.js';
import { SHELF_TEMPLATES, SHOWROOM_TEMPLATES, RACK_TEMPLATES } from './catalog.templates.js';

export const CATEGORIES = [
  { id: 'all',    name: "All",               short: "All",       color: '#2563eb', badge: 'bg-blue-50 text-blue-700 border-blue-200',     icon: '📦' },
  { id: 'elec',   name: "Electrical · breakers · switches", short: "Electrical",  color: '#f59e0b', badge: 'bg-amber-50 text-amber-700 border-amber-200',   icon: '⚡' },
  { id: 'wire',   name: "Wires · conduits",     short: "Wires & conduit",   color: '#eab308', badge: 'bg-yellow-50 text-yellow-800 border-yellow-200', icon: '🔌' },
  { id: 'light',  name: "Lamps · lighting · solar",    short: "Lighting · LED",  color: '#06b6d4', badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',     icon: '💡' },
  { id: 'plumb',  name: "Plumbing · pipes · pumps · tanks",   short: "Plumbing & pumps", color: '#0284c7', badge: 'bg-sky-50 text-sky-700 border-sky-200',        icon: '🚰' },
  { id: 'cement', name: "Cement · tile adhesive · bricks",     short: "Cement & bricks",       color: '#dc2626', badge: 'bg-rose-50 text-rose-700 border-rose-200',      icon: '🧱' },
  { id: 'steel',  name: "Steel · roofing · boards",  short: "Steel & roofing",  color: '#475569', badge: 'bg-slate-100 text-slate-700 border-slate-300',  icon: '🏗️' },
  { id: 'paint',  name: "Paint · waterproofing",    short: "Paint & chemicals",  color: '#9333ea', badge: 'bg-purple-50 text-purple-700 border-purple-200', icon: '🪣' },
  { id: 'tile',   name: "Tiles · bathroom fittings", short: "Tiles & bathroom", color: '#0d9488', badge: 'bg-teal-50 text-teal-700 border-teal-200', icon: '🚿' },
  { id: 'tool',   name: "Tools · screws · hardware", short: "Tools & screws", color: '#ea580c', badge: 'bg-orange-50 text-orange-700 border-orange-200', icon: '🔧' },
  { id: 'garden', name: "Garden · outdoor",      short: "Garden",    color: '#65a30d', badge: 'bg-lime-50 text-lime-700 border-lime-200',     icon: '🌱' },
  { id: 'home',   name: "Appliances · home", short: "Home & living", color: '#db2777', badge: 'bg-pink-50 text-pink-700 border-pink-200', icon: '🏠' },
  { id: 'safety', name: "Safety · store supplies",      short: "Safety & misc", color: '#16a34a', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: '🦺' },
];

export const CAT_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

/** แปลงจำนวนเต็มสตางค์เป็นข้อความเงินบาท (ไม่ใช้ float) */
export function formatSatang(satang) {
  const n = BigInt(Math.round(Number(satang || 0)));
  const neg = n < 0n ? '-' : '';
  const abs = n < 0n ? -n : n;
  const baht = abs / 100n;
  const st = abs % 100n;
  const bahtStr = baht.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (st === 0n) return `${neg}฿${bahtStr}`;
  return `${neg}฿${bahtStr}.${st.toString().padStart(2, '0')}`;
}

const SHELF_LEVEL_TXT = {
  1: "Shelf 1 · bottom (self-pick)",
  2: "Shelf 2 · waist height (easy pick)",
  3: "Shelf 3 · eye level (easy pick)",
  4: "Shelf 4 · shoulder height (self-pick)",
  5: "Shelf 5 · top (ladder needed)",
};

/** สร้างข้อมูลตำแหน่งบนเชลฟ์ 5 ชั้น (block = SH/TG/GD/HM · พิกัดมาจาก layout.js ชุดเดียวกับฉาก 3 มิติ) */
function shelfLoc(block, row, bay, level = 3, stock = 40) {
  const spot = shelfSpot(block, row, bay);
  return {
    kind: 'shelf',
    code: spot.code,
    zoneName: spot.zoneName,
    aisleLabel: `Shelf ${block}${row} · ${spot.title} · bay ${bay}`,
    levelLabel: SHELF_LEVEL_TXT[level] || SHELF_LEVEL_TXT[3],
    selfPick: true,
    stock,
    x: spot.x,
    y: 0.12 + (level - 1) * 0.46 + 0.2,
    z: spot.z,
    standX: spot.standX,
    standZ: spot.standZ,
  };
}
const sh = (row, bay, level, stock) => shelfLoc('SH', row, bay, level, stock);

/** สร้างข้อมูลตำแหน่งแผงโชว์สุขภัณฑ์-กระเบื้อง (ของชิ้นใหญ่: เลือกแบบที่โชว์รูมแล้วให้พนักงานจัดสินค้า) */
function ts(row, bay, stock = 20) {
  const spot = shelfSpot('TS', row, bay);
  return {
    kind: 'showroom',
    code: spot.code,
    zoneName: spot.zoneName,
    aisleLabel: `TS showroom${row} · ${spot.title} · Channel ${bay}`,
    levelLabel: "Showcase products (Choose a design here then have the employees arrange the products for you)",
    selfPick: false,
    stock,
    x: spot.x,
    y: 1.0,
    z: spot.z,
    standX: spot.standX,
    standZ: spot.standZ,
  };
}

/** สร้างข้อมูลตำแหน่งกองพาเลทสินค้าโปรโมชัน */
function promoLoc(spot, stock = 60) {
  return {
    kind: 'promo',
    code: spot.code,
    zoneName: "promotional merchandise yard",
    aisleLabel: `Promotional product division ${spot.code}`,
    levelLabel: "Stack of pallets on the floor (you can pick them up yourself)",
    selfPick: true,
    stock,
    x: spot.x,
    y: 0.9,
    z: spot.z,
    standX: spot.standX,
    standZ: spot.standZ,
  };
}

// จำนวนตู้ (bay) ต่อแร็คของแต่ละช่องทางเดิน — ตรงกับ addAisle() ใน warehouse3d.js (1 ตู้ = 2 ช่อง × 3 ระดับ)
const RACK_BAYS = Object.fromEntries([...'ABCDEFGH'].map((k) => [k, 4]).concat([...'JKLMNPQRSTUV'].map((k) => [k, 5])));

/** สร้างข้อมูลตำแหน่งบนชั้นวางพาเลท Selective Rack (พิกัดจริงถูก bind ซ้ำจาก slotById ตอนบูตฉาก) */
function rk(slotId, cargoType = 'mixed', stock = 120) {
  return {
    kind: 'rack',
    slotId,
    cargoType,
    code: slotId,
    zoneName: `Pallet rack zone row ${slotId.slice(0, 2)}`,
    aisleLabel: `aisle ${slotId[0]} · Channel ${slotId}`,
    levelLabel: "pallet rack",
    selfPick: true,
    stock,
    x: 0,
    y: 0.6,
    z: 0,
    standX: 0,
    standZ: 0,
  };
}

/** สร้างข้อมูลตำแหน่งโซนท่อ เหล็กรูปพรรณ แผ่นบอร์ด หลังคา ถังน้ำ */
function yd(code, aisleLabel, levelLabel, x, y, z, standX, standZ, stock = 85, selfPick = true) {
  return {
    kind: 'yard',
    code,
    zoneName: "Pipe, structural steel, and roof zones",
    aisleLabel,
    levelLabel,
    selfPick,
    stock,
    x,
    y,
    z,
    standX,
    standZ,
  };
}

/** สร้างข้อมูลตำแหน่งโซนของยาว (เหล็กเส้น / ท่อเมนใหญ่) */
function lg(code, aisleLabel, x, z, stock = 60) {
  return {
    kind: 'long',
    code,
    zoneName: "Large rebar and pipe zone",
    aisleLabel,
    levelLabel: "Placed on a wooden cushion on the floor of the warehouse. (Notify the cutting/lifting staff)",
    selfPick: false,
    stock,
    x,
    y: 0.35,
    z,
    standX: -12.6,
    standZ: z,
  };
}

/** สร้างข้อมูลตำแหน่งโซนกองเก็บพื้น (ปูน/อิฐ/กระเบื้องยกล็อต) */
function bk(code, aisleLabel, x, z, standZ, stock = 240) {
  return {
    kind: 'bulk',
    code,
    zoneName: "Floor storage zone (Heavy products, whole lot)",
    aisleLabel,
    levelLabel: "Stack of pallets on the floor (Can be picked up in bags/pieces · Bring the whole pallet to the staff to arrange for you)",
    selfPick: true,
    stock,
    x,
    y: 0.65,
    z,
    standX: -12.6,
    standZ,
  };
}

// รายการสินค้าชุดแรก (เขียนมือ) ครอบคลุมวัสดุก่อสร้าง ไฟฟ้า ประปา เหล็ก สี กระเบื้อง เครื่องมือช่าง
const RAW_PRODUCTS = [
  // ==================== 1. ไฟฟ้า·เบรกเกอร์·สวิตช์ (22 รายการ) ====================
  ['EL-001', 'elec', "Consumer unit, 6-way, with 32A RCBO main", 'Schneider', "unit", 289000, "Electrical cabinet, main cabinet, load cabinet, consumer, suction proof 32a", [sh(1, 1, 3, 18), rk('J1-02', 'mixed', 40)]],
  ['EL-002', 'elec', "Consumer unit, 10-way, with 50A RCBO main", 'Schneider', "unit", 365000, "Electrical cabinet, main consumer cabinet, 10 channels, suction protection, 50a, two-story house", [sh(1, 1, 2, 14), rk('J1-04', 'mixed', 36)]],
  ['EL-003', 'elec', "Consumer unit, 14-way, with 63A breaker main", 'Schneider', "unit", 429000, "Large electrical cabinet, consumer cabinet, 14 channels, 63a", [sh(1, 1, 1, 9), rk('J1-12', 'mixed', 24)]],
  ['EL-004', 'elec', "Consumer unit, 6-way, value model, TIS certified", 'Chang', "unit", 115000, "Elephant light cabinet, Elephant main cabinet, 6 channels, economical price", [sh(1, 2, 3, 28), rk('J1-06', 'mixed', 60)]],
  ['EL-005', 'elec', "MCB branch breaker, 1P 10A (lighting)", 'Schneider', "pc", 16500, "Sub-circuit, sub-circuit breaker, 10a, lighting, power cut", [sh(1, 2, 4, 95)]],
  ['EL-006', 'elec', "MCB branch breaker, 1P 16A (general sockets)", 'Schneider', "pc", 16500, "Sub-unit, circuit breaker 16a, socket", [sh(1, 2, 4, 120)]],
  ['EL-007', 'elec', "MCB branch breaker, 1P 20A (AC / kitchen)", 'Schneider', "pc", 17500, "Sub-unit, circuit breaker 20a, air conditioner", [sh(1, 3, 4, 110)]],
  ['EL-008', 'elec', "MCB branch breaker, 1P 32A (water heater)", 'Schneider', "pc", 18500, "Sub-unit, circuit breaker 32a, warm water", [sh(1, 3, 4, 85)]],
  ['EL-009', 'elec', "RCBO safety breaker, 1P 32A 30mA (water-heater protection)", 'Panasonic', "pc", 89000, "Vacuum protection, safety breaker, rcbo, warm water, cut off electrical leakage", [sh(1, 3, 3, 34)]],
  ['EL-010', 'elec', "Safety breaker, 2P 30A, black (AC / pump)", 'Panasonic', "pc", 21500, "Black circuit breaker, floating circuit breaker, air circuit breaker 30a HB", [sh(1, 3, 2, 72)]],
  ['EL-011', 'elec', "One-way light switch, Wide Series, white", 'Panasonic', "pc", 4200, "light on off switch One-way switch WEG5001K Pana", [sh(1, 4, 3, 240), rk('J2-01', 'mixed', 500)]],
  ['EL-012', 'elec', "Two-way light switch (stair), Wide Series, white", 'Panasonic', "pc", 6800, "Two-way switch, Stair switch WEG5002K", [sh(1, 4, 3, 130)]],
  ['EL-013', 'elec', "Double socket with 3-pin ground, safety curtain model, white", 'Panasonic', "set", 13500, "Power plug, embedded plug, double socket, double ground plug WEG15929", [sh(1, 4, 2, 190), rk('J2-03', 'mixed', 400)]],
  ['EL-014', 'elec', "3-compartment plastic mask, Wide Series, white", 'Panasonic', "pc", 2800, "Switch cover, plug cover, 3-slot cover WEG6803", [sh(1, 5, 3, 310)]],
  ['EL-015', 'elec', "Plastic waterproof mask with cover IP55 (attached externally)", 'Panasonic', "pc", 14500, "Waterproof cover, rain mask, outdoor plug", [sh(1, 5, 2, 65)]],
  ['EL-016', 'elec', "Plastic floating block, 2x4 inches, white, for attaching switches/plugs.", 'Nano', "pc", 1800, "Floating box, floating box 2x4 Nano", [sh(1, 5, 1, 280)]],
  ['EL-017', 'elec', "Zinc plated steel wall embedded block 2x4 inches (handy box)", 'SEC', "pc", 2200, "Embedded box, steel block, cement embedded 2x4", [sh(1, 6, 1, 320)]],
  ['EL-018', 'elec', "Shockproof field trailer plug, 4 sockets, VCT cable, 10 meters long.", 'Toshino', "set", 69000, "Trailer plug, three-prong plug, mechanic plug, wire wheel", [sh(1, 6, 3, 42)]],
  ['EL-019', 'elec', "Field wire storage wheel, 4 sockets, VCT cable 2x1.5, length 30 meters.", 'NPV', "reel", 129000, "Electrical cable roll, electric cable wheel, field plug 30m", [sh(1, 6, 2, 20)]],
  ['EL-020', 'elec', "Premium grade vinyl electrical tape, Temflex Plus model.", '3M', "roll", 3500, "Black tape, electrical tape, 3M, shockproof", [sh(1, 7, 3, 350)]],
  ['EL-021', 'elec', "5/8-inch plated copper ground rod, 1.8 meters long, with clamp", 'KJL', "set", 24500, "Ground stake, ground rod, ground wire, leakage protection", [sh(1, 7, 1, 48)]],
  ['EL-022', 'elec', "Wall-mounted waterproof steel cabinet no. 2 (35x50x20 cm.) IP65", 'KJL', "pc", 98000, "Steel cabinet, outdoor electrical cabinet, waterproof control cabinet", [sh(1, 8, 2, 16), rk('J2-05', 'mixed', 30)]],

  // ==================== 2. สายไฟ·ท่อร้อยสายไฟ (18 รายการ) ====================
  ['WR-001', 'wire', "VAF electrical wire 2x1.5 sq. mm. (100 meters per coil) new TIS.", 'Yazaki', "coil (100 m)", 138000, "Flat wire, house wire, VAF, vaf 2x1.5, lighting, Yazaki", [sh(2, 1, 2, 32), rk('K1-02', 'mixed', 80)]],
  ['WR-002', 'wire', "VAF cable 2×2.5 mm² (100 m coil), new TIS standard", 'Yazaki', "coil (100 m)", 209000, "Flat wire, vaf plug wire, 2x2.5, Yazaki, with hair clips", [sh(2, 1, 1, 28), rk('K1-04', 'mixed', 90)]],
  ['WR-003', 'wire', "Electrical wire VAF-G 2x2.5/1.5 with ground wire (100 meters per coil)", 'Bangkok Cable', "coil (100 m)", 275000, "Electrical wire with ground vaf-g Bangkok wire 2x2.5", [sh(2, 2, 1, 22), rk('K1-06', 'mixed', 60)]],
  ['WR-004', 'wire', "Single core wire THW (IEC01) 1x1.5 sq.mm., black/blue (100 m.)", 'Yazaki', "coil (100 m)", 69500, "Single cable, conduit cable thw iec01 1.5", [sh(2, 2, 3, 55), rk('K1-08', 'mixed', 120)]],
  ['WR-005', 'wire', "Single core wire THW (IEC01) 1x2.5 sq.mm., black/brown (100 m.)", 'Yazaki', "coil (100 m)", 108000, "Single cable, conduit cable thw iec01 2.5", [sh(2, 3, 3, 64), rk('K1-10', 'mixed', 140)]],
  ['WR-006', 'wire', "Single core wire THW (IEC01) 1x4 sq.mm. for air conditioner/hot water (100 m.)", 'Bangkok Cable', "coil (100 m)", 169000, "Main air line, warm water line thw 4 1x4", [sh(2, 3, 2, 35), rk('K2-02', 'mixed', 75)]],
  ['WR-007', 'wire', "Single core wire THW (IEC01) 1x6 sq.mm. sub main cable (100 m.)", 'Bangkok Cable', "coil (100 m)", 248000, "Main cable thw 6 1x6", [sh(2, 4, 2, 20)]],
  ['WR-008', 'wire', "Single core wire THW 1x1.5 green with yellow stripes (ground wire 100 m.)", 'Yazaki', "coil (100 m)", 69500, "Ground wire ground wire green yellow thw", [sh(2, 4, 3, 45)]],
  ['WR-009', 'wire', "Black round wire VCT 2x1.5 sq.mm., runs outside/machines (100 m.)", 'Phelps Dodge', "coil (100 m)", 219000, "Black round cable, soft cable, vct 2x1.5, moisture proof", [sh(2, 5, 1, 18), rk('K2-04', 'mixed', 40)]],
  ['WR-010', 'wire', "Black round wire VCT 2x2.5 sq. mm., moisture resistant (divided/cut/lifted 100 m.)", 'Phelps Dodge', "coil (100 m)", 325000, "Black round cable vct 2x2.5 water pump spotlight", [sh(2, 5, 2, 15)]],
  ['WR-011', 'wire', "Internet LAN cable CAT6 UTP inside the building (box 305 meters)", 'LINK', "box (305 m)", 349000, "LAN cable, internet cable, CCTV camera cat6 utp link", [sh(2, 6, 2, 24)]],
  ['WR-012', 'wire', "TV/CCTV antenna cable RG6 shielded 95% (coil 100 meters)", 'LINK', "coil (100 m)", 89000, "Camera cable, satellite dish cable, rg6 cctv", [sh(2, 6, 3, 30)]],
  ['WR-013', 'wire', "Yellow uPVC electrical conduit, size 3/8 inches (3 hun), length 4 meters.", 'SCG', "length (4 m)", 3800, "Yellow pipe, 3 inch electrical pipe, electrical wiring", [yd('PS-C1-04', "Northern pipe rack · Yellow light pipe compartment", "Level 2 pipe shelf (pull out front)", 38.5, 1.35, -13.9, 38.5, -11.6, 320)]],
  ['WR-014', 'wire', "uPVC conduit, yellow, 1/2-inch (4 hun), 4 m length", 'SCG', "length (4 m)", 4900, "Yellow pipe, 4-inch, half-inch electrical pipe, electrical wiring", [yd('PS-C1-05', "Northern pipe rack · 4-inch yellow light pipe slot", "Level 1 pipe shelf (easy to pick up)", 40.5, 0.7, -13.9, 40.5, -11.6, 450)]],
  ['WR-015', 'wire', "White uPVC electrical conduit, size 1/2 inch (4 hun), length 2.92 meters.", 'Haco', "length", 5500, "White pipe, light pipe showing loft style, 4 hun", [yd('PS-C1-06', "Northern pipe rack · White pipe channel", "Level 2 pipe rack", 42.5, 1.35, -13.9, 42.5, -11.6, 210)]],
  ['WR-016', 'wire', "Steel pipe for EMT wiring, size 1/2 inch, length 3.05 meters.", 'Panasonic', "length", 14800, "Steel pipe, EMT pipe, emt factory electrical conduit", [yd('PS-C2-01', "Southern pipe rack · EMT steel pipe channel", "Level 2 pipe rack", 33.5, 1.35, -9.3, 33.5, -11.6, 160)]],
  ['WR-017', 'wire', "White plastic wire storage rack With adhesive tape on the back, size 25x16 mm. (2 m.)", 'Pri', "length (2 m)", 3900, "Electrical rails, Y-duct rails, store electrical wires on the wall.", [sh(2, 7, 3, 140)]],
  ['WR-018', 'wire', "1/2 inch yellow plastic flexible pipe (50 meter roll) + claw clip", 'Nano', "roll (50 m)", 26500, "Flexible pipe, corrugated pipe, bendable, ceiling electrical conduit.", [sh(2, 8, 2, 46)]],

  // ==================== 3. หลอดไฟ·โคมไฟ·โซลาร์ (16 รายการ) ====================
  ['LT-001', 'light', "LED Bulb 9W, E27 screw socket, white light, Daylight", 'Philips', "pc", 6500, "Round light bulb, LED bulb, white light, screw terminal, 9 watts", [sh(3, 1, 3, 280), rk('L1-02', 'mixed', 600)]],
  ['LT-002', 'light', "LED Bulb 9W, E27 screw socket, soft light, Warm White", 'Philips', "pc", 6500, "Orange light bulb, warm light, 9w, bedroom", [sh(3, 1, 2, 180)]],
  ['LT-003', 'light', "LED Bulb 13W, extra bright, E27 socket, white light", 'Philips', "pc", 9900, "Very bright bulb, 13w, screw socket.", [sh(3, 2, 3, 160)]],
  ['LT-004', 'light', "Long tube LED Tube T8 18W (120 cm.), white light, single head light.", 'EVE', "pc", 8900, "Long neon tube, long tube 18w t8 LED", [sh(3, 2, 1, 220), rk('L1-04', 'mixed', 400)]],
  ['LT-005', 'light', "Ready-made light rail set: LED T8 Set 18W, length 120 cm., ready to install.", 'LAMPTAN', "set", 13900, "Neon track set, LED track with track legs 18w", [sh(3, 3, 1, 150), rk('L1-06', 'mixed', 300)]],
  ['LT-006', 'light', "Recessed downlight, LED Panel, round, 9W, size 4 inches, white light.", 'EVE', "fixture", 10500, "Downlight, recessed ceiling lamp, round panel, 4 inches, 9w", [sh(3, 3, 3, 190)]],
  ['LT-007', 'light', "Recessed LED downlight, round, 15W, 6-inch, cool white", 'EVE', "fixture", 14900, "Downlight 6 inches 15w embedded in ceiling", [sh(3, 4, 3, 175), rk('L1-08', 'mixed', 360)]],
  ['LT-008', 'light', "Round bun ceiling lamp LED 24W, can change 3 lights in one lamp.", 'LAMPTAN', "fixture", 39900, "Steamed bun lamp, ceiling lamp 24w, 3 lights", [sh(3, 4, 2, 68)]],
  ['LT-009', 'light', "IP65 waterproof and dustproof lamp with 2x18W LED T8 bulbs (garage/warehouse)", 'BEC', "set", 59000, "Waterproof lamp, factory lamp, dustproof lamp, pair, ip65", [sh(3, 5, 2, 42), rk('L2-02', 'mixed', 90)]],
  ['LT-010', 'light', "Spotlight floodlight LED 50W white light, waterproof IP65, illuminate signs/parking lot", 'EVE', "fixture", 45000, "Spotlight, floodlight, field light 50w, rainproof", [sh(3, 5, 3, 54)]],
  ['LT-011', 'light', "100W LED floodlight, white light, high brightness, IP65", 'EVE', "fixture", 79000, "Large spotlight 100w for viewing warehouses, fields", [sh(3, 6, 3, 38)]],
  ['LT-012', 'light', "Factory/Warehouse Highbay Lamp UFO LED Highbay 150W", 'Philips', "fixture", 189000, "Factory lamp, warehouse lamp, high bay ufo 150w", [sh(3, 6, 1, 22), rk('L2-04', 'mixed', 48)]],
  ['LT-013', 'light', "All-in-One 120W solar cell street lamp with remote and mounting bracket", 'LAMPTAN', "set", 99000, "Solar cell lights, solar street lights, do not use house power, turn on and off by themselves.", [sh(3, 7, 2, 45), rk('L2-06', 'mixed', 80)]],
  ['LT-014', 'light', "Solar cell spotlight, separate panel, 200W, cable length 5 meters, battery lasts until morning.", 'MODI', "set", 119000, "Solar cell spotlight solar light 200w", [sh(3, 7, 3, 50)]],
  ['LT-015', 'light', "Emergency light, automatic backup power when power goes out, 2 LED lamp heads (TIS)", 'SUNNY', "unit", 165000, "Emergency lights, backup power, Sunny, commercial buildings, factories", [sh(3, 8, 2, 26), rk('L2-08', 'mixed', 40)]],
  ['LT-016', 'light', "LED Strip Ribbon Light 220V, waterproof, warm white light (roll 10 meters)", 'BEC', "roll (10 m)", 49000, "Strip lights, concealed ceiling lights, decorative lights, led strip", [sh(3, 8, 3, 60)]],

  // ==================== 4. ประปา·ท่อ·ปั๊ม·ถังน้ำ (20 รายการ) ====================
  ['PL-001', 'plumb', "Blue PVC water pipe, class 13.5, size 1/2 inch (4 hun), length 4 m.", "Thai water pipe", "length (4 m)", 6800, "Blue pipe, water pipe, water pipe, 4 hun, half inch 13.5", [yd('PS-C1-01', "Northern pipe rack · 4-inch plumbing pipe channel", "Level 1 pipe shelf (easy to pick up)", 33.2, 0.7, -13.9, 33.2, -11.6, 520)]],
  ['PL-002', 'plumb', "Blue PVC water pipe, class 13.5, size 3/4 inch (6 hun), length 4 m.", "Thai water pipe", "length (4 m)", 10500, "Blue pipe, water pipe 6hun 13.5 Thai water pipe", [yd('PS-C1-02', "Northern pipe rack · Plumbing pipe channel 6 hun", "Level 1 pipe shelf (easy to pick up)", 35.0, 0.7, -13.9, 35.0, -11.6, 380)]],
  ['PL-003', 'plumb', "Blue PVC water pipe, class 13.5, size 1 inch, length 4 meters.", 'SCG', "length (4 m)", 15800, "Blue pipe, 1 inch water pipe, main pipe into the house, scg", [yd('PS-C1-03', "Northern pipe rack · 1-inch plumbing pipe opening", "Level 2 pipe rack", 36.8, 1.35, -13.9, 36.8, -11.6, 260)]],
  ['PL-004', 'plumb', "Blue PVC pipe, class 8.5, size 2 inches (sewage/drain pipe), length 4 m.", 'SCG', "length (4 m)", 24500, "2 inch pipe, sewer pipe, floor 8.5", [lg('LG-03', "Long item zone · 2-4 inch PVC pipe bundle, east side", -17.3, 14.3, 140)]],
  ['PL-005', 'plumb', "Blue PVC pipe, class 8.5, size 4 inches (toilet/rainwater drainage pipe), length 4 m.", "Thai water pipe", "length (4 m)", 58000, "4-inch pipe, large pipe, toilet pipe, drain pipe", [lg('LG-04', "Long zone · 4-inch PVC pipe bundle, west side", -21.9, 14.3, 110)]],
  ['PL-006', 'plumb', "90 degree elbow, PVC thickness, class 13.5, size 1/2 inch (pack of 10 pieces)", 'SCG', "pack (10 pcs)", 4500, "Elbow, PVC joint, 4 inch, right turn", [sh(4, 1, 3, 210), rk('Q1-02', 'mixed', 500)]],
  ['PL-007', 'plumb', "Three-way PVC thickness, class 13.5, size 1/2 inch (pack of 10 pieces)", 'SCG', "pack (10 pcs)", 5500, "Three-way, 4-inch PVC pipe splitter", [sh(4, 1, 2, 185)]],
  ['PL-008', 'plumb', "Straight connector, brass thread, PVC 1/2 inch (for faucet/bidet hose)", 'SCG', "pc", 3800, "Brass internal thread, connects to faucet, no screw, 4 inch.", [sh(4, 2, 3, 260)]],
  ['PL-009', 'plumb', "PVC ball valve for pipe size 1/2 inch (4 hun) resistant to high pressure.", "Thai water pipe", "pc", 4200, "Water valve, PVC sluice gate, water shut off and on, 4 hun", [sh(4, 2, 2, 150)]],
  ['PL-010', 'plumb', "Genuine brass ball valve, red handle, size 1/2 inch and 1 inch.", 'SANWA', "pc", 16500, "Sunwa valve, brass ball valve Pratunam Meter", [sh(4, 3, 3, 120)]],
  ['PL-011', 'plumb', "Stainless steel/brass field ball faucet, red handle, size 1/2 inch.", 'SANWA', "pc", 12900, "Faucet, field faucet, Sunwa faucet, hose plug", [sh(4, 3, 2, 175)]],
  ['PL-012', 'plumb', "Concentrated PVC drinking water pipe glue, size 250 grams (can with brush)", "Thai water pipe", "can", 11500, "Pipe jointing liquid, pipe glue, blue glue", [sh(4, 4, 3, 140)]],
  ['PL-013', 'plumb', "PTFE plumbing thread tape, thick, sticky (pack of 5 rolls)", 'SANWA', "pack (5 rolls)", 4800, "Threaded tape, waterproof, faucet wrap", [sh(4, 4, 4, 230)]],
  ['PL-014', 'plumb', "PVC garden hose, bouncy, doesn't fold flat, 5/8 inches (roll 20 meters)", 'Toyox', "roll (20 m)", 39000, "Hose, blue hose, car washing, watering", [sh(4, 5, 1, 44)]],
  ['PL-015', 'plumb', "Automatic constant pressure water pump, square tank, 250W (2-3 story house)", 'Mitsubishi', "unit", 689000, "Water pump, Mitsu pump, square pump, constant pressure EP-255R", [sh(4, 6, 1, 12), rk('Q1-06', 'mixed', 24)]],
  ['PL-016', 'plumb', "Automatic water pump, round tank, 150W, energy saving, durable.", 'Hitachi', "unit", 495000, "Hitachi water pump, round tank pump, single story house", [sh(4, 7, 1, 10), rk('Q1-08', 'mixed', 20)]],
  ['PL-017', 'plumb', "Submersible submersible pump for flood/fish pond suction, 250W, 1 inch delivery pipe.", 'Mitsubishi', "unit", 295000, "Divo submersible pump for pumping stuck water and flooding.", [sh(4, 7, 2, 18)]],
  ['PL-018', 'plumb', "Brass float automatically cuts off water for water storage tanks, size 3/4 inch.", 'SANWA', "set", 28500, "Float, water tank float, brass", [sh(4, 8, 3, 55)]],
  ['PL-019', 'plumb', "Algae-proof above-ground water storage tank, Granito model, size 1,000 liters, sand color.", 'DOS', "pc", 459000, "Water tank, 1000 liter water tank, DOS, UV protection", [yd('PS-TK-01', "Water tank area · Front row 1,000 liters", "Laying the floor of the water tank yard (car lift service)", 45.6, 0.85, -13.5, 48.2, -13.5, 16, false)]],
  ['PL-020', 'plumb', "Large above ground water tank, Granito model, size 2,000 liters, grey/blue.", 'DOS', "pc", 789000, "Large water tank, 2000 liter water tank, DOS", [yd('PS-TK-02', "Water tank area · Back row 2,000 liters", "Laying the floor of the water tank yard (car lift service)", 46.6, 0.95, -10.8, 48.2, -10.8, 10, false)]],

  // ==================== 5. ปูน·กาวซีเมนต์·อิฐ (16 รายการ) ====================
  ['CM-001', 'cement', "Portland cement type 1, structural work, columns, beams, floors, 50 kg.", 'SCG', "bag (50 kg)", 14800, "Elephant cement, structural cement, pouring columns, pouring beams, Portland", [rk('A2-03', 'cement', 96), bk('BK-01', "Floor block pile 1 · Structural cement for raised lot", -16.0, -63.5, -63.0, 480)]],
  ['CM-002', 'cement', "High compressive strength structural cement Insee Phet (red cement) 50 kg.", "eagle", "bag (50 kg)", 14500, "Red cement, Insee Phet cement, poured concrete floor", [rk('A1-02', 'cement', 96), bk('BK-01', "Floor block pile 1 · Structural cement", -16.0, -63.5, -63.0, 360)]],
  ['CM-003', 'cement', "mixed cement Brick work - wall plastering (green cement) 50 kg.", "Tiger brand", "bag (50 kg)", 12800, "Tiger cement, green cement, plaster, 50 kg.", [rk('A2-05', 'cement', 120), rk('B1-02', 'cement', 96)]],
  ['CM-004', 'cement', "General ready-made plaster Mix with water and use immediately. No need to sift 50 kg of sand.", "Tiger Mortar", "bag (50 kg)", 10500, "Finished plaster, mortar, smooth plaster", [rk('A1-04', 'mortar', 120), bk('BK-03', "Block floor pile 3 · Ready-made plaster", -16.0, -49.4, -46.2, 420)]],
  ['CM-005', 'cement', "Ready-made mortar especially for lightweight brick construction with high adhesion of 50 kg.", "Tiger Mortar", "bag (50 kg)", 16500, "Lightweight masonry mortar, lightweight brick adhesive", [rk('A1-06', 'mortar', 96)]],
  ['CM-006', 'cement', "Floor leveling and structural repair cement, Non-Shrink Grout, 25 kg.", 'Sika', "bag (25 kg)", 36000, "Sika grout cement for repairing pillars and pouring machine bases", [rk('B2-02', 'mortar', 72)]],
  ['CM-007', 'cement', "Cement adhesive for laying general floor and wall tiles. (Green crocodile) 20 kg.", "Crocodile", "bag (20 kg)", 14200, "Laying tiles, adhesive cement, green crocodile, granite.", [rk('B1-04', 'tilefix', 144), bk('BK-06', "Floor block pile 6 · Cement adhesive for lifting lot", -16.0, -28.3, -29.4, 380)]],
  ['CM-008', 'cement', "Cement glue for laying large tiles/swimming pool (Red Crocodile) 20 kg.", "Crocodile", "bag (20 kg)", 27500, "Red glue cement, red crocodile, swimming pool, large sheets", [rk('B1-06', 'tilefix', 96)]],
  ['CM-009', 'cement', "Cement glue for laying over existing tiles, no need to dismantle them (Golden Crocodile) 20 kg.", "Crocodile", "bag (20 kg)", 52000, "Golden crocodile laid over old exterior tiles", [rk('B2-04', 'tilefix', 48)]],
  ['CM-010', 'cement', "Black mold resistant tile grout Premium Plus version White/gray/cream 1 kg.", "Crocodile", "bag (1 kg)", 5500, "Grout, mold-proof grout, bathroom, tiles", [sh(7, 6, 3, 180)]],
  ['CM-011', 'cement', "Lightweight brick, G4 standard, size 7.5x20x60 cm (excellent heat protection)", 'Q-CON', "block", 2100, "Q-con lightweight brick 7.5 cm. for building a cool house wall.", [rk('C1-02', 'aac', 360), bk('BK-02', "Floor pile of blocks 2 · Lightweight bricks on a pallet", -16.0, -56.5, -54.6, 1200)]],
  ['CM-012', 'cement', "Lightweight brick, extra thick, 10 cm., size 10x20x60 cm, excellent soundproofing.", 'Q-CON', "block", 2800, "10 cm thick lightweight brick, Q-con, soundproof.", [rk('C1-04', 'aac', 240)]],
  ['CM-013', 'cement', "Red brick, 2 holes, burnt, strong, for building bathroom walls/kitchen counters.", "Ayutthaya", "block", 180, "Clay bricks, red bricks for building a strong bathroom", [rk('C2-02', 'brick', 2000), bk('BK-04', "Floor pile of blocks 4 · Mon red bricks on a pallet", -16.0, -42.4, -37.8, 6000)]],
  ['CM-014', 'cement', "Hollow concrete block bricks, size 7x19x39 cm, for building fences/garage walls.", 'SCG', "block", 850, "Brick blocks, building walls, building fences", [rk('C2-04', 'aac', 800)]],
  ['CM-015', 'cement', "Coarse sand / fine sand packed in ready-to-use bags (25 kg. per bag)", 'Prime Sand', "bag (25 kg)", 3500, "Bag sand, construction sand, plaster sand, floor repair", [rk('A2-07', 'mortar', 150)]],
  ['CM-016', 'cement', "3/8 inch flake stone packed in bags for mixing concrete for floor repair (25 kg.)", 'Prime Stone', "bag (25 kg)", 3800, "Bag stone, poured stone, mixed stone, mixed with cement", [rk('A2-08', 'mortar', 150)]],

  // ==================== 6. เหล็ก·หลังคา·แผ่นบอร์ด (16 รายการ) ====================
  ['ST-001', 'steel', "Round steel bar RB6 (2 hun), 6 meters long, for bending column/beam casings.", 'TATA Tiscon', "length (6 m)", 4800, "Round steel, steel sheath 2 inch rb6", [lg('LG-01', "Long zone · Front row rebar bundle", -19.0, 11.3, 350)]],
  ['ST-002', 'steel', "Round steel bar RB9 (3 hun) TIS, length 6 meters.", 'TATA Tiscon', "length (6 m)", 10800, "Round steel 3 inch rb9 TIS", [lg('LG-01', "Long zone · Front row rebar bundle", -19.0, 11.3, 280)]],
  ['ST-003', 'steel', "Deformed steel bar DB12 (4 hun) SD40 TIS, length 6 meters.", 'SYS / TATA', "length (6 m)", 19200, "Deformed bar 4 inch db12, steel column, steel beam", [lg('LG-02', "Long zone · Inner row of deformed steel bundles", -19.0, 12.6, 310)]],
  ['ST-004', 'steel', "Deformed steel bar DB16 (5 hun) SD40 TIS, length 6 meters.", 'SYS / TATA', "length (6 m)", 33900, "Deformed bar 5 inch db16 beam for two-story house", [lg('LG-02', "Long zone · Inner row of deformed steel bundles", -19.0, 12.6, 220)]],
  ['ST-005', 'steel', "Large deformed steel bar DB28, heavy structure, length 6 meters.", 'SYS', "length (6 m)", 98000, "Large deformed bar db28, foundation of large building", [lg('LG-02', "Long section · Deformed bar sheave DB28", -19.0, 12.6, 90)]],
  ['ST-006', 'steel', "Rustproof galvanized square steel box, 1x1 inch, 1.2 mm. thick (6 m.)", 'Cotco', "length (6 m)", 16500, "Box steel, perforated pipe, galvanized, no rust, 1 inch.", [yd('PS-C2-02', "Southern row steel rack · Steel box channel 1x1\"", "Level 1 steel shelf", 35.8, 0.7, -9.3, 35.8, -7.2, 240)]],
  ['ST-007', 'steel', "Rustproof galvanized box steel, 2x1 inches, thickness 1.5 mm., length 6 meters.", 'Cotco', "length (6 m)", 27900, "2x1 steel box, roof purlins, awning frame", [yd('PS-C2-03', "Southern row steel rack · Steel box channel 2x1\"", "Level 1 steel shelf", 38.4, 0.7, -9.3, 38.4, -7.2, 200)]],
  ['ST-008', 'steel', "Galvanized box steel 4x2 inches, thickness 1.8 mm., length 6 meters (rafters/columns)", 'Cotco', "length (6 m)", 64500, "Big steel box 4x2 garage pillars roof frame", [yd('PS-C2-04', "Southern row steel rack · Steel box channel 4x2\"", "Level 1 steel shelf", 41.2, 0.7, -9.3, 41.2, -7.2, 130)]],
  ['ST-009', 'steel', "C-Lip steel 100x50x20, thickness 2.3 mm., length 6 meters.", 'Cotco', "length (6 m)", 69000, "C-shaped steel, C-shaped purlins, roof structure", [yd('PS-C2-05', "Southern steel rack · C-shaped steel channel", "Steel shelf level 2", 43.2, 1.35, -9.3, 43.2, -7.2, 110)]],
  ['ST-010', 'steel', "C-Line ceiling frame, galvanized, 4 meters long (20 strands bundle)", "SCG Elephant Brand", "bundle (20 pcs)", 68000, "Sealine ceiling frame, gypsum frame, ceiling", [yd('PS-C2-06', "Southern row steel rack · Ceiling frame channel", "Level 3 steel shelf", 36.2, 1.95, -9.3, 36.2, -7.2, 85)]],
  ['ST-011', 'steel', "Standard gypsum board, sloped edge, 120x240 cm, thickness 9 mm.", "SCG Elephant Brand", "sheet", 18500, "Gypsum board, ceiling board, room divider 9mm", [yd('PS-BD-01', "A-Frame board stand · Compartment 1", "Set on an A-Frame (pick up the panels)", 33.4, 0.8, -5.3, 33.4, -3.2, 160)]],
  ['ST-012', 'steel', "smart board Fiber cement, water resistant and sun resistant, 120x240 cm, thickness 6 mm.", 'SCG', "sheet", 26500, "Smartboard, SHERA board, eaves ceiling, lightweight wall, waterproof", [yd('PS-BD-02', "A-Frame board stand · Compartment 2", "Set on an A-Frame.", 36.6, 0.8, -5.3, 36.6, -3.2, 140)]],
  ['ST-013', 'steel', "Grade A rubber plywood, smooth surface, size 122x244 cm, thickness 10 mm.", "mountain", "sheet", 38500, "Plywood, wood panels, furniture, wood models", [yd('PS-BD-03', "A-Frame board stand · Compartment 3", "Set on an A-Frame.", 39.8, 0.8, -5.3, 39.8, -3.2, 95)]],
  ['ST-014', 'steel', "Metal roof sheet, standard corrugation, thickness 0.35 mm., length 4.5 meters (assorted colors)", 'BlueScope', "sheet", 62000, "Metal sheet, zinc roof, steel roof, BlueScope", [yd('PS-RF-01', "Pile of metal roofing sheets · Front row", "Placed on a wooden pillow (choose color/notify)", 44.3, 0.45, -4.0, 44.3, -2.2, 120)]],
  ['ST-015', 'steel', "Metal roof sheets with PU Foam insulation, 1 inch thick, 5 m long.", 'BlueScope', "sheet", 135000, "PU foam metal sheet The roof protects from heat and rain.", [yd('PS-RF-02', "Pile of metal roofing sheets · inner row", "Placed on a wooden pillow", 44.2, 0.5, -5.15, 44.2, -2.2, 75)]],
  ['ST-016', 'steel', "Stay Cool foil-wrapped fiberglass insulation, 3 inches thick (roll 4 sq m.)", 'SCG', "roll", 36900, "Thermal insulation, Stay Cool, laid over the ceiling, cool house", [rk('M1-03', 'mixed', 64), rk('M1-13', 'mixed', 80)]],

  // ==================== 7. สีทาอาคาร·เคมีกันซึม (14 รายการ) ====================
  ['PT-001', 'paint', "Premium grade heat-resistant acrylic exterior paint, SuperShield, 18 liter tank.", 'TOA', "paint can (18 L)", 389000, "Exterior paint, TOA SuperShield paint, large tank, sun protection, rain protection.", [rk('D1-02', 'paint', 48), rk('D1-10', 'paint', 72)]],
  ['PT-002', 'paint', "Acrylic paint for exterior and interior, 4SEASONS, semi-gloss, 18 liter tank, white/cream.", 'TOA', "paint can (18 L)", 219000, "Four Seasons paint, house paint, 18 liter tank, can be wiped clean.", [rk('D1-04', 'paint', 64), rk('D2-02', 'paint', 96)]],
  ['PT-003', 'paint', "Acrylic interior paint, light scent, 4SEASONS, size 1 gallon (3.785 liters)", 'TOA', "gallon", 56500, "Interior paint, gallon paint, bedroom paint, TOA", [sh(7, 1, 2, 42), rk('D1-06', 'paint', 80)]],
  ['PT-004', 'paint', "BegerCool UV Shield heat-reflective house paint, size 1 gallon.", 'Beger', "gallon", 64000, "Beger Cool paint, heat protection paint, cool house paint.", [sh(7, 1, 3, 36), rk('D2-04', 'paint', 60)]],
  ['PT-005', 'paint', "New alkaline-resistant cement primer, 4SEASONS, size 18 liters.", 'TOA', "paint can (18 L)", 165000, "New cement primer, white primer, applied before the actual paint.", [rk('D2-06', 'paint', 54)]],
  ['PT-006', 'paint', "Primer for cement over old paint (Cement deteriorates into dust) Contact Primer 1 gallon", 'TOA', "gallon", 69500, "Old cement foundation Old cement coating, renovated", [sh(7, 2, 2, 30)]],
  ['PT-007', 'paint', "Oil-based varnish for steel and wood, non-pungent odor, size 1 gallon.", 'TOA Glipton', "gallon", 68000, "Oil paint, steel paint, gate paint, Glipton", [sh(7, 2, 3, 38)]],
  ['PT-008', 'paint', "Rustproof steel primer, Red Oxide / gray, size 1 gallon.", 'TOA', "gallon", 45000, "Rustproof paint, steel primer, red, gray", [sh(7, 3, 2, 45)]],
  ['PT-009', 'paint', "Acrylic roof and roof waterproofing, Roofseal Sunblock, 20 kg drum.", 'TOA', "bucket (20 kg)", 249000, "Waterproofing the roof, Roof Seal, fixing leaky roofs, painting the deck.", [sh(7, 3, 1, 14), rk('D2-08', 'paint', 36)]],
  ['PT-010', 'paint', "Grade AAA paint thinner, tin/gallon size 2 kg.", 'BARCO', "gallon", 16500, "Thinner, brush cleaner, mix aaa spray paint", [sh(7, 4, 2, 52)]],
  ['PT-011', 'paint', "100% mold-resistant silicone sealant, clear/white, tube 280 ml.", 'Shin-Etsu / TOA', "pc", 9800, "Silicone for shooting glass, washing basin, preventing leaks.", [sh(7, 5, 3, 140)]],
  ['PT-012', 'paint', "Polyurethane to fill cracks in cement walls, PU Sealant, sausage tube, 600 ml.", 'Sika', "pc", 21500, "PU Sealant fills cracks, Sika can be painted over.", [sh(7, 5, 2, 85)]],
  ['PT-013', 'paint', "Sterile putty smooth plaster wall Fill cracks with sesame pattern Wall Putty 5 kg.", 'TOA', "gallon (5 kg)", 28500, "Chemical putty, wall putty, wall putty, nail marks", [sh(7, 6, 2, 40)]],
  ['PT-014', 'paint', "10 inch wool paint roller set with paint tray and 2.5 inch paint brush.", 'Somic', "set", 13500, "Paint rollers, paint brushes, paint trays, paint equipment", [sh(7, 7, 3, 95)]],

  // ==================== 8. กระเบื้อง·สุขภัณฑ์ห้องน้ำ (16 รายการ) ====================
  ['TL-001', 'tile', "Granito floor tiles 60x60 cm., shiny surface, Nano cream color (box of 4 tiles, 1.44 sq m.)", 'COTTO / Duragres', "box (1.44 m²)", 32900, "Tile 60x60 Granito cream flooring", [rk('E1-02', 'tile', 160), bk('BK-05', "Floor block 5 · Floor tiles in raised lot", -16.0, -35.3, -37.8, 450)]],
  ['TL-002', 'tile', "Granito tiles 60x60 cm, Carrara white marble pattern (1.44 sq m.)", 'COTTO', "box (1.44 m²)", 39900, "Luxurious white-gray marble pattern tiles 60x60", [rk('E1-04', 'tile', 140)]],
  ['TL-003', 'tile', "Granito tiles 60x60 cm. Loft gray matte surface, non-slip (1.44 sq m.)", 'Duragres', "box (1.44 m²)", 35900, "Gray tiles, loft, matte surface, covering the balcony, garage.", [rk('E1-06', 'tile', 128)]],
  ['TL-004', 'tile', "Anti-slip bathroom floor ceramic tiles R10, size 30x30 cm (box 1 sq m.)", 'COTTO', "box (1 m²)", 19900, "Anti-slip bathroom tiles 30x30, stone pattern", [rk('E2-02', 'tile', 200)]],
  ['TL-005', 'tile', "Natural wood pattern floor tiles 15x60 cm (box 1 sq m.)", 'CAMPANA', "box (1 m²)", 24900, "Wood pattern tiles for bedroom, balcony", [rk('E2-04', 'tile', 150)]],
  ['TL-006', 'tile', "Bathroom/kitchen wall tiles, glossy surface, 25x40 cm, clean white (1 sq m.)", 'COTTO', "box (1 m²)", 18900, "Wall tiles, bathroom, kitchen, easy to wipe.", [rk('E2-06', 'tile', 180)]],
  ['TL-007', 'tile', "PVC/aluminum tile trim, 2 meter long, joins the corner edge of the tile.", "Crocodile", "length (2 m)", 4500, "Tile trim Finishing the tile edges, pillar corners", [sh(7, 8, 3, 220)]],
  ['TL-008', 'tile', "Two piece toilet bowl Double press system saves water 3/4.5 liters, white", 'COTTO', "set", 329000, "Toilet, sanitary ware, toilet, cotto, save water", [rk('F1-02', 'sanitary', 32), rk('F1-10', 'sanitary', 48), bk('BK-07', "Floor pile, block 7 · Sanitary ware, whole lot", -16.0, -21.1, -21.0, 96)]],
  ['TL-009', 'tile', "One-piece toilet bowl Modern design, soft close lid", 'American Standard', "set", 599000, "One-piece toilet American Standard Luxury", [rk('F1-04', 'sanitary', 20)]],
  ['TL-010', 'tile', "White ceramic wall hung washbasin Complete with half-piece tub legs", 'COTTO', "set", 139000, "Wash basin, bathroom sink, ceramic", [rk('F1-06', 'sanitary', 28)]],
  ['TL-011', 'tile', "1-hole stainless steel sink with dish rest and sink drain.", 'Hafele / Mex', "set", 189000, "sink sink stainless steel kitchen", [rk('F2-02', 'sanitary', 24)]],
  ['TL-012', 'tile', "Genuine 304 stainless steel basin faucet, modern style, ceramic valve.", 'VRH / COTTO', "pc", 59000, "Basin faucet, stainless steel 304, will not rust.", [sh(4, 5, 3, 65)]],
  ['TL-013', 'tile', "Genuine 304 stainless steel bidet hose set with braided hose and stop valve.", 'VRH', "set", 45000, "Bidet hose, bottom sprayer, stainless steel, no leaks.", [sh(4, 5, 2, 95)]],
  ['TL-014', 'tile', "3-level hand shower set with chrome hanging hook", 'American Standard', "set", 49000, "Shower, bathroom shower, good pressure", [sh(4, 6, 3, 70)]],
  ['TL-015', 'tile', "304 stainless steel rain shower set, solid stem + hand shower", 'VRH', "set", 249000, "Rain shower, big shower, hotel shower", [rk('F2-04', 'sanitary', 18)]],
  ['TL-016', 'tile', "Stainless steel drainage grating to prevent odors and prevent cockroaches (Floor Drain 4 inches)", 'VRH', "pc", 19500, "Floor drain, bathroom grate, prevents pipe odour.", [sh(4, 8, 2, 110)]],

  // ==================== 9. เครื่องมือช่าง·สกรู·ฮาร์ดแวร์ (24 รายการ) ====================
  ['HW-001', 'tool', "18V cordless impact drill, brushless motor with 2 batteries + charger", 'Makita', "set", 429000, "Battery drill, cordless drill, Makita, concrete drill, steel drill, screw driving", [sh(5, 1, 3, 18), rk('N1-02', 'mixed', 30)]],
  ['HW-002', 'tool', "3-system rotary drill, concrete drilling/cement chiseling, 800W, complete with box and drill bits", 'Bosch', "set", 389000, "Bosch rotary drill, drilling concrete pillars, chiseling floors GBH2-26", [sh(5, 1, 2, 15)]],
  ['HW-003', 'tool', "4-inch electric grinder (piggy) 720W, side switch, comfortable to hold.", 'Makita', "unit", 159000, "Piggy, 4-inch grinding stone, cutting steel, polishing steel", [sh(5, 2, 3, 28)]],
  ['HW-004', 'tool', "7-inch wood-cutting circular saw, 1,050W, with 24-tooth carbide saw blade", 'Makita', "unit", 289000, "Circular saw, cuts wood 7 inches", [sh(5, 2, 2, 12)]],
  ['HW-005', 'tool', "IGBT 160A inverter welding cabinet, welds wire 2.6-4.0 mm., soft, energy saving.", 'JASIC / Welpro', "unit", 349000, "Welding cabinet, electric welding machine, steel welding", [sh(5, 3, 1, 14), rk('N1-04', 'mixed', 24)]],
  ['HW-006', 'tool', "mild steel welding wire Easy to apply, little smoke, size 2.6 mm. (2 kg. pack)", "KOBE-30 (Kobe)", "pack (2 kg)", 21500, "Welding incense, welding wire, Red Kobe 2.6", [sh(5, 3, 2, 85)]],
  ['HW-007', 'tool', "Ultra-thin steel cutting blade, 4 inches, 1 mm thick, sharp and fast, no burn marks (box of 25 pieces)", "PFERD / flying horse", "box (25 pcs)", 37500, "Steel cutting blade, piglet blade, 4 inches, thin 1 mm.", [sh(5, 4, 3, 90)]],
  ['HW-008', 'tool', "Diamond blade for cutting granito tiles and concrete, 4 inches, dry/water cutting.", ' Bosch', "pc", 18500, "Cement cutting blade, tile cutting blade, diamond, 4 inches", [sh(5, 4, 2, 110)]],
  ['HW-009', 'tool', "Digital electric check screwdriver set + electrician screwdriver set with insulated handle, 1000V", 'Stanley', "set", 39500, "Screwdriver for measuring electricity, screwdriver for checking electricity, electrician's screwdriver to prevent electric shock.", [sh(5, 5, 3, 64)]],
  ['HW-010', 'tool', "8-inch multi-purpose electrician's pliers + wire cutting pliers, non-slip rubber handle", 'Total / Stanley', "pc", 24500, "Electrician's pliers, long nose pliers, wire stripping pliers", [sh(5, 5, 2, 75)]],
  ['HW-011', 'tool', "Digital multimeter to measure AC/DC voltage and clip amp to measure current for air conditioning/electrical technicians.", 'UNI-T', "unit", 65000, "Electricity meter, amp clip, check for electrical leaks.", [sh(5, 6, 3, 32)]],
  ['HW-012', 'tool', "Tape measure with shockproof rubber cover, length 5 meters and 8 meters (with units of inches/cm)", 'Stanley', "pc", 19500, "Measuring tape, tape measure, carpenter, plasterer, 5m, 8m", [sh(5, 6, 2, 120)]],
  ['HW-013', 'tool', "High-strength magnetic aluminum water level, 24 inches long, accurate vertical-horizontal measurement.", 'Stanley', "pc", 32000, "Water level, measuring level, laying bricks, installing electrical cabinets", [sh(5, 7, 3, 48)]],
  ['HW-014', 'tool', "16 ounce fiberglass handle hammer, hammers and removes nails firmly and won't slip out of your hand.", 'Stanley', "pc", 23500, "Hammer, nail hammer, fiber handle", [sh(5, 7, 2, 66)]],
  ['HW-015', 'tool', "A-shaped aluminum ladder, foldable, 5 steps, load 120 kg. (lighting/ceiling work)", 'Barco', "pc", 119000, "Mechanic's ladder, 5 step aluminum ladder, change light bulbs", [sh(5, 8, 1, 16), rk('N1-06', 'mixed', 30)]],
  ['HW-016', 'tool', "Drill tip screws for metal sheet roofing (steel purlins), 2 inches long, with rubber seals to prevent leaks (bag of 100 pieces)", 'Wakai / Fixgreen', "bag (100 pcs)", 19500, "Roof screws, metal sheet bolts Drill tip screw", [sh(6, 1, 3, 180)]],
  ['HW-017', 'tool', "Black hardened self-tapping screws Shoot gypsum board/smartboard 1 inch (box of 500 pieces)", 'SCG', "box (500 pcs)", 14500, "Black screws, ceiling screws, self-tapping screws", [sh(6, 1, 2, 220)]],
  ['HW-018', 'tool', "Set of plastic anchors number 7 + self-tapping screws for fixing cement walls (pack of 100 sets)", 'Patta', "pack (100 sets)", 7500, "Plastic anchors, cement anchors, cabinet hangers, wall mounts", [sh(6, 2, 3, 260)]],
  ['HW-019', 'tool', "Steel anchor / high load lead anchor, size 5/16 and 3/8 inches (air conditioner/steel frame)", ' Strong', "box (50 pcs)", 22000, "Steel anchors, chemical anchors, air conditioner hanger brackets, steel pole anchors", [sh(6, 2, 2, 95)]],
  ['HW-020', 'tool', "2-inch and 3-inch wood nails + concrete nails (1 kg. per box)", "cow head brand", "box (1 kg)", 6500, "Nails, wood nails, cement nails", [sh(6, 3, 2, 160)]],
  ['HW-021', 'tool', "Genuine stainless steel door knob General room/bathroom Comes with 3 brass keys", 'Hafele / Solo', "set", 28900, "door knob, door latch, room key", [sh(6, 4, 3, 88)]],
  ['HW-022', 'tool', "304 stainless steel door hinge, size 4 inches, thickness 2 mm., silent ball bearing ring (pack of 3)", 'Hafele', "pack (3 pcs)", 19900, "Door hinges, window hinges, stainless steel", [sh(6, 4, 2, 110)]],
  ['HW-023', 'tool', "Genuine brass padlock Safety ball lock system, vibrating neck/neck length 50 mm.", 'Solo', "pc", 24500, "padlocks, padlocks, solo, warehouse locks, fence locks", [sh(6, 5, 3, 95)]],
  ['HW-024', 'tool', "Number 18 steel wire, soft, easy to tie, won't break. For tying steel columns and beams (coil 5 kg.)", 'Prime Steel', "coil (5 kg)", 26000, "Steel binding wire, black wire, construction steel bundle", [sh(6, 5, 1, 70)]],

  // ==================== 10. เซฟตี้·อุปกรณ์คลัง (10 รายการ) ====================
  ['SF-001', 'safety', "Safety helmet, adjustable, swivel, TIS, white (engineers) / yellow (employees)", '3M / Pangolin', "pc", 24900, "Safety helmets, construction helmets, engineer helmets, shockproof", [sh(6, 6, 3, 75)]],
  ['SF-002', 'safety', "Double stripe reflective safety vest orange and lime green Airy and breathable", 'Pangolin', "pc", 12900, "Reflective vests, traffic vests, warehouse safety vests", [sh(6, 6, 2, 120)]],
  ['SF-003', 'safety', "Steel toe safety shoes The floor is resistant to nail penetration. Anti-slip oil", 'Pangolin', "pair", 79000, "Safety shoes Steel toe shoes for factory workers", [sh(6, 7, 1, 38)]],
  ['SF-004', 'safety', "Clear safety glasses to prevent steel grinding splatters + N95 cement dust mask", '3M', "set", 14500, "Safety glasses, anti-shatter glasses dust mask", [sh(6, 7, 3, 140)]],
  ['SF-005', 'safety', "Cut resistant nitrile rubber coated gloves Iron handle/glass lift/wiring (pack of 6 pairs)", 'Wonder Grip', "pack (6 pairs)", 21000, "Mechanic's gloves, rubber gloves, cloth gloves, lifting things", [sh(6, 7, 2, 160)]],
  ['SF-006', 'safety', "Reflective EVA rubber traffic cone, 70 cm high + white-red boundary tape.", 'Traffic Pro', "set", 28500, "Traffic cones, boundary tape, construction zones", [sh(6, 8, 1, 45)]],
  ['SF-007', 'safety', "ABC dry chemical fire extinguisher, size 15 pounds, TIS standard, with wall mounting bracket.", 'Imperial', "tank", 89000, "Fire extinguishers, red extinguishers for warehouses, factories, shops", [sh(6, 8, 2, 24), rk('R1-02', 'mixed', 40)]],
  ['SF-008', 'safety', "Clear pallet wrapping stretch film, thickness 17 microns, width 50 cm, length 300 m. (pack of 6 rolls)", 'MMP', "pack (6 rolls)", 92000, "Pallet wrapping film, pallet wrap, prevents items from falling, packs items", [rk('R1-04', 'mixed', 55)]],
  ['SF-009', 'safety', "Flatbed cart with foldable handle. Load capacity 300 kg. Quiet rubber wheels.", 'Jumbo', "pc", 189000, "Cart, 4 wheel cart, transporting items in the warehouse", [rk('R1-06', 'mixed', 18)]],
  ['SF-010', 'safety', "Ratchet Strap, 2 inches wide, 10 meters long, can support 3 tons of force.", 'Solo', "set", 36000, "Truck straps, stay straps, transport construction materials", [sh(6, 8, 3, 62)]],
];

// สินค้าเขียนมือเพิ่มเติม (สินค้าขายดีประจำคลังแร็ค G, H, M, P, R, S, T, U, V เพื่อให้แร็คโซนลึกมีหมุดกระจายทั่วทั้งโกดัง!)
const EXTRA_WAREHOUSE_PRODUCTS = [
  ['EL-023', 'elec', "Load center cabinet, 3 phase, 18 bays, Main 100A for commercial buildings/warehouses", 'Schneider', "unit", 895000, "3 phase cabinet, load center, factory electrical cabinet 100a", [rk('J2-08', 'mixed', 14)]],
  ['EL-024', 'elec', "Circuit Breaker MCCB 3P 100A 25kA Main Breaker for Factory/Building", 'Mitsubishi', "pc", 245000, "Main breaker 3 phase mccb 100a Mitsubishi", [sh(1, 8, 3, 18), rk('J2-10', 'mixed', 25)]],
  ['EL-025', 'elec', "Home electricity meter, 1 phase, 15(45)A, electricity standard", 'Mitsubishi', "unit", 115000, "Electric pot, electricity meter, room for rent, dormitory 15a", [sh(1, 7, 2, 40), rk('M2-02', 'mixed', 90)]],
  ['EL-026', 'elec', "Sunlight switch for automatic light on-off (Photo Switch) 6A, rainproof", 'Panasonic', "pc", 29500, "Sunlight switch, photo switch, turn on the front lights yourself", [sh(1, 8, 4, 55)]],
  ['WR-019', 'wire', "Mains wire into the house THW-A aluminum 1x16 sq.mm. (coil 100 meters)", 'Bangkok Cable', "coil (100 m)", 149000, "Electrical main cable Aluminum wire thw-a 16", [rk('K2-08', 'mixed', 45)]],
  ['WR-020', 'wire', "VFF flexible wire 2x1.0 sq.mm. for connecting electrical appliances/lamps (100 m.)", 'Yazaki', "coil (100 m)", 98000, "white pair cable, speaker cable, vff soft cable", [sh(2, 7, 2, 34)]],
  ['LT-017', 'light', "Emergency exit sign EXIT LED, built-in battery backup 3 hours (TIS)", 'SUNNY', "set", 125000, "fire escape sign, exit sign, emergency light, building", [sh(3, 8, 1, 22), rk('P1-04', 'mixed', 40)]],
  ['LT-018', 'light', "LED mosquito repellent bulb 18W, special yellow light For the front of the house/farm", 'EVE', "pc", 15900, "Mosquito repellent lamp, mosquito repellent light, screw terminal", [sh(3, 2, 4, 85)]],
  ['PL-021', 'plumb', "Prefabricated underground wastewater treatment tank, size 1,000 liters, with microbial inoculum.", 'DOS', "pc", 529000, "Sat tank, toilet tank, treatment tank 1000 liters, buried in the ground", [rk('S1-02', 'sanitary', 16)]],
  ['PL-022', 'plumb', "Grease trap under the sink, size 15 liters, for homes and restaurants.", 'DOS', "pc", 149000, "Kitchen grease trap to prevent clogged pipes", [rk('S1-06', 'sanitary', 34)]],
  ['CM-017', 'cement', "Special mixed white cement For decorative work/terrazzo/set up sanitary ware (10 kg bag)", "Tiger brand", "bag (10 kg)", 13500, "White lime, toilet grout, toilet set up", [rk('B2-06', 'tilefix', 80)]],
  ['CM-018', 'cement', "Ready-made asphalt for repairing holes in concrete/paved roads. Ready to pour and compact immediately (20 kg.)", 'Tipco', "bag (20 kg)", 15500, "Asphalt bags, road repairs, filling holes at warehouse entrances", [rk('G1-04', 'cement', 96)]],
  ['ST-017', 'steel', "Steel wire mesh wire mesh 4 mm., eyes 20x20 cm., poured on concrete floor (roll 50 m.)", 'Prime Mesh', "roll", 175000, "Wire mesh, floor grating, steel road paving", [rk('H1-02', 'mixed', 30)]],
  ['ST-018', 'steel', "Chain link fence mesh, galvanized, 1.5 meters high, 10 meters long.", 'Prime Mesh', "roll", 119000, "Chain link fence netting to surround the land", [rk('H2-04', 'mixed', 36)]],
  ['PT-015', 'paint', "Anti-moss and mold protection solution Apply cement floor/exposed brick/sandstone A100 (gallon)", 'TOA', "gallon", 58000, "Clear varnish, anti-moss a100, exposed brick.", [sh(7, 4, 3, 44), rk('T1-04', 'paint', 60)]],
  ['TL-017', 'tile', "Jiaapli bathroom mirror With soap shelf, size 45x60 cm.", 'COTTO', "set", 59000, "Bathroom mirror, vanity mirror, glass shelf", [rk('U1-04', 'sanitary', 42)]],
  ['HW-025', 'tool', "120 bar high pressure water sprayer for washing warehouse floors/air conditioning/car washing", 'Bosch', "unit", 299000, "Water sprayer, injection pump, cleaning the algae floor", [sh(5, 8, 2, 14), rk('V1-04', 'mixed', 28)]],
  ['SF-011', 'safety', "Industrial grade plastic pallet, weight capacity 1,500 kg, size 100x120 cm.", 'Prime Plast', "sheet", 79000, "Plastic pallets hold warehouse products and do not mold.", [rk('V2-02', 'mixed', 45)]],
];

const HAND_PICKED_ROWS = [...RAW_PRODUCTS, ...EXTRA_WAREHOUSE_PRODUCTS];

/* =====================================================================
   สินค้าที่สุ่มสร้างจาก template (catalog.templates.js) ให้รวมครบ 2,000 รายการ
   สุ่มด้วย seed คงที่ → ได้รายการ รหัส ราคา และตำแหน่งเดิมทุกครั้งที่เปิดหน้า
   ===================================================================== */
const TOTAL_PRODUCTS = 2000;
const ID_PREFIX = { elec: 'EL', wire: 'WR', light: 'LT', plumb: 'PL', cement: 'CM', steel: 'ST', paint: 'PT', tile: 'TL', tool: 'HW', safety: 'SF', garden: 'AG', home: 'HO' };

function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seededRandom(0x2000b02);
const randInt = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** แตก template 1 กลุ่มเป็นสินค้าทุกแบบ (ขนาด/รุ่น × ยี่ห้อ) สลับลำดับแล้ว · ราคาไล่ตามขนาดเป็นบาทจำนวนเต็ม แล้วคูณ 100 เป็นสตางค์ */
function expandTemplates(group) {
  const out = [];
  for (const [name, brands, variants, unit, minBaht, maxBaht, keywords] of group.items) {
    const span = maxBaht - minBaht;
    variants.forEach((v, vi) => brands.forEach((brand, bi) => {
      const baht = minBaht + Math.trunc((span * vi) / Math.max(1, variants.length - 1)) + Math.trunc((span * bi) / 40);
      out.push({ cat: group.cat, name: name.replace('{v}', v), brand, unit, priceSatang: baht * 100, keywords: `${keywords} ${v}`.toLowerCase() });
    }));
  }
  return shuffled(out);
}

const generatedRows = [];
const nextNo = {};
function addGenerated(item, locations) {
  const prefix = ID_PREFIX[item.cat];
  nextNo[prefix] = (nextNo[prefix] || 1000) + 1;
  generatedRows.push([`${prefix}-${nextNo[prefix]}`, item.cat, item.name, item.brand, item.unit, item.priceSatang, item.keywords, locations]);
}

// 1) เชลฟ์ทุกบล็อก ทุกแถว ทุกตู้ ทุกชั้น = 1 สินค้าต่อช่อง
for (const [code, block] of Object.entries(SHELF_BLOCKS)) {
  block.rows.forEach((_, ri) => {
    const items = expandTemplates(SHELF_TEMPLATES[`${code}${ri + 1}`]);
    let n = 0;
    for (let bay = 1; bay <= block.bays; bay++) {
      for (let level = 1; level <= 5; level++) addGenerated(items[n++], [shelfLoc(code, ri + 1, bay, level, randInt(6, 90))]);
    }
  });
}

// 2) โชว์รูมสุขภัณฑ์-กระเบื้อง ช่องละ 2 แบบ
SHOWROOM.rows.forEach((_, ri) => {
  const items = expandTemplates(SHOWROOM_TEMPLATES[`TS${ri + 1}`]);
  let n = 0;
  for (let bay = 1; bay <= SHOWROOM.bays; bay++) {
    for (let k = 0; k < 2; k++) addGenerated(items[n++], [ts(ri + 1, bay, randInt(4, 60))]);
  }
});

// 3) ที่เหลือลงช่องแร็คพาเลทที่ยังว่าง (ไม่ซ้ำกับช่องของสินค้าชุดแรก) วนทีละคู่ช่องทางเดินให้กระจายทั่วคลัง
const usedSlots = new Set(HAND_PICKED_ROWS.flatMap((row) => row[7]).filter((l) => l.kind === 'rack').map((l) => l.slotId));
const rackPairs = [...new Set(RACK_TEMPLATES.map((g) => g.aisles))].map((aisles) => {
  const slots = [];
  for (const key of aisles) {
    const perRack = RACK_BAYS[key] * 6;
    for (const side of [1, 2]) for (let i = 1; i <= perRack; i++) slots.push(`${key}${side}-${pad2(i)}`);
  }
  const items = shuffled(RACK_TEMPLATES.filter((g) => g.aisles === aisles).flatMap((g) => expandTemplates(g).map((item) => ({ ...item, cargo: g.cargo }))));
  return { slots: shuffled(slots.filter((id) => !usedSlots.has(id))), items };
});
const promoPool = {};
for (let turn = 0; HAND_PICKED_ROWS.length + generatedRows.length < TOTAL_PRODUCTS; turn++) {
  const pair = rackPairs[turn % rackPairs.length];
  if (!pair.slots.length || !pair.items.length) {
    if (rackPairs.every((p) => !p.slots.length || !p.items.length)) throw new Error("The product rack template is not enough to create 2,000 items.");
    continue;
  }
  const item = pair.items.pop();
  const locations = [rk(pair.slots.pop(), item.cargo, randInt(12, 240))];
  addGenerated(item, locations);
  (promoPool[item.cargo] ||= []).push(locations);
}

// 4) กองโปรโมชันที่มีซอยเดินติดหน้ากอง = จุดวางที่ 2 ของสินค้าแร็คชนิดเดียวกัน
for (const spot of PROMO_SPOTS) {
  const pool = promoPool[spot.type];
  if (spot.standZ == null || !pool || !pool.length) continue;
  pool.pop().push(promoLoc(spot, randInt(20, 160)));
}

export const PRODUCTS = [...HAND_PICKED_ROWS, ...generatedRows].map((row, idx) => {
  const [id, cat, name, brand, unit, priceSatang, keywords, locations] = row;
  const barcode = `8854900${String(10001 + idx).slice(-5)}${(idx * 7) % 10}`;
  const totalStock = locations.reduce((sum, l) => sum + (l.stock || 0), 0);
  return {
    id,
    barcode,
    cat,
    name,
    brand,
    unit,
    priceSatang,
    keywords,
    locations,
    primary: locations[0],
    totalStock,
    searchText: `${id} ${barcode} ${name} ${brand} ${keywords} ${locations.map((l) => `${l.code} ${l.zoneName} ${l.aisleLabel}`).join(' ')}`.toLowerCase(),
  };
});

export const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

/** ชุดรายการสินค้าตัวอย่างด่วน (คลิกเดียวปักหมุดหลายสินค้าพร้อมเส้นทางเดิน!) */
export const PRESET_LISTS = [
  {
    id: 'preset-elec-home',
    title: "⚡ New-home electrical set (6 stops)",
    desc: "Consumer unit + breakers + VAF/THW cable + conduit + sockets & switches",
    items: [
      { id: 'EL-002', qty: 1 },
      { id: 'EL-006', qty: 4 },
      { id: 'EL-013', qty: 10 },
      { id: 'WR-002', qty: 2 },
      { id: 'WR-014', qty: 15 },
      { id: 'LT-007', qty: 8 },
    ],
  },
  {
    id: 'preset-plumb-bath',
    title: "🚰 Plumbing & bathroom set (5 stops)",
    desc: "1/2″ pipe + elbows + pipe glue + auto pump + toilet",
    items: [
      { id: 'PL-001', qty: 10 },
      { id: 'PL-006', qty: 2 },
      { id: 'PL-012', qty: 1 },
      { id: 'PL-015', qty: 1 },
      { id: 'TL-008', qty: 1 },
    ],
  },
  {
    id: 'preset-masonry',
    title: "🧱 Masonry, render & tile set (5 stops)",
    desc: "Structural cement + render + AAC blocks + tile adhesive + 60×60 tiles",
    items: [
      { id: 'CM-001', qty: 10 },
      { id: 'CM-004', qty: 15 },
      { id: 'CM-011', qty: 120 },
      { id: 'CM-007', qty: 8 },
      { id: 'TL-001', qty: 12 },
    ],
  },
  {
    id: 'preset-roof-steel',
    title: "🏗️ Roof-steel set (5 stops)",
    desc: "Box steel + metal roofing + roof screws + welder + primer",
    items: [
      { id: 'ST-007', qty: 12 },
      { id: 'ST-014', qty: 16 },
      { id: 'HW-016', qty: 3 },
      { id: 'HW-005', qty: 1 },
      { id: 'PT-008', qty: 2 },
    ],
  },
];

/** ค้นหาสินค้าด้วยคำค้น (รองรับพิมพ์หลายคำเว้นวรรค เช่น "สายไฟ 2.5" หรือ "ท่อ 4หุน" หรือรหัสช่อง "A2-03") */
export function filterProducts(query = '', catId = 'all') {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = PRODUCTS.filter((p) => {
    if (catId !== 'all' && p.cat !== catId) return false;
    if (!tokens.length) return true;
    return tokens.every((tk) => p.searchText.includes(tk));
  });
  if (!tokens.length) return hits;
  // ชื่อสินค้าที่ตรงคำค้นขึ้นก่อนรายการที่ตรงเฉพาะคำค้นประกอบ (ค้น "ปูน" ต้องเจอปูนก่อนบล็อกฝังผนัง)
  const inName = (p) => { const n = p.name.toLowerCase(); return tokens.every((tk) => n.includes(tk)); };
  return [...hits.filter(inName), ...hits.filter((p) => !inName(p))];
}
