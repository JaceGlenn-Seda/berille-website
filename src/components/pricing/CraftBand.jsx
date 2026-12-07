import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/brand";

const COSTS = [
  ["Paper", "70g bond through to 115g coated"],
  ["Ink", "Black-only or full colour"],
  ["Binding", "Perfect, hard, coil or saddle"],
];

export default function CraftBand() {
  return (
    <section className="mx-auto max-w-[1100px] px-5 pt-16 lg:pt-20">
      <div className="grid md:grid-cols-[minmax(0,300px)_1fr] gap-8 lg:gap-12 items-center rounded-3xl border border-border bg-card p-6 lg:p-8 shadow-[0_30px_70px_-50px_rgba(0,20,50,0.6)]">
        <div className="overflow-hidden rounded-2xl">
          <Image src={IMG.binding} alt="Detail of a hardcover spine in navy cloth with gold foil" className="w-full aspect-square" />
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">What you are paying for</div>
          <h2 className="mt-3 text-3xl lg:text-4xl text-primary font-semibold leading-tight">Real paper. Real ink. Real binding.</h2>
          <p className="mt-3 text-muted-foreground max-w-lg">Every figure below is built from those three honest costs, so you always know exactly where your money goes.</p>
          <ul className="mt-7 grid sm:grid-cols-3 gap-5">
            {COSTS.map(([t, d]) => (
              <li key={t} className="border-t border-border pt-3">
                <div className="font-heading text-xl text-primary">{t}</div>
                <div className="text-sm text-muted-foreground mt-1">{d}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
