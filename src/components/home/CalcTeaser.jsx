import { Link } from "react-router-dom";
import { DEFAULT_RATES, calcCost } from "@/lib/pricing";
import { IMG, kes } from "@/lib/brand";
import { useRates } from "@/lib/useBooks";
import { Image } from "@/components/ui/image";

const SAMPLES = [
  ["Paperback novel", { binding: "paperback", size: "a5", ink: "std_bw", paper: "cream80", finish: "matte", pages: 200, qty: 1 }],
  ["Hardcover memoir", { binding: "hardcover", size: "trade", ink: "std_bw", paper: "cream80", finish: "soft", pages: 260, qty: 1 }],
  ["Children's picture book", { binding: "hardcover", size: "square", ink: "prem_col", paper: "coated115", finish: "gloss", pages: 32, qty: 1 }],
  ["Magazine, 50 copies", { binding: "saddle", size: "a4", ink: "std_col", paper: "coated115", finish: "gloss", pages: 32, qty: 50 }],
];

export default function CalcTeaser() {
  const { data } = useRates();
  const rates = { ...DEFAULT_RATES, ...(data || {}) };
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground py-24 lg:py-28">
      <Image src={IMG.pricing} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-primary/70" />
      <div className="relative mx-auto max-w-[1400px] px-5 lg:px-10 grid lg:grid-cols-[1fr_1.3fr] gap-14 items-center">
        <div>
          <h2 className="text-4xl lg:text-6xl font-semibold leading-[1.02]">Know your print cost before you commit.</h2>
          <p className="mt-5 text-white/80 max-w-md">Transparent pricing in KES, with bulk discounts, spine width and your royalty per sale.</p>
          <Link to="/pricing" className="inline-block mt-8 px-8 py-3.5 rounded-full bg-accent text-accent-foreground font-medium">Estimate Your Print Cost</Link>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {SAMPLES.map(([l, s]) => {
            const c = calcCost(rates, s);
            return (
              <div key={l} className="border border-white/20 rounded-2xl p-6 bg-white/5 backdrop-blur-sm">
                <div className="text-sm text-white/70">{l}</div>
                <div className="font-heading text-3xl mt-2">{kes(c.perCopy)}</div>
                <div className="text-xs text-white/60 mt-1">per copy{s.qty > 1 ? ` at ${s.qty}+` : ""}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
