export type ScientificConstantCategory =
  | "Universal" | "Electromagnetic" | "Atomic & Nuclear"
  | "Physico-Chem" | "Adopted Values" | "Other";
export type ScientificConstant = {
  id: string;
  symbol: string;
  name: string;
  category: ScientificConstantCategory;
  value: number;
};

export const SCIENTIFIC_CONSTANTS: ScientificConstant[] = [
  { id: "h", symbol: "h", name: "Hằng số Planck", category: "Universal", value: 6.626070040e-34 },
  { id: "hbar", symbol: "ℏ", name: "Hằng số Planck rút gọn", category: "Universal", value: 1.054571800e-34 },
  { id: "c0", symbol: "c₀", name: "Tốc độ ánh sáng trong chân không", category: "Universal", value: 299792458 },
  { id: "epsilon0", symbol: "ε₀", name: "Hằng số điện môi chân không", category: "Universal", value: 8.854187817e-12 },
  { id: "mu0", symbol: "μ₀", name: "Độ từ thẩm chân không", category: "Universal", value: 1.2566370614e-6 },
  { id: "z0", symbol: "Z₀", name: "Trở kháng đặc trưng chân không", category: "Universal", value: 376.730313461 },
  { id: "G", symbol: "G", name: "Hằng số hấp dẫn Newton", category: "Universal", value: 6.67408e-11 },
  { id: "lP", symbol: "lₚ", name: "Chiều dài Planck", category: "Universal", value: 1.616229e-35 },
  { id: "tP", symbol: "tₚ", name: "Thời gian Planck", category: "Universal", value: 5.39116e-44 },

  { id: "muN", symbol: "μN", name: "Từ tính hạt nhân", category: "Electromagnetic", value: 5.050783699e-27 },
  { id: "muB", symbol: "μB", name: "Từ tính Bohr", category: "Electromagnetic", value: 9.274009994e-24 },
  { id: "e", symbol: "e", name: "Điện tích sơ cấp", category: "Electromagnetic", value: 1.6021766208e-19 },
  { id: "Phi0", symbol: "Φ₀", name: "Lượng tử từ thông", category: "Electromagnetic", value: 2.067833831e-15 },
  { id: "G0", symbol: "G₀", name: "Lượng tử dẫn điện", category: "Electromagnetic", value: 7.7480917310e-5 },
  { id: "KJ", symbol: "KJ", name: "Hằng số Josephson", category: "Electromagnetic", value: 483597.8525e9 },
  { id: "RK", symbol: "RK", name: "Hằng số von Klitzing", category: "Electromagnetic", value: 25812.8074555 },

  { id: "mp", symbol: "mₚ", name: "Khối lượng proton", category: "Atomic & Nuclear", value: 1.672621898e-27 },
  { id: "mn", symbol: "mₙ", name: "Khối lượng neutron", category: "Atomic & Nuclear", value: 1.674927471e-27 },
  { id: "me", symbol: "mₑ", name: "Khối lượng electron", category: "Atomic & Nuclear", value: 9.10938356e-31 },
  { id: "mmu", symbol: "mμ", name: "Khối lượng muon", category: "Atomic & Nuclear", value: 1.883531594e-28 },
  { id: "a0", symbol: "a₀", name: "Bán kính Bohr", category: "Atomic & Nuclear", value: 0.52917721067e-10 },
  { id: "alpha", symbol: "α", name: "Hằng số cấu trúc tinh tế", category: "Atomic & Nuclear", value: 7.2973525664e-3 },
  { id: "re", symbol: "rₑ", name: "Bán kính electron cổ điển", category: "Atomic & Nuclear", value: 2.8179403227e-15 },
  { id: "lambdaC", symbol: "λc", name: "Bước sóng Compton electron", category: "Atomic & Nuclear", value: 2.4263102367e-12 },
  { id: "gammaP", symbol: "γₚ", name: "Tỉ số hồi chuyển từ proton", category: "Atomic & Nuclear", value: 2.675221900e8 },
  { id: "lambdaCp", symbol: "λcₚ", name: "Bước sóng Compton proton", category: "Atomic & Nuclear", value: 1.32140985396e-15 },
  { id: "lambdaCn", symbol: "λcₙ", name: "Bước sóng Compton neutron", category: "Atomic & Nuclear", value: 1.31959090481e-15 },
  { id: "Rinf", symbol: "R∞", name: "Hằng số Rydberg", category: "Atomic & Nuclear", value: 10973731.568508 },
  { id: "muP", symbol: "μₚ", name: "Mômen từ proton", category: "Atomic & Nuclear", value: 1.4106067873e-26 },
  { id: "muE", symbol: "μₑ", name: "Mômen từ electron", category: "Atomic & Nuclear", value: -928.4764620e-26 },
  { id: "muNn", symbol: "μₙ", name: "Mômen từ neutron", category: "Atomic & Nuclear", value: -0.96623650e-26 },
  { id: "muMu", symbol: "μμ", name: "Mômen từ muon", category: "Atomic & Nuclear", value: -4.49044826e-26 },
  { id: "mTau", symbol: "mτ", name: "Khối lượng tau", category: "Atomic & Nuclear", value: 3.16747e-27 },

  { id: "u", symbol: "u", name: "Đơn vị khối lượng nguyên tử", category: "Physico-Chem", value: 1.660539040e-27 },
  { id: "F", symbol: "F", name: "Hằng số Faraday", category: "Physico-Chem", value: 96485.33289 },
  { id: "NA", symbol: "NA", name: "Hằng số Avogadro", category: "Physico-Chem", value: 6.022140857e23 },
  { id: "k", symbol: "k", name: "Hằng số Boltzmann", category: "Physico-Chem", value: 1.38064852e-23 },
  { id: "Vm", symbol: "Vm", name: "Thể tích mol khí lý tưởng", category: "Physico-Chem", value: 22.710947e-3 },
  { id: "R", symbol: "R", name: "Hằng số khí mol", category: "Physico-Chem", value: 8.3144598 },
  { id: "c1", symbol: "c₁", name: "Hằng số bức xạ thứ nhất", category: "Physico-Chem", value: 3.741771790e-16 },
  { id: "c2", symbol: "c₂", name: "Hằng số bức xạ thứ hai", category: "Physico-Chem", value: 1.43877736e-2 },
  { id: "sigma", symbol: "σ", name: "Hằng số Stefan–Boltzmann", category: "Physico-Chem", value: 5.670367e-8 },

  { id: "g", symbol: "g", name: "Gia tốc trọng trường chuẩn", category: "Adopted Values", value: 9.80665 },
  { id: "atm", symbol: "atm", name: "Áp suất khí quyển chuẩn", category: "Adopted Values", value: 101325 },
  { id: "RK90", symbol: "RK-90", name: "Giá trị chuyển đổi von Klitzing", category: "Adopted Values", value: 25812.807 },
  { id: "KJ90", symbol: "KJ-90", name: "Giá trị chuyển đổi Josephson", category: "Adopted Values", value: 483597.9e9 },
  { id: "t", symbol: "t", name: "Nhiệt độ Celsius tuyệt đối", category: "Other", value: 273.15 },
];

export type ConversionCategory =
  | "Length" | "Area" | "Volume" | "Mass" | "Velocity"
  | "Pressure" | "Energy" | "Power" | "Temperature";
export type MeasurementConversion = {
  id: string;
  category: ConversionCategory;
  from: string;
  to: string;
  label: string;
  factor?: number;
  convert?: (value: number) => number;
};

export const MEASUREMENT_CONVERSIONS: MeasurementConversion[] = [
  { id: "in-cm", category: "Length", from: "in", to: "cm", label: "inch → centimet", factor: 2.54 },
  { id: "cm-in", category: "Length", from: "cm", to: "in", label: "centimet → inch", factor: 50 / 127 },
  { id: "ft-m", category: "Length", from: "ft", to: "m", label: "foot → metre", factor: 0.3048 },
  { id: "m-ft", category: "Length", from: "m", to: "ft", label: "metre → foot", factor: 1250 / 381 },
  { id: "yd-m", category: "Length", from: "yd", to: "m", label: "yard → metre", factor: 0.9144 },
  { id: "m-yd", category: "Length", from: "m", to: "yd", label: "metre → yard", factor: 1250 / 1143 },
  { id: "mile-km", category: "Length", from: "mile", to: "km", label: "mile → kilometre", factor: 1.609344 },
  { id: "km-mile", category: "Length", from: "km", to: "mile", label: "kilometre → mile", factor: 0.6213711922 },
  { id: "nmi-m", category: "Length", from: "n mile", to: "m", label: "nautical mile → metre", factor: 1852 },
  { id: "m-nmi", category: "Length", from: "m", to: "n mile", label: "metre → nautical mile", factor: 1 / 1852 },
  { id: "pc-km", category: "Length", from: "pc", to: "km", label: "parsec → kilometre", factor: 3.085678e13 },
  { id: "km-pc", category: "Length", from: "km", to: "pc", label: "kilometre → parsec", factor: 3.24077885e-14 },

  { id: "acre-m2", category: "Area", from: "acre", to: "m²", label: "acre → square metre", factor: 4046.856 },
  { id: "m2-acre", category: "Area", from: "m²", to: "acre", label: "square metre → acre", factor: 0.0002471054073 },

  { id: "galus-l", category: "Volume", from: "gal(US)", to: "L", label: "US gallon → litre", factor: 3.785412 },
  { id: "l-galus", category: "Volume", from: "L", to: "gal(US)", label: "litre → US gallon", factor: 0.26417203373 },
  { id: "galuk-l", category: "Volume", from: "gal(UK)", to: "L", label: "UK gallon → litre", factor: 4.54609 },
  { id: "l-galuk", category: "Volume", from: "L", to: "gal(UK)", label: "litre → UK gallon", factor: 0.2199692483 },

  { id: "oz-g", category: "Mass", from: "oz", to: "g", label: "ounce → gram", factor: 28.34952 },
  { id: "g-oz", category: "Mass", from: "g", to: "oz", label: "gram → ounce", factor: 0.03527396584 },
  { id: "lb-kg", category: "Mass", from: "lb", to: "kg", label: "pound → kilogram", factor: 0.4535924 },
  { id: "kg-lb", category: "Mass", from: "kg", to: "lb", label: "kilogram → pound", factor: 2.204622476 },

  { id: "kmh-ms", category: "Velocity", from: "km/h", to: "m/s", label: "kilometre/hour → metre/second", factor: 0.2777777778 },
  { id: "ms-kmh", category: "Velocity", from: "m/s", to: "km/h", label: "metre/second → kilometre/hour", factor: 3.6 },

  { id: "atm-pa", category: "Pressure", from: "atm", to: "Pa", label: "atmosphere → pascal", factor: 101325 },
  { id: "pa-atm", category: "Pressure", from: "Pa", to: "atm", label: "pascal → atmosphere", factor: 9.869232667e-6 },
  { id: "mmhg-pa", category: "Pressure", from: "mmHg", to: "Pa", label: "mmHg → pascal", factor: 133.3224 },
  { id: "pa-mmhg", category: "Pressure", from: "Pa", to: "mmHg", label: "pascal → mmHg", factor: 0.00750061505 },
  { id: "kgfcm2-pa", category: "Pressure", from: "kgf/cm²", to: "Pa", label: "kgf/cm² → pascal", factor: 98066.5 },
  { id: "pa-kgfcm2", category: "Pressure", from: "Pa", to: "kgf/cm²", label: "pascal → kgf/cm²", factor: 1.019716213e-5 },
  { id: "lbfin2-kpa", category: "Pressure", from: "lbf/in²", to: "kPa", label: "psi → kilopascal", factor: 6.894757 },
  { id: "kpa-lbfin2", category: "Pressure", from: "kPa", to: "lbf/in²", label: "kilopascal → psi", factor: 0.1450377439 },

  { id: "kgfm-j", category: "Energy", from: "kgf·m", to: "J", label: "kgf·m → joule", factor: 9.80665 },
  { id: "j-kgfm", category: "Energy", from: "J", to: "kgf·m", label: "joule → kgf·m", factor: 0.1019716213 },
  { id: "j-cal", category: "Energy", from: "J", to: "cal", label: "joule → calorie (15°C)", factor: 0.2389029576 },
  { id: "cal-j", category: "Energy", from: "cal", to: "J", label: "calorie (15°C) → joule", factor: 4.1858 },

  { id: "hp-kw", category: "Power", from: "hp", to: "kW", label: "horsepower → kilowatt", factor: 0.7457 },
  { id: "kw-hp", category: "Power", from: "kW", to: "hp", label: "kilowatt → horsepower", factor: 1.341021859 },

  { id: "f-c", category: "Temperature", from: "°F", to: "°C", label: "Fahrenheit → Celsius", convert: value => (value - 32) * 5 / 9 },
  { id: "c-f", category: "Temperature", from: "°C", to: "°F", label: "Celsius → Fahrenheit", convert: value => value * 9 / 5 + 32 },
];

export function findScientificConstant(id: string): ScientificConstant | undefined {
  return SCIENTIFIC_CONSTANTS.find(item => item.id === id);
}

export function convertMeasurement(value: number, id: string): number {
  if (!Number.isFinite(value)) throw new RangeError("Data ERROR");
  const conversion = MEASUREMENT_CONVERSIONS.find(item => item.id === id);
  if (!conversion) throw new RangeError("Data ERROR");
  const result = conversion.convert ? conversion.convert(value) : value * (conversion.factor ?? 1);
  if (!Number.isFinite(result)) throw new RangeError("Math ERROR");
  return result;
}
