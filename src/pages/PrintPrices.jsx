import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { byCategory, itemsOf, rateFor } from "@/lib/printRates";
import { kes, WHATSAPP } from "@/lib/brand";
import { PRINT_TYPES } from "@/components/pricing/PrintBuilder";

// Unsplash License photo (Jace's pick for the book tile), reused for the shop card.
const SHOP_PHOTO = "https://images.unsplash.com/photo-1686161238569-f32e92b6c363?w=900&h=700&q=70&auto=format&fit=crop";
const price = (r) => (r && typeof r.price_kes === "number" ? kes(r.price_kes) : "On request");

function Card({ type, title, note, head, children }) {
  return (
    <div className="rounded-3xl bg-card ring-1 ring-border overflow-hidden flex flex-col">
      <div className="relative h-44 bg-secondary overflow-hidden">
        {type.Art ? <type.Art /> : <img src={type.photo} alt={title} loading="lazy" className="w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
        <div className="absolute bottom-3 left-5 text-white">
          <div className="text-xl font-semibold">{title}</div>
          <div className="text-xs text-white/80">{note}</div>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {head.map((h, i) => <th key={h} className={`px-5 pt-4 pb-2 font-normal ${i ? "text-right" : ""}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      <div className="mt-auto p-5">
        <Link to={`/pricing?product=${type.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2.5 transition-all">
          Price my {title.toLowerCase()} job <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

const Row = ({ cells }) => (
  <tr className="border-t border-border/70">
    {cells.map((c, i) => <td key={i} className={`px-5 py-2.5 ${i ? "text-right tabular-nums" : ""}`}>{c}</td>)}
  </tr>
);

export default function PrintPrices() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["print-rates"],
    queryFn: async () => (await base44.entities.PrintRate.list({ sort: "sort_order", limit: 200 })).items,
  });
  const [paper, stickers, banners] = PRINT_TYPES;

  return (
    <div className="pb-24">
      <section className="mx-auto max-w-[1240px] px-5 lg:px-10 pt-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-3">Print services</div>
          <h1 className="text-[40px] lg:text-5xl font-semibold text-foreground leading-tight">Print Price List</h1>
          <p className="mt-3 text-muted-foreground max-w-xl">Every rate in one place, in Kenyan shillings per unit. Want a total for your job? Use the calculator and we'll email you the quote.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/pricing?product=paper" className="px-6 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-2">
            Open the calculator <ArrowRight className="w-4 h-4" />
          </Link>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="px-5 h-12 rounded-full bg-card border border-border text-sm font-medium inline-flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 lg:px-10 mt-10">
        {isLoading ? (
          <div className="py-20 text-center text-muted-foreground">Loading prices…</div>
        ) : rows.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">The price list is being updated. Please contact us for a quote.</div>
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col gap-6">
              <Card type={paper} title="Paper Printing" note="Per sheet" head={["Paper", "Single", "Double"]}>
                {itemsOf(rows, "Paper printing").map((it) => (
                  <Row key={it} cells={[it, price(rateFor(rows, "Paper printing", it, "Single-sided")), price(rateFor(rows, "Paper printing", it, "Double-sided"))]} />
                ))}
              </Card>
              <div className="relative flex-1 rounded-3xl overflow-hidden min-h-[300px] bg-primary text-white">
                <img src={SHOP_PHOTO} alt="Printing at Berille" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent" />
                <div className="absolute inset-0 p-7 flex flex-col justify-end">
                  <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Printed in Nairobi</div>
                  <div className="mt-2 text-2xl font-semibold leading-snug">Collect from our shop at Speed Printers Building, 10 Kirinyaga Road.</div>
                  <p className="mt-2 text-sm text-white/75">Send us your file on WhatsApp and we'll confirm your quote and pickup time.</p>
                  <a href={WHATSAPP} target="_blank" rel="noreferrer" className="mt-5 self-start px-5 h-11 rounded-full bg-accent text-accent-foreground text-sm font-medium inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Send my file</a>
                </div>
              </div>
              </div>
              <div className="grid gap-6">
              <Card type={stickers} title="Stickers" note="Per piece" head={["Finish", "Price"]}>
                {byCategory(rows, "Stickers").map((r) => <Row key={r.id} cells={[r.item, price(r)]} />)}
              </Card>
              <Card type={banners} title="Banners" note="Per piece" head={["Material", "Price"]}>
                {byCategory(rows, "Banners").map((r) => <Row key={r.id} cells={[r.item, price(r)]} />)}
              </Card>
              </div>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-[1fr_2fr]">
              {[["Film finish (lamination)", "Lamination"], ["Foil", "Foil"]].map(([title, cat]) => (
                <div key={cat} className="rounded-3xl bg-secondary/60 p-6 flex flex-col">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <span className="text-xs text-muted-foreground">add-on, per unit</span>
                  </div>
                  <div className={`mt-3 grid gap-x-6 ${cat === "Foil" ? "sm:grid-cols-2" : ""}`}>
                    {byCategory(rows, cat).map((r) => (
                      <div key={r.id} className="flex justify-between py-2 border-b border-border/70 text-sm">
                        <span>{r.item}</span><span className="tabular-nums">+{price(r)}</span>
                      </div>
                    ))}
                  </div>
                  {cat === "Lamination" && <div className="relative mt-5 flex-1 min-h-[80px] rounded-2xl overflow-hidden"><img src={stickers.photo} alt="Finished stickers" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /></div>}
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted-foreground">Prices are per unit and may change. Our team confirms the final quote before printing. Large runs and custom sizes: <a href={WHATSAPP} className="underline">message us</a>.</p>
          </>
        )}
      </section>
    </div>
  );
}
