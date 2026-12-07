export const SERVICES = ["Paper printing", "Stickers", "Banners"];
export const SIDES = ["Single-sided", "Double-sided"];

export const byCategory = (rows, category) =>
  rows.filter((r) => r.category === category).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

export const itemsOf = (rows, category) => [...new Set(byCategory(rows, category).map((r) => r.item))];

export function rateFor(rows, category, item, option) {
  return byCategory(rows, category).find((r) => r.item === item && (!option || r.option === option)) || null;
}

export function addonFor(rows, category, item) {
  if (!item) return 0;
  const r = byCategory(rows, category).find((x) => x.item === item);
  return r && typeof r.price_kes === "number" ? r.price_kes : 0;
}

export function quoteTotals(rows, { service, item, sides, qty, lamination, foil }) {
  const base = rateFor(rows, service, item, service === "Paper printing" ? sides : null);
  const unit = base && typeof base.price_kes === "number" ? base.price_kes : null;
  const addons = addonFor(rows, "Lamination", lamination) + addonFor(rows, "Foil", foil);
  const total = unit == null ? null : (unit + addons) * qty;
  return { unit, addons, total };
}
