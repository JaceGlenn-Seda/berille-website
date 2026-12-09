import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PrintStudio from "@/components/print/PrintStudio";
import { WHATSAPP } from "@/lib/brand";

export default function PrintPrices() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["print-rates"],
    queryFn: async () => (await base44.entities.PrintRate.list({ sort: "sort_order", limit: 200 })).items,
  });

  return (
    <div className="pb-24">
      <section className="mx-auto max-w-[1240px] px-5 lg:px-10 pt-14 lg:pt-20 pb-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-3">Berille print services</div>
            <h1 className="text-5xl lg:text-7xl font-semibold text-primary leading-[0.95]">Pricing Calculator</h1>
            <p className="mt-5 text-muted-foreground text-lg">Price your paper printing, stickers and banners in seconds. Pick your options, see the cost instantly, and get the full quote in your inbox.</p>
          </div>
          <div className="flex items-center gap-4 rounded-3xl bg-secondary px-6 py-5 max-w-sm">
            <BookOpen className="w-10 h-10 text-primary shrink-0" />
            <div className="text-sm leading-relaxed">
              <div>Printing a book? <a href="/pricing" className="text-primary underline underline-offset-2">Use the book calculator</a></div>
              <div className="mt-1">Big or custom order? <a href={WHATSAPP} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">Chat with us</a></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 lg:px-10">
        {isLoading ? (
          <div className="py-20 text-center text-muted-foreground">Loading prices…</div>
        ) : rows.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">The price list is being updated. Please contact us for a quote.</div>
        ) : (
          <PrintStudio rows={rows} />
        )}
      </section>
    </div>
  );
}
