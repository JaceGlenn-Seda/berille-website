import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { MERCH } from "@/lib/merch";

// Merch photos and copy live in merch.js; prices, sizes and availability are set by the Berille team
// in the dashboard (table merch_products). Until a price is set the item shows "Price coming soon".
export function useMerch() {
  const { data } = useQuery({
    queryKey: ["merch_products"],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase.from("merch_products").select("id, price, sizes, active");
      if (error) return [];
      return data || [];
    },
    staleTime: 60_000,
  });
  const byId = Object.fromEntries((data || []).map((r) => [r.id, r]));
  const list = MERCH.map((m) => {
    const r = byId[m.id];
    return { ...m, price: r?.price ?? m.price ?? null, sizes: r?.sizes?.length ? r.sizes : m.sizes || [], active: r ? r.active !== false : true };
  }).filter((m) => m.active);
  return { list, find: (id) => list.find((m) => m.id === id) };
}
