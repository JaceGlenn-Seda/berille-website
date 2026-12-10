import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { byCategory } from "@/lib/printRates";
import { kes } from "@/lib/brand";
import { PRINT_TYPES } from "@/components/pricing/PrintBuilder";

// "From" prices come straight from Berille's print rate table.
const fromPrice = (rows, cat) => {
  const ps = byCategory(rows, cat).map((r) => r.price_kes).filter((n) => typeof n === "number");
  return ps.length ? Math.min(...ps) : null;
};

export default function CalcTeaser() {
  const { data: rows = [] } = useQuery({
    queryKey: ["print-rates"],
    queryFn: async () => (await base44.entities.PrintRate.list({ sort: "sort_order", limit: 200 })).items,
  });
  const cards = [
    ["Paper printing", "per sheet", "Paper printing", "paper"],
    ["Stickers", "per piece", "Stickers", "stickers"],
    ["Banners", "per piece", "Banners", "banners"],
    ["Foil finish", "add-on per unit", "Foil", "paper"],
  ];
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground py-24 lg:py-28">
      <img src={PRINT_TYPES[0].photo} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-primary/70" />
      <div className="relative mx-auto max-w-[1400px] px-5 lg:px-10 grid lg:grid-cols-[1fr_1.3fr] gap-14 items-center">
        <div>
          <h2 className="text-4xl lg:text-6xl font-semibold leading-[1.02]">Know your print cost before you commit.</h2>
          <p className="mt-5 text-white/80 max-w-md">Our shop rates in KES for paper printing, stickers and banners. Build your job and we'll email you the quote.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/pricing" className="inline-block px-8 py-3.5 rounded-full bg-accent text-accent-foreground font-medium">Price My Print Job</Link>
            <Link to="/print-prices" className="inline-block px-7 py-3.5 rounded-full border border-white/30 text-white font-medium">See the price list</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {cards.map(([l, unit, cat, id]) => {
            const n = fromPrice(rows, cat);
            return (
              <Link key={l} to={`/pricing?product=${id}`} className="border border-white/20 rounded-2xl p-6 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition">
                <div className="text-sm text-white/70">{l}</div>
                <div className="font-heading text-3xl mt-2">{n == null ? "—" : <><span className="text-base text-white/60 font-body">from </span>{kes(n)}</>}</div>
                <div className="text-xs text-white/60 mt-1">{unit}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
