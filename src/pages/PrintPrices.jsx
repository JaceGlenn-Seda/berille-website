import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PriceTables from "@/components/print/PriceTables";
import PrintCalculator from "@/components/print/PrintCalculator";
import { IMG } from "@/lib/brand";
import { Image } from "@/components/ui/image";

export default function PrintPrices() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["print-rates"],
    queryFn: async () => (await base44.entities.PrintRate.list({ sort: "sort_order", limit: 200 })).items,
  });

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <Image src={IMG.print} alt="Print workshop" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-primary/60" />
        <div className="relative mx-auto max-w-[1100px] px-5 lg:px-10 py-20 lg:py-24">
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-4">Print services</div>
          <h1 className="text-5xl lg:text-7xl font-semibold leading-[0.95]">Print Prices</h1>
          <p className="mt-5 max-w-xl text-white/80">Paper printing, stickers and banners — priced per unit, in Kenyan shillings. Build an estimate below and we'll email you a copy.</p>
          <a href="#calculator" className="inline-block mt-8 px-7 py-3.5 rounded-full bg-accent text-accent-foreground text-sm font-medium">Estimate my job</a>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 lg:px-10 py-16">
        {isLoading ? (
          <div className="py-20 text-center text-muted-foreground">Loading prices…</div>
        ) : rows.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">The price list is being updated. Please contact us for a quote.</div>
        ) : (
          <PriceTables rows={rows} />
        )}
      </section>

      <section id="calculator" className="bg-secondary py-16 lg:py-20 scroll-mt-24">
        <div className="mx-auto max-w-[1100px] px-5 lg:px-10">
          <h2 className="text-4xl lg:text-5xl text-primary font-semibold">Build your estimate</h2>
          <p className="mt-3 text-muted-foreground max-w-lg">Choose a service and material, add finishing if you need it, and we'll send the quote to your inbox.</p>
          <div className="mt-10">
            <PrintCalculator />
          </div>
        </div>
      </section>
    </div>
  );
}
