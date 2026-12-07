import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useBooks() {
  return useQuery({
    queryKey: ["books"],
    queryFn: async () => (await base44.entities.Book.filter({ status: "live" }, { sort: "created_date", limit: 100 })).items,
  });
}

export function useRates() {
  return useQuery({
    queryKey: ["printrate"],
    queryFn: async () => (await base44.entities.PrintRate.list({ limit: 1 })).items[0] || null,
  });
}
