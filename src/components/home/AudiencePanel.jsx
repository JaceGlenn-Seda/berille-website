import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { IMG } from "@/lib/brand";

const CARDS = [
  { t: "Authors & Creators", d: "Publish and print your book, sell it directly and track every royalty.", img: IMG.authors, to: "/publish" },
  { t: "Readers", d: "Browse Kenyan voices. Buy in print or read online with no downloads.", img: IMG.readers, to: "/bookstore" },
  { t: "Merchandise", d: "Hoodies, bags, bottles, notebooks and pens, all carrying the Berille crest.", img: "/merch/tote-1.webp", to: "/merch" },
];

export default function AudiencePanel() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 lg:px-10 py-24 lg:py-32">
      <div className="max-w-2xl mb-14">
        <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent-foreground/60 mb-4">One house for every story</div>
        <h2 className="text-4xl lg:text-6xl text-primary font-semibold leading-[1.02]">Whoever you are, there is a place on our shelf.</h2>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {CARDS.map((c) => {
          const inner = (
            <>
              <img src={c.img} alt={c.t} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#001a33]/90 via-[#001a33]/20 to-transparent" />
              <div className="absolute bottom-0 p-7 text-white">
                <h3 className="text-3xl font-semibold flex items-center gap-2">{c.t}<ArrowUpRight className="w-5 h-5" /></h3>
                <p className="mt-2 text-sm text-white/85 max-w-xs">{c.d}</p>
              </div>
            </>
          );
          const cls = "group relative block aspect-[4/5] overflow-hidden rounded-2xl";
          return c.to.includes("#") ? <a key={c.t} href={c.to} className={cls}>{inner}</a> : <Link key={c.t} to={c.to} className={cls}>{inner}</Link>;
        })}
      </div>
    </section>
  );
}
