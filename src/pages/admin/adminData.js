import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";

// Everything the dashboard reads comes straight from Supabase; row-level security only lets admins see it.
export function useTable(table, { select = "*", order = "created_date", limit = 1000 } = {}) {
  return useQuery({
    queryKey: ["admin", table, select],
    enabled: !!supabase,
    queryFn: async () => {
      let q = supabase.from(table).select(select).limit(limit);
      if (order) q = q.order(order, { ascending: false });
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    },
  });
}

export const monthKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; };
export const lastMonths = (n = 12) => {
  const out = [], d = new Date(); d.setDate(1);
  for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push({ key: monthKey(x), label: x.toLocaleString("en-KE", { month: "short" }) + (x.getMonth() === 0 ? ` ${String(x.getFullYear()).slice(2)}` : "") }); }
  return out;
};
export const thisMonth = (d) => monthKey(d) === monthKey(new Date());
export const countBy = (rows, fn) => {
  const m = {};
  rows.forEach((r) => { const keys = [].concat(fn(r) || []); keys.forEach((k) => { if (k) m[k] = (m[k] || 0) + 1; }); });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
export const date = (d) => (d ? new Date(d).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" }) : "");

export function downloadCsv(name, rows, cols) {
  const esc = (v) => { const s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = [cols.map((c) => c[0]).join(","), ...rows.map((r) => cols.map((c) => esc(typeof c[1] === "function" ? c[1](r) : r[c[1]])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
