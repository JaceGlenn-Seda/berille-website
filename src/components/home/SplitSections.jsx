import { Link } from "react-router-dom";
import { IMG } from "@/lib/brand";

const ROWS = [
  { k: "For authors", t: "Publish or Print a Book", d: "From a single proof copy to a thousand, tell us your size, paper and binding and our team sends you a printing quote.", img: IMG.print, to: "/publish", cta: "Start your book" },
  { k: "For authors", t: "Sell Books Directly", d: "Your book goes on the Berille bookstore the day it is approved. You set the price and earn on every copy sold.", img: IMG.bookstore, to: "/bookstore", cta: "Visit the bookstore" },
  { k: "For readers", t: "Read Online. No Downloads.", d: "Open a book in your browser and turn the pages like the real thing. Full reading passes are coming soon.", img: IMG.read, to: "/read/salt-and-sunrise", cta: "Read a free sample" },
  { k: "For everyone", t: "The Berille Collection", d: "Hoodies, backpacks, bottles, notebooks and pens marked with the Berille crest. Collect in Nairobi or ask us to deliver.", img: "/merch/bottle-1.webp", to: "/merch", cta: "Shop the collection" },
];

export default function SplitSections() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 lg:px-10 py-24 lg:py-32 space-y-24 lg:space-y-36">
      {ROWS.map((r, i) => {
        const Cta = r.to.includes("#") ? "a" : Link;
        const p = r.to.includes("#") ? { href: r.to } : { to: r.to };
        return (
          <div key={r.t} className={`grid lg:grid-cols-2 gap-10 lg:gap-20 items-center ${i % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}>
            <div className="overflow-hidden rounded-[2rem]"><img src={r.img} alt={r.t} className="w-full aspect-[4/3] object-cover hover:scale-105 transition-transform duration-700" /></div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent-foreground/60">{r.k}</div>
              <h3 className="mt-4 text-4xl lg:text-5xl text-primary font-semibold leading-[1.05]">{r.t}</h3>
              <p className="mt-5 text-lg text-muted-foreground max-w-md">{r.d}</p>
              <Cta {...p} className="inline-block mt-8 px-7 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">{r.cta}</Cta>
            </div>
          </div>
        );
      })}
    </section>
  );
}
