import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { MERCH, MERCH_CATEGORIES } from "@/lib/merch";
import { kes, PHONE_PRIMARY } from "@/lib/brand";

// Minimal, editorial shop layout: full-bleed hero, clean product grid, category tiles, big wordmark.
const order = (name) =>
  `https://wa.me/${PHONE_PRIMARY.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Berille, I'd like to order the Berille ${name}. Please share the price and availability.`)}`;

const CATEGORIES = MERCH_CATEGORIES.map((c) => ({ ...c, label: c.kind }));

const Kicker = ({ children }) => <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/60">{children}</div>;

function Product({ item }) {
  const second = item.images[1];
  return (
    <Link to={`/merch/${item.id}`} className="group block">
      <div className="relative aspect-[3/4] bg-[#eeece8] overflow-hidden">
        <img src={item.images[0]} alt={`Berille ${item.name}`} loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${second ? "group-hover:opacity-0" : ""}`} />
        {second && <img src={second} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" />}
        <span className="absolute inset-x-3 bottom-3 h-10 bg-white text-primary text-[11px] font-medium uppercase tracking-[0.18em] grid place-items-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">View product</span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3 text-[13px]">
        <div>
          <div className="font-medium text-foreground">{item.name}</div>
          <div className="text-foreground/50 text-[12px] mt-0.5">{item.kind}</div>
        </div>
        <div className="text-foreground/70 whitespace-nowrap">{item.price ? kes(item.price) : "Ask for price"}</div>
      </div>
    </Link>
  );
}

export default function Merch() {
  const [params, setParams] = useSearchParams();
  const fromUrl = (c) => (CATEGORIES.some((x) => x.kind === c) ? c : "All");
  const [kind, setKindState] = useState(fromUrl(params.get("cat")));
  useEffect(() => { setKindState(fromUrl(params.get("cat"))); }, [params]);
  const setKind = (k) => { setKindState(k); setParams(k === "All" ? {} : { cat: k }, { replace: true, preventScrollReset: true }); };
  const list = kind === "All" ? MERCH : MERCH.filter((m) => m.kind === kind);
  const pick = (k) => { setKind(k); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div className="bg-white font-body">
      {/* Hero */}
      <section className="relative h-[78vh] min-h-[520px] overflow-hidden">
        <img src="/merch/hoodie-2.webp" alt="Berille hoodies with the embroidered crest" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/25 to-black/45" />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-5">
          <div className="text-[11px] uppercase tracking-[0.35em] text-white/80">The Berille Collection</div>
          <h1 className="mt-5 font-body font-light text-5xl sm:text-7xl lg:text-[104px] leading-[0.95] tracking-tight">Carry the story<br />everywhere</h1>
          <p className="mt-6 max-w-lg text-sm sm:text-base text-white/85">Hoodies, bags, bottles, notebooks and pens marked with the Berille crest. Made for readers, writers and the whole Berille family.</p>
          <a href="#shop" className="mt-8 h-12 px-9 bg-white text-primary text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center hover:bg-accent transition-colors">Shop now</a>
        </div>
      </section>

      {/* Product grid */}
      <section id="shop" className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-16 lg:pt-20 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-foreground/10 pb-5">
          <div>
            <Kicker>Shop</Kicker>
            <h2 className="mt-2 font-body text-3xl lg:text-4xl font-light uppercase tracking-tight text-foreground">New pieces, new chapters</h2>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] uppercase tracking-[0.18em]">
            {["All", ...CATEGORIES.map((c) => c.kind)].map((k) => (
              <button key={k} onClick={() => setKind(k)} className={`pb-1 border-b transition-colors ${kind === k ? "border-foreground text-foreground" : "border-transparent text-foreground/50 hover:text-foreground"}`}>{k}</button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
          {list.map((m) => <Product key={m.id} item={m} />)}
          {kind === "All" && (
            <a href={order("merchandise (bulk or gift order)")} target="_blank" rel="noreferrer" className="group relative aspect-[3/4] bg-primary text-white p-6 flex flex-col justify-between overflow-hidden">
              <img src="/merch/mosaic.webp" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-105 blur-[1px] opacity-70 transition-transform duration-700 group-hover:scale-[1.15]" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 to-primary/20" />
              <div className="relative text-[11px] font-medium uppercase tracking-[0.22em] text-accent">Bulk & gifts</div>
              <div className="relative">
                <div className="font-body font-light text-2xl lg:text-3xl leading-tight">Kitting out a church, team or event?</div>
                <div className="mt-4 text-[12px] uppercase tracking-[0.18em] inline-flex items-center gap-2 group-hover:gap-3 transition-all">Ask for a bulk quote <ArrowRight className="w-4 h-4" /></div>
              </div>
            </a>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-20 lg:pt-28">
        <div className="grid lg:grid-cols-[300px_1fr] gap-8">
          <div>
            <Kicker>Collections</Kicker>
            <h2 className="mt-2 font-body text-3xl lg:text-4xl font-light uppercase tracking-tight leading-tight">Choose it.<br />Pair it.<br />Gift it.</h2>
            <p className="mt-4 text-sm text-foreground/60 max-w-xs">From an everyday tote to a full team set of hoodies, every piece carries the Berille crest.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((c) => (
              <button key={c.kind} onClick={() => pick(c.kind)} className="group relative aspect-[3/4] overflow-hidden bg-[#eeece8] text-left">
                <img src={c.img} alt={c.label} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute left-3 bottom-3 bg-white text-primary px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em]">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial */}
      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-20 lg:pt-28">
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[520px] overflow-hidden"><img src="/merch/umbrella-1.webp" alt="Berille umbrella" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /></div>
          <div className="bg-[#f4f2ee] p-8 lg:p-16 flex flex-col justify-center">
            <Kicker>Discipleship Through Literature</Kicker>
            <h2 className="mt-3 font-body text-3xl lg:text-5xl font-light leading-[1.05] tracking-tight">Every piece is a small invitation to read.</h2>
            <p className="mt-5 text-sm text-foreground/60 max-w-md">Tuck a bookmark into a gift, carry your books in a jute tote, or stay dry on the way to fellowship. Collect from 10 Kirinyaga Road or ask us to deliver.</p>
            <a href={order("merchandise")} target="_blank" rel="noreferrer" className="mt-8 self-start h-12 px-8 bg-primary text-white text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center hover:bg-primary/90">Order on WhatsApp</a>
          </div>
        </div>
      </section>

      {/* Wordmark with a mirror reflection on a soft "glossy floor" */}
      <section className="overflow-hidden pt-20 lg:pt-28 select-none" style={{ fontSize: "clamp(96px, 26vw, 400px)" }}>
        <div className="wordmark-live text-center font-heading font-medium leading-[0.85] tracking-[-0.02em]">Berille</div>
        <div className="relative h-[0.42em] -mt-[0.1em] overflow-hidden bg-gradient-to-b from-white to-[#eef1f6]" aria-hidden="true">
          <div className="wordmark-mirror text-center font-heading font-medium leading-[0.85] tracking-[-0.02em] text-primary">Berille</div>
        </div>
      </section>
    </div>
  );
}
