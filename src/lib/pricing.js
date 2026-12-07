export const DEFAULT_RATES = {
  binding_base: { paperback: 180, hardcover: 900, coil: 250, saddle: 90 },
  ink_rate: { std_bw: 1.2, prem_bw: 1.6, std_col: 4.5, prem_col: 7 },
  paper_rate: { w70: 0, cream80: 0.3, coated115: 0.9 },
  size_multiplier: { pocket: 0.85, a5: 1.0, trade: 1.1, square: 1.3, a4: 1.6 },
  finish_addon: { gloss: 0, matte: 40, soft: 90 },
  discount_tiers: [{ min: 500, pct: 30 }, { min: 100, pct: 22 }, { min: 50, pct: 15 }, { min: 10, pct: 8 }],
};

export const BINDING_LIMITS = { paperback: [24, 800], hardcover: [24, 800], coil: [3, 470], saddle: [4, 48] };

export const OPTIONS = {
  size: [["pocket", "Pocket", "4.25 × 6.87 in"], ["a5", "A5", "5.83 × 8.27 in"], ["trade", "US Trade", "6 × 9 in"], ["square", "Square", "8 × 8 in"], ["a4", "A4", "8.27 × 11.69 in"]],
  ink: [["std_bw", "Standard B&W"], ["prem_bw", "Premium B&W"], ["std_col", "Standard Colour"], ["prem_col", "Premium Colour"]],
  paper: [["w70", "70gsm White", "Everyday novels"], ["cream80", "80gsm Cream", "Soft, easy on the eyes"], ["coated115", "115gsm Coated", "Rich photos and colour"]],
  binding: [["paperback", "Paperback"], ["hardcover", "Hardcover"], ["coil", "Coil"], ["saddle", "Saddle Stitch"]],
  finish: [["gloss", "Gloss"], ["matte", "Matte"], ["soft", "Soft-touch"]],
};

export const PRODUCTS = [
  { id: "print", label: "Print Book", icon: "BookOpen", preset: { binding: "paperback", size: "a5", ink: "std_bw", paper: "cream80", pages: 200 } },
  { id: "children", label: "Children's Book", icon: "Baby", preset: { binding: "hardcover", size: "square", ink: "prem_col", paper: "coated115", pages: 32 } },
  { id: "textbook", label: "Textbook", icon: "GraduationCap", preset: { binding: "paperback", size: "a4", ink: "std_bw", paper: "w70", pages: 320 } },
  { id: "notebook", label: "Notebook / Journal", icon: "NotebookPen", preset: { binding: "coil", size: "a5", ink: "std_bw", paper: "w70", pages: 120 } },
  { id: "magazine", label: "Magazine", icon: "Newspaper", preset: { binding: "saddle", size: "a4", ink: "std_col", paper: "coated115", pages: 32 } },
  { id: "yearbook", label: "Yearbook", icon: "Award", preset: { binding: "hardcover", size: "a4", ink: "prem_col", paper: "coated115", pages: 120 } },
];

export const discountFor = (rates, qty) => {
  const t = [...rates.discount_tiers].sort((a, b) => b.min - a.min).find((x) => qty >= x.min);
  return t ? t.pct : 0;
};

export function calcCost(rates, s) {
  const base = rates.binding_base[s.binding] + rates.finish_addon[s.finish];
  const pagesCost = s.pages * (rates.ink_rate[s.ink] + rates.paper_rate[s.paper]) * rates.size_multiplier[s.size];
  const single = base + pagesCost;
  const pct = discountFor(rates, s.qty);
  const perCopy = single * (1 - pct / 100);
  const spine = s.binding === "paperback" || s.binding === "hardcover" ? (s.pages / 444) * 25.4 + 1.5 : 0;
  return { single, perCopy, total: perCopy * s.qty, pct, spine };
}

export const authorEarns = (single, retail) => Math.max(0, (retail - single) * 0.8);
