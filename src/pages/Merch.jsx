import { useState } from "react";
import { MessageCircle, Truck, Store, Sparkles } from "lucide-react";
import { MERCH } from "@/lib/merch";
import { kes, PHONE_PRIMARY } from "@/lib/brand";

const order = (item) =>
  `https://wa.me/${PHONE_PRIMARY.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Berille, I'd like to order the Berille ${item.name}. Please share the price and availability.`)}`;

const KINDS = ["All", ...new Set(MERCH.map((m) => m.kind))];

function Product({ item, featured }) {
  const [i, setI] = useState(0);
  return (
    <article className={`group rounded-[28px] bg-card ring-1 ring-border overflow-hidden flex flex-col ${featured ? "sm:col-span-2" : ""}`}>
      <div className={`relative bg-secondary overflow-hidden ${featured ? "aspect-[4/5] sm:aspect-[8/5]" : "aspect-[4/5]"}`}>
        <img src={item.images[i]} alt={`Berille ${item.name}`} loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]`} />
        <span className="absolute top-4 left-4 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-[11px] font-mono uppercase tracking-[0.14em] text-primary">{item.kind}</span>
      </div>
      {item.images.length > 1 && (
        <div className="flex gap-2 px-4 pt-4">
          {item.images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}
              className={`w-12 h-12 rounded-xl overflow-hidden ring-2 transition ${k === i ? "ring-primary" : "ring-transparent opacity-70 hover:opacity-100"}`}>
              <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="p-5 pt-4 flex-1 flex flex-col">
        <h3 className="text-2xl font-semibold text-primary">Berille {item.name}</h3>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">{item.blurb}</p>
        <div className="mt-5 flex flex-col gap-3">
          <div className="text-sm">{item.price ? <span className="font-heading text-2xl text-primary">{kes(item.price)}</span> : <span className="text-muted-foreground">Ask for price</span>}</div>
          <a href={order(item)} target="_blank" rel="noreferrer" className="h-11 px-5 rounded-full bg-primary text-primary-foreground text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-primary/90">
            <MessageCircle className="w-4 h-4" /> Order on WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Merch() {
  const [kind, setKind] = useState("All");
  const list = kind === "All" ? MERCH : MERCH.filter((m) => m.kind === kind);
  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="mx-auto max-w-[1300px] px-5 lg:px-10 pt-10 lg:pt-14">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-6 items-stretch">
          <div className="rounded-[32px] bg-primary text-primary-foreground p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-24 -bottom-24 w-80 h-80 rounded-full border border-white/10" />
            <div className="absolute -right-10 -bottom-10 w-52 h-52 rounded-full border border-accent/30" />
            <div className="relative">
              <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent">The Berille Collection</div>
              <h1 className="mt-4 text-5xl lg:text-7xl font-semibold leading-[0.98]">Carry the story with you.</h1>
              <p className="mt-5 max-w-md text-white/80">Hoodies, polos, umbrellas, bags and bookmarks, each marked with the Berille crest. Made for readers, writers and everyone in the Berille family.</p>
            </div>
            <div className="relative mt-10 flex flex-wrap gap-3">
              <a href="#collection" className="h-12 px-7 rounded-full bg-accent text-accent-foreground font-medium inline-flex items-center">Shop the collection</a>
              <a href={order({ name: "merchandise (bulk / gifts)" })} target="_blank" rel="noreferrer" className="h-12 px-6 rounded-full border border-white/30 font-medium inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Bulk & gift orders</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="row-span-2 rounded-[32px] overflow-hidden min-h-[420px]"><img src="/merch/tote-1.webp" alt="Berille jute tote bag" className="w-full h-full object-cover" /></div>
            <div className="rounded-[32px] overflow-hidden min-h-[200px]"><img src="/merch/umbrella-1.webp" alt="Berille umbrella" className="w-full h-full object-cover" /></div>
            <div className="rounded-[32px] overflow-hidden min-h-[200px]"><img src="/merch/hoodie-1.webp" alt="Berille hoodie" className="w-full h-full object-cover" /></div>
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-3 gap-3">
          {[[Store, "Collect in Nairobi", "Pick up at 10 Kirinyaga Road"], [Truck, "Delivery available", "Fee confirmed when you order"], [Sparkles, "Gifts & bulk orders", "For churches, events and teams"]].map(([I, t, d]) => (
            <div key={t} className="rounded-2xl bg-secondary/70 px-5 py-4 flex items-center gap-4">
              <I className="w-6 h-6 text-accent shrink-0" />
              <div><div className="text-sm font-medium">{t}</div><div className="text-xs text-muted-foreground">{d}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="mx-auto max-w-[1300px] px-5 lg:px-10 mt-16 scroll-mt-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <h2 className="text-4xl lg:text-5xl font-semibold text-primary">The collection</h2>
            <p className="mt-2 text-muted-foreground">{MERCH.length} pieces · order any item on WhatsApp</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k} onClick={() => setKind(k)} className={`h-10 px-5 rounded-full text-sm transition ${kind === k ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border hover:ring-primary/40"}`}>{k}</button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((m, k) => <Product key={m.id} item={m} featured={kind === "All" && k === 0} />)}
        </div>
      </section>

      {/* Lifestyle band */}
      <section className="mx-auto max-w-[1300px] px-5 lg:px-10 mt-16">
        <div className="relative rounded-[32px] overflow-hidden min-h-[360px] grid lg:grid-cols-2">
          <img src="/merch/bookmark-1.webp" alt="Berille bookmark in an open book" className="w-full h-full object-cover min-h-[280px]" />
          <div className="bg-secondary p-8 lg:p-14 flex flex-col justify-center">
            <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent">Discipleship Through Literature</div>
            <h2 className="mt-3 text-3xl lg:text-4xl font-semibold text-primary leading-tight">Every piece is a small invitation to read.</h2>
            <p className="mt-4 text-muted-foreground">Gift a bookmark with a book, kit out your reading group, or bring a stack of totes to your next church event.</p>
            <a href={order({ name: "merchandise" })} target="_blank" rel="noreferrer" className="mt-6 self-start h-12 px-6 rounded-full bg-primary text-primary-foreground font-medium inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Talk to us</a>
          </div>
        </div>
      </section>
    </div>
  );
}
