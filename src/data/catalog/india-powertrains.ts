import type { FuelType, Vehicle, VehicleVariant } from "@/types/archive";

type Engine = [string, FuelType, number, number | null, number | null];
type Option = [string, string, string[]?];
type Plan = { source: string; engines: Record<string, Engine>; options: Option[]; batteryKwh?: Record<string, number>; ranges?: Record<string, string>;
  specifications?: { category: "Dimensions" | "Performance" | "Safety"; name: string; value: string }[] };
const trims = (s: string) => s.split("|");
const kiaEngines: Record<string, Engine> = {
  petrol: ["Smartstream 1.5 petrol", "Petrol", 115, 143.8, 1497],
  turbo: ["Smartstream 1.5 T-GDi petrol", "Turbo Petrol", 160, 253, 1482],
  diesel: ["1.5 CRDi VGT diesel", "Diesel", 116, 250, 1493],
};
const plans: Record<string, Plan> = {
  "renault/duster": {
    source: "https://www.renault.co.in/cars/renault-duster/engine.html",
    engines: {
      small: ["1.0 TCe 100 turbo petrol", "Turbo Petrol", 100, 166, 999],
      large: ["1.3 TCe 160 turbo petrol", "Turbo Petrol", 163, 280, 1333],
    },
    options: [
      ["small", "6-speed manual"], ["large", "6-speed manual"], ["large", "6-speed DCT"],
    ],
  },
  "renault/triber": {
    source: "https://www.renault.co.in/cars/renault-triber/configurator.html",
    engines: {
      petrol: ["1.0 petrol", "Petrol", 72, 96, 999],
    },
    options: [["petrol", "5-speed manual"], ["petrol", "5-speed AMT", ["Emotion"]]],
  },
  "toyota/innova-hycross": {
    source: "https://www.toyotabharat.com/documents/brochures/e-brochure-hycross.pdf",
    engines: {
      petrol: ["2.0 TNGA VVT-i petrol", "Petrol", 174, 205, 1987],
      hybrid: ["2.0 TNGA strong hybrid", "Hybrid", 186, null, 1987],
    },
    options: [["petrol", "Direct Shift CVT", ["GX", "GX (O)"]], ["hybrid", "e-Drive", ["VX", "ZX", "ZX (O)"]]],
  },
  "toyota/urban-cruiser-taisor": {
    source: "https://www.toyotabharat.com/news/2024/tkm-launches-the-all-new-urban-cruiser-taisor-make-your-way-with-the-new-suv.html",
    engines: {
      petrol: ["1.2 petrol", "Petrol", 89.73, null, 1197],
      turbo: ["1.0 turbo petrol", "Turbo Petrol", 100.06, null, 998],
    },
    options: [["petrol", "5-speed manual"], ["petrol", "5-speed AMT"], ["turbo", "5-speed manual"], ["turbo", "6-speed automatic"]],
  },
  "kia/ev6": {
    source: "https://www.kia.com/in/our-vehicles/ev6/specs.html",
    engines: {
      rwd: ["84 kWh single-motor RWD", "Electric", 229, 350, null],
      awd: ["84 kWh dual-motor AWD", "Electric", 325, 605, null],
    },
    batteryKwh: { rwd: 84, awd: 84 },
    options: [["rwd", "Single-speed reduction drive", ["GT-Line"]], ["awd", "Single-speed reduction drive", ["GT-Line AWD"]]],
    specifications: [
      { category: "Dimensions", name: "Length × width × height", value: "4,695 × 1,890 × 1,570 mm" },
      { category: "Dimensions", name: "Wheelbase", value: "2,900 mm" },
      { category: "Performance", name: "DC charging, 10–80%", value: "18 minutes at 350 kW, under manufacturer test conditions" },
    ],
  },
  "tata/tigor": {
    source: "https://cars.tatamotors.com/content/dam/tml/pv/products/tigor/year-2025/cng/promoting-vc/brochures/january-2025/2025-tigor-brochure.pdf",
    engines: { petrol: ["1.2 Revotron", "Petrol", 86, 113, 1199], cng: ["1.2 Revotron iCNG", "CNG", 74.5, 96.5, 1199] },
    options: [["petrol","5-speed manual",trims("XM|XT|XZ|XZ+|XZ+ Lux")],["petrol","5-speed AMT",trims("XT|XZ|XZ+")],["cng","5-speed manual",trims("XT|XZ|XZ+|XZ+ Lux")],["cng","5-speed AMT",trims("XZ|XZ+")]],
  },
  "skoda/kodiaq": {
    source: "https://www.skoda-auto.co.in/models/kodiaq/kodiaq/kodiaq-engines",
    engines: { petrol: ["2.0 TSI", "Turbo Petrol", 204, 320, 1984] },
    options: [["petrol","7-speed DSG AWD",trims("Sportline|Selection L&K")]],
  },
  "maruti-suzuki/invicto": {
    source: "https://www.marutisuzuki.com/corporate/media/press-releases/2023/july/maruti-suzuki-launches-the-invicto-a-new-era-of-luxury-starting",
    engines: { hybrid: ["2.0 strong hybrid system", "Hybrid", 186, null, 1987] },
    options: [["hybrid","e-CVT",trims("Zeta+|Alpha+|Zeta+ (O)")]],
  },
  "hyundai/creta-electric": {
    source: "https://www.hyundai.com/in/en/find-a-car/creta-electric/specification",
    engines: { standard: ["Electric motor 99 kW", "Electric", 135, 255, null], long: ["Electric motor 126 kW", "Electric", 171, 255, null] },
    batteryKwh: { standard: 42, long: 51.4 },
    options: [["standard","Single-speed reduction drive"],["long","Single-speed reduction drive"]],
  },
  "skoda/kushaq": {
    source: "https://www.skoda-auto.co.in/models/kushaq/kushaq",
    engines: { small: ["1.0 TSI", "Turbo Petrol", 115, 178, 999], large: ["1.5 TSI", "Turbo Petrol", 150, 250, 1498] },
    options: [["small","6-speed manual"],["small","8-speed torque-converter automatic"],["large","7-speed DSG"]],
  },
  "mg-motor/astor": {
    source: "https://www.mgmotor.co.in/vehicles/mgastor.html",
    engines: { petrol: ["1.5 VTi petrol", "Petrol", 110, 144, 1498] },
    options: [["petrol","5-speed manual"],["petrol","CVT automatic"]],
  },
  "mg-motor/hector": {
    source: "https://www.mgmotor.co.in/vehicles/mghector",
    engines: { petrol: ["1.5 turbo petrol", "Turbo Petrol", 143, 250, 1451], diesel: ["2.0 turbo diesel", "Diesel", 170, 350, 1956] },
    options: [["petrol","6-speed manual"],["petrol","CVT automatic"],["diesel","6-speed manual"]],
  },
  "mg-motor/hector-plus": {
    source: "https://www.mgmotor.co.in/vehicles/mghector-plus-7-seater.html",
    engines: { petrol: ["1.5 turbo petrol", "Turbo Petrol", 143, 250, 1451], diesel: ["2.0 turbo diesel", "Diesel", 170, 350, 1956] },
    options: [["petrol","6-speed manual"],["petrol","CVT automatic"],["diesel","6-speed manual"]],
  },
  "mg-motor/comet-ev": {
    source: "https://www.mgmotor.co.in/vehicles/comet-ev-electric-car-in-india/specifications",
    engines: { motor: ["Permanent magnet synchronous motor", "Electric", 42, 110, null] },
    batteryKwh: { motor: 17.3 },
    options: [["motor","Single-speed reduction drive"]],
  },
  "mg-motor/windsor-ev": {
    source: "https://dealers.mgmotor.co.in/files/banner_images/349472/2151_1746535393_NewWindsorEVPROBrochure.pdf",
    engines: { standard: ["Permanent magnet synchronous motor", "Electric", 136, 200, null], pro: ["Permanent magnet synchronous motor", "Electric", 136, 200, null] },
    batteryKwh: { standard: 38, pro: 52.9 },
    options: [["standard","Single-speed reduction drive",trims("Excite|Exclusive|Essence")],["pro","Single-speed reduction drive",trims("Exclusive Pro|Essence Pro")]],
  },
  "tata/curvv-ev": {
    source: "https://ev.tatamotors.com/content/dam/tml/ev/products/curvv/year-2024/ev/promoting-vc/brochure/curvv-ev-brochure.pdf",
    engines: { standard: ["Electric motor 110 kW", "Electric", 150, 215, null], long: ["Electric motor 123 kW", "Electric", 167, 215, null] },
    batteryKwh: { standard: 45, long: 55 },
    options: [["standard","Single-speed reduction drive"],["long","Single-speed reduction drive"]],
  },
  "tata/tiago-ev": {
    source: "https://prod-ev.tatamotors.com/content/dam/tml/ev/products/tiago/year-2025/ev/promoting-vc/brochure/tigao-ev-brochure.pdf",
    engines: { standard: ["Electric motor 45 kW", "Electric", 61.2, 110, null], long: ["Electric motor 55 kW", "Electric", 74.8, 114, null] },
    batteryKwh: { standard: 19.2, long: 24 },
    options: [["standard","Single-speed reduction drive"],["long","Single-speed reduction drive"]],
  },
  "tata/nexon-ev": {
    source: "https://prod-ev.tatamotors.com/nexon/ev/specifications.html",
    engines: { long: ["Gen-2 electric motor 106 kW", "Electric", 144.2, 215, null] },
    batteryKwh: { long: 45 },
    options: [["long","Single-speed reduction drive"]],
  },
  "tata/curvv": {
    source: "https://cars.tatamotors.com/content/dam/tml/pv/products/curvv/year-2024/ice/promoting-vc/brochures/october/CURVV%20BROCHURE-SHAPED%20FOR%20YOU.pdf",
    engines: { petrol: ["1.2 Revotron turbo", "Turbo Petrol", 120, 170, 1199], hyperion: ["1.2 Hyperion GDI", "Turbo Petrol", 125, 225, 1198], diesel: ["1.5 Kryojet", "Diesel", 118, 260, 1497] },
    options: [["petrol","6-speed manual"],["petrol","7-speed DCA"],["hyperion","6-speed manual"],["hyperion","7-speed DCA"],["diesel","6-speed manual"],["diesel","7-speed DCA"]],
  },
  "tata/harrier": {
    source: "https://tatamotors-prod.adobecqms.net/harrier/ice/price.html",
    engines: { petrol: ["1.5 Hyperion turbo GDI", "Turbo Petrol", 170, 280, 1498], diesel: ["2.0 Kryotec turbo diesel", "Diesel", 170, 350, 1956] },
    options: [["petrol","6-speed manual"],["petrol","6-speed automatic"],["diesel","6-speed manual"],["diesel","6-speed automatic"]],
  },
  "tata/safari": {
    source: "https://tatamotors-prod.adobecqms.net/content/dam/tml/pv/products/safari/year-2025/ice/promoting-vc/brochure/dec/safari_master-brochure.pdf",
    engines: { petrol: ["1.5 Hyperion turbo GDI", "Turbo Petrol", 170, 280, 1498], diesel: ["2.0 Kryotec turbo diesel", "Diesel", 170, 350, 1956] },
    options: [["petrol","6-speed manual",trims("Smart|Pure X|Adventure X+|Accomplished X|Accomplished X+|Accomplished Ultra|Accomplished Ultra Red #DARK")],["petrol","6-speed automatic",trims("Pure X|Accomplished X|Accomplished X+|Accomplished Ultra|Accomplished Ultra Red #DARK")],["diesel","6-speed manual",trims("Smart|Pure X|Adventure X+|Accomplished X|Accomplished X+|Accomplished X+ Stealth")],["diesel","6-speed automatic",trims("Pure X|Accomplished X|Accomplished X+|Accomplished X+ Stealth")]],
  },
  "skoda/kylaq": {
    source: "https://www.skoda-auto.co.in/models/kylaq/kylaq/engine",
    engines: { turbo: ["1.0 TSI", "Turbo Petrol", 115, 178, 999] },
    options: [["turbo","6-speed manual"],["turbo","6-speed torque-converter automatic"]],
  },
  "skoda/slavia": {
    source: "https://www.skoda-auto.co.in/models/slavia/slavia",
    engines: { small: ["1.0 TSI", "Turbo Petrol", 115, 178, 999], large: ["1.5 TSI EVO", "Turbo Petrol", 150, 250, 1498] },
    options: [["small","6-speed manual"],["small","8-speed torque-converter automatic"],["large","7-speed DSG"]],
  },
  "volkswagen/taigun": {
    source: "https://www.volkswagen.co.in/en/models/taigun.html/__layer/layers/specifications/taigun/master.layer",
    engines: { small: ["1.0 TSI", "Turbo Petrol", 115, 178, 999], large: ["1.5 TSI EVO ACT", "Turbo Petrol", 150, 250, 1498] },
    options: [["small","6-speed manual"],["small","8-speed automatic"],["large","7-speed DSG"]],
  },
  "volkswagen/virtus": {
    source: "https://www.volkswagen.co.in/idhub/content/dam/onehub_pkw/importers/in/models/virtus/virtus-brochure.pdf",
    engines: { small: ["1.0 TSI", "Turbo Petrol", 115, 178, 999], large: ["1.5 TSI EVO ACT", "Turbo Petrol", 150, 250, 1498] },
    options: [["small","6-speed manual"],["small","6-speed automatic"],["large","6-speed manual"],["large","7-speed DSG"]],
  },
  "maruti-suzuki/victoris": {
    source: "https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/victoris/documents/Arena-Victoris-Brochure.pdf",
    engines: { petrol: ["1.5 K15C Smart Hybrid", "Petrol", 103.06, 139, 1462], cng: ["1.5 K15C S-CNG", "CNG", 87.8, 121.5, 1462], hybrid: ["1.5 M15D strong hybrid engine", "Hybrid", 92.45, 122, 1490] },
    options: [["petrol","5-speed manual",trims("LXi|VXi|ZXi|ZXi(O)|ZXi+|ZXi+(O)")],["petrol","6-speed automatic",trims("VXi|ZXi|ZXi(O)|ZXi+|ZXi+(O)")],["petrol","6-speed automatic AllGrip AWD",trims("ZXi+|ZXi+(O)")],["cng","5-speed manual",trims("LXi|VXi|ZXi")],["hybrid","e-CVT",trims("VXi|ZXi|ZXi(O)|ZXi+|ZXi+(O)")]],
  },
  "maruti-suzuki/xl6": {
    source: "https://www.marutisuzuki.com/corporate/media/press-releases/2022/april/nexa-launches-the-all-new-xl6-time-to-indulge",
    engines: { petrol: ["1.5 K-series Smart Hybrid", "Petrol", 103.06, 136.8, 1462] },
    options: [["petrol","5-speed manual"],["petrol","6-speed automatic"]],
  },
  "tata/nexon": {
    source: "https://cars.tatamotors.com/content/dam/tml/pv/products/nexon/year-2025/ice/promoting-vc/brochures/jan-2025/nexon-brochure-jan.pdf",
    engines: {
      petrol: ["1.2 Revotron turbo", "Turbo Petrol", 120, 170, 1199],
      diesel: ["1.5 Revotorq turbo", "Diesel", 115, 260, 1497],
      cng: ["1.2 Revotron iCNG", "CNG", 100, 170, 1199],
    },
    options: [["petrol","5-speed manual"],["petrol","6-speed manual"],["petrol","6-speed AMT"],["petrol","7-speed DCA"],["diesel","6-speed manual"],["diesel","6-speed AMT"],["cng","6-speed manual"]],
  },
  "tata/punch": {
    source: "https://tatamotors-prod.adobecqms.net/content/dam/tml/pv/products/punch/year-2026/ice/promoting-vc/brochures/november/new-tata-punch-brochure.pdf",
    engines: { petrol: ["1.2 Revotron", "Petrol", 88, 115, 1199], cng: ["1.2 Revotron iCNG", "CNG", 73.5, 103, 1199], turbo: ["1.2 iTurbo", "Turbo Petrol", 120, 170, 1199] },
    options: [["petrol","5-speed manual"],["petrol","5-speed AMT"],["cng","5-speed manual"],["cng","5-speed AMT"],["turbo","6-speed manual"]],
  },
  "tata/tiago": {
    source: "https://cars.tatamotors.com/content/dam/tml/pv/products/tiago/year-2025/ice/promoting-vc/brochure/january-2025/2025-tiago-brochure.pdf",
    engines: { petrol: ["1.2 Revotron", "Petrol", 86, 113, 1199], cng: ["1.2 Revotron iCNG", "CNG", 73.4, 95, 1199] },
    options: [["petrol","5-speed manual",trims("XE|XM|XT|XZ|XT+")],["petrol","5-speed AMT",trims("XT|XZ|XT+")],["cng","5-speed manual",trims("XM|XT|XZ|XT+")],["cng","5-speed AMT",trims("XT|XZ|XT+")]],
  },
  "tata/altroz": {
    source: "https://cars.tatamotors.com/content/dam/tml/pv/products/altroz/year-2025/ice/promoting-vc/brochure/january/main-brochure.pdf",
    engines: { petrol: ["1.2 Revotron", "Petrol", 88, 115, 1199], cng: ["1.2 iCNG", "CNG", 73.5, 103, 1199], diesel: ["1.5 Revotorq turbo", "Diesel", 90, 200, 1497] },
    options: [["petrol","5-speed manual"],["petrol","6-speed DCA"],["cng","5-speed manual"],["diesel","5-speed manual"]],
  },
  "toyota/fortuner": {
    source: "https://www.toyotabharat.com/documents/brochures/fortuner-mmc/combined-specsheet.pdf",
    engines: { diesel: ["2.8 D-4D turbo", "Diesel", 204, 420, 2755], dieselAt: ["2.8 D-4D turbo", "Diesel", 204, 500, 2755], petrol: ["2.7 VVT-i", "Petrol", 166, 245, 2694] },
    options: [["diesel","6-speed manual"],["dieselAt","6-speed automatic"],["petrol","5-speed manual"],["petrol","6-speed automatic"]],
  },
  "toyota/innova-crysta": {
    source: "https://www.toyotabharat.com/showroom/innova-crysta/",
    engines: { diesel: ["2.4 GD turbo diesel", "Diesel", 150, 343, 2393] },
    options: [["diesel","5-speed manual",trims("GX|GX+|VX|ZX")]],
  },
  "toyota/urban-cruiser-hyryder": {
    source: "https://www.toyotabharat.com/showroom/urbancruiser-hyryder/",
    engines: { petrol: ["1.5 K-series Neo Drive", "Petrol", 102, 135, 1462], hybrid: ["1.5 TNGA strong hybrid (system output)", "Hybrid", 115.56, 141, 1490], cng: ["1.5 K-series E-CNG", "CNG", 100.6, 136, 1462] },
    options: [["petrol","5-speed manual"],["petrol","6-speed automatic"],["hybrid","e-Drive"],["cng","5-speed manual"]],
  },
  "toyota/glanza": {
    source: "https://www.toyotabharat.com/showroom/glanza/index.html",
    engines: { petrol: ["1.2 K-series", "Petrol", 90.9, 112.4, 1197], cng: ["1.2 E-CNG", "CNG", 82.9, 112.4, 1197] },
    options: [["petrol","5-speed manual",trims("E|S|G|V")],["petrol","5-speed AMT",trims("S|G|V")],["cng","5-speed manual",trims("S|G")]],
  },
  "kia/seltos": {
    source: "https://www.kia.com/content/dam/kia2/in/en/our-vehicles/new-seltos/showroom/Kia_Seltos_Desktop_Brochure.pdf",
    engines: { ...kiaEngines, petrol: ["Smartstream G1.5 petrol", "Petrol", 113.4, 144, 1497] },
    specifications: [
      { category: "Dimensions", name: "Length × width × height", value: "4,460 × 1,830 × 1,635 mm" },
      { category: "Dimensions", name: "Wheelbase", value: "2,690 mm" },
    ],
    options: [
      ["petrol", "6-speed manual"], ["petrol", "IVT"],
      ["turbo", "6-speed iMT"], ["turbo", "7-speed DCT"],
      ["diesel", "6-speed manual"], ["diesel", "6-speed automatic"],
    ],
  },
  "kia/carens-clavis-ev": {
    source: "https://www.kia.com/content/dam/kia2/in/en/our-vehicles/kia-carens-clavis-ev/showroom/Carens_Clavis_EV_Brochure_Desktop.pdf",
    engines: {
      standard: ["42 kWh electric motor, 99 kW", "Electric", 134.6, 255, null],
      long: ["51.4 kWh electric motor, 126 kW", "Electric", 171.3, 255, null],
    },
    batteryKwh: { standard: 42, long: 51.4 },
    ranges: { standard: "404 km", long: "490 km" },
    options: [["standard", "Single-speed reduction drive"], ["long", "Single-speed reduction drive"]],
  },
  "kia/carens-clavis": {
    source: "https://www.kia.com/content/dam/kia2/in/en/our-vehicles/kia-clavis/broc/Kia_Carens_Clavis_2026_Desktop.pdf",
    engines: { ...kiaEngines, cng: ["1.5 bi-fuel CNG", "CNG", 96, 123.2, 1497] },
    options: [
      ["petrol", "6-speed manual", trims("HTE|HTE(O)|HTE(EX)")],
      ["cng", "6-speed manual", trims("HTE|HTE(O)")],
      ["turbo", "6-speed manual", trims("HTE(O)|HTE(EX)|HTK+(O)|HTX+ 7-seat")],
      ["turbo", "6-speed iMT", trims("HTX+ 7-seat")],
      ["turbo", "7-speed DCT", trims("HTE(O)|HTE(EX)|HTK+|HTK+(O)|HTX(O)|GTX|HTX+|GTX+|X-Line")],
      ["diesel", "6-speed manual", trims("HTE(O)|HTE(EX)|HTK+|HTK+(O)|HTX")],
      ["diesel", "6-speed automatic", trims("HTE(O)|HTK+")],
    ],
  },
  "kia/syros": {
    source: "https://www.kia.com/content/dam/kia2/in/en/our-vehicles/syros/KiaSyrosBrochure2026-M.pdf",
    engines: {
      turbo: ["Smartstream 1.0 T-GDi petrol", "Turbo Petrol", 120, 172, 998],
      diesel: kiaEngines.diesel,
    },
    options: [
      ["turbo", "6-speed manual", trims("HTE|HTE(O)|HTK(EX)|HTK+|HTK+(O)")],
      ["turbo", "7-speed DCT", trims("HTK+|HTK+(O)|HTX|HTX(O)")],
      ["diesel", "6-speed manual", trims("HTE(O)|HTK(EX)|HTK+|HTK+(O)")],
      ["diesel", "6-speed automatic", trims("HTK+|HTK+(O)|HTX|HTX(O)")],
    ],
  },
  "maruti-suzuki/dzire": {
    source: "https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/dzire/brochures/Dzire_brochure_Vertical.pdf",
    engines: {
      petrol: ["Z12E 1.2 petrol", "Petrol", 82.93, 112.4, 1197],
      cng: ["Z12E 1.2 S-CNG", "CNG", 69.75, 101.8, 1197],
    },
    options: [
      ["petrol", "5-speed manual", trims("LXi|VXi|ZXi|ZXi+")],
      ["petrol", "5-speed AMT", trims("VXi|ZXi|ZXi+")],
      ["cng", "5-speed manual", trims("VXi|ZXi")],
      ["cng", "5-speed AMT", trims("VXi|ZXi")],
    ],
  },
  "maruti-suzuki/ertiga": {
    source: "https://www.marutisuzuki.com/ertiga/price-in-new-delhi",
    engines: {
      petrol: ["K15C 1.5 Smart Hybrid petrol", "Petrol", 103.06, 139, 1462],
      cng: ["K15C 1.5 S-CNG", "CNG", 87.8, 121.5, 1462],
    },
    options: [
      ["petrol", "5-speed manual", trims("LXi|VXi|ZXi|ZXi+")],
      ["petrol", "6-speed automatic", trims("VXi|ZXi|ZXi+")],
      ["cng", "5-speed manual", trims("VXi|ZXi")],
    ],
  },
  "maruti-suzuki/alto-k10": {
    source: "https://www.marutisuzuki.com/alto-k10/price-in-delhi",
    engines: {
      petrol: ["K10C 1.0 petrol", "Petrol", 68.5, 89, 998],
      cng: ["K10C 1.0 S-CNG", "CNG", 56.7, 82.1, 998],
    },
    options: [
      ["petrol", "5-speed manual", trims("Std(O)|LXi(O)|VXi(O)|VXi+(O)")],
      ["petrol", "5-speed AGS", trims("VXi(O)|VXi+(O)")],
      ["cng", "5-speed manual", trims("LXi(O)|VXi(O)")],
    ],
  },
  "maruti-suzuki/brezza": {
    source: "https://www.marutisuzuki.com/arena/brezza/price",
    engines: {
      petrol: ["K15C 1.5 Smart Hybrid", "Petrol", 103.1, 139, 1462],
      turbo: ["K10C 1.0 Turbo Boosterjet", "Turbo Petrol", 110.12, 170, 998],
      cng: ["K15C 1.5 S-CNG", "CNG", 87.78, 121.5, 1462],
    },
    options: [
      ["petrol", "6-speed manual", trims("LXi|VXi|ZXi|ZXi+")],
      ["petrol", "6-speed automatic", trims("VXi|ZXi|ZXi+")],
      ["turbo", "6-speed manual", trims("LXi|VXi|ZXi|ZXi+")],
      ["cng", "6-speed manual", trims("LXi|VXi|ZXi")],
    ],
  },
  "maruti-suzuki/swift": {
    source: "https://www.marutisuzuki.com/swift/price-in-new-delhi",
    engines: {
      petrol: ["Z12E 1.2 petrol", "Petrol", 82.93, 112.4, 1197],
      cng: ["Z12E 1.2 S-CNG", "CNG", 69.75, 101.8, 1197],
    },
    options: [
      ["petrol", "5-speed manual", trims("LXi|VXi|VXi(O)|ZXi|ZXi+")],
      ["petrol", "5-speed AMT", trims("VXi|VXi(O)|ZXi|ZXi+")],
      ["cng", "5-speed manual", trims("VXi|VXi(O)|ZXi")],
      ["cng", "5-speed AMT", trims("VXi|VXi(O)|ZXi")],
    ],
  },
  "maruti-suzuki/wagon-r": {
    source: "https://www.marutisuzuki.com/wagon-r/price-in-new-delhi",
    engines: {
      small: ["K10C 1.0 petrol", "Petrol", 68.65, 91.1, 998],
      large: ["K12 1.2 petrol", "Petrol", 90.9, 113.7, 1197],
      cng: ["K10C 1.0 S-CNG", "CNG", 56.7, 82.1, 998],
    },
    options: [
      ["small", "5-speed manual", trims("LXi|VXi")],
      ["small", "5-speed AGS", trims("VXi")],
      ["large", "5-speed manual", trims("ZXi|ZXi+")],
      ["large", "5-speed AGS", trims("ZXi|ZXi+")],
      ["cng", "5-speed manual", trims("LXi|VXi")],
    ],
  },
  "maruti-suzuki/s-presso": {
    source: "https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/s-presso/brochures/S-presso-Brochure.pdf",
    engines: {
      petrol: ["K10C 1.0 petrol", "Petrol", 68.524, 91.1, 998],
      cng: ["K10C 1.0 S-CNG", "CNG", 56.696, 82.1, 998],
    },
    options: [
      ["petrol", "5-speed manual", trims("Std(O)|LXi(O)|VXi(O)|VXi+(O)")],
      ["petrol", "5-speed AGS", trims("VXi(O)|VXi+(O)")],
      ["cng", "5-speed manual", trims("LXi(O)|VXi(O)")],
    ],
  },
  "maruti-suzuki/celerio": {
    source: "https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/celerio/brochures/Arena-Celerio-Brochure.pdf",
    engines: {
      petrol: ["K10C 1.0 petrol", "Petrol", 68.5, 91.1, 998],
      cng: ["K10C 1.0 S-CNG", "CNG", 56.6, 82.1, 998],
    },
    options: [
      ["petrol", "5-speed manual", trims("LXi|VXi|ZXi|ZXi+")],
      ["petrol", "5-speed AGS", trims("VXi|ZXi|ZXi+")],
      ["cng", "5-speed manual", trims("VXi")],
    ],
  },
};

export function applyPowertrainPlans(vehicle: Vehicle): Vehicle {
  const plan = plans[(vehicle.manufacturerSlug + "/" + vehicle.slug).toLowerCase()];
  if (!plan || vehicle.status !== "Active") return vehicle;
  return { ...vehicle, generations: vehicle.generations.map((gen, n) => {
    if (n) return gen;
    const base = gen.variants[0];
    const source = { sourceName: vehicle.manufacturerName + " India specifications", sourceUrl: plan.source,
      verificationDate: "2026-05-26", claimType: "Official" as const };
    const variants = plan.options.map(([key, transmission, availableTrims], i): VehicleVariant => {
      const [engineLabel, fuelType, powerPs, torqueNm, displacementCc] = plan.engines[key];
      return { ...base, id: vehicle.id + "-powertrain-" + i, name: engineLabel + " · " + transmission,
        trimLevel: availableTrims?.join(", ") ?? "", availableTrims, engineLabel, fuelType, transmission,
        driveType: key === "rwd" ? "RWD" : key === "awd" ? "AWD" : base.driveType,
        powerPs, powerBhp: null, torqueNm, displacementCc,
        priceMinInr: null, priceMaxInr: null, priceType: "Unavailable", mileageKmpl: plan.ranges?.[key] ?? null,
        mileageType: plan.ranges?.[key] ? "Range (ARAI)" : "Unavailable", isReferenceVariant: i === 0, keyHighlights: [],
        specifications: [
          { id: vehicle.id + "-e-" + i, category: "Engine", name: "Engine", value: engineLabel, attribution: source },
          { id: vehicle.id + "-t-" + i, category: "Transmission", name: "Transmission", value: transmission, attribution: source },
          { id: vehicle.id + "-p-" + i, category: "Engine", name: "Manufacturer output", value: powerPs + " PS" + (torqueNm === null ? "" : " / " + torqueNm + " Nm"), attribution: source },
          { id: vehicle.id + "-v-" + i, category: "Engine", name: "Available trims", value: availableTrims?.join(", ") ?? "Not yet verified", attribution: source },
          ...(plan.batteryKwh?.[key] ? [{ id: vehicle.id + "-battery-" + i, category: "Engine" as const, name: "Battery capacity", value: plan.batteryKwh[key] + " kWh", attribution: source }] : []),
          ...(plan.specifications ?? []).map((s, n) => ({ ...s, id: vehicle.id + "-detail-" + i + "-" + n, attribution: source })),
        ] };
    });
    return { ...gen, variants, sources: [source, ...gen.sources.filter(s => s.sourceUrl !== plan.source)] };
  }) };
}






