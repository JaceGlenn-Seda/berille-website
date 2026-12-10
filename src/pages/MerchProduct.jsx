import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, Minus, Plus, MessageCircle, Store, Truck, Gift, ChevronDown } from "lucide-react";
import { MERCH, merchById } from "@/lib/merch";
import { kes, PHONE_PRIMARY } from "@/lib/brand";

// Single product page for a merch item, in the same editorial style as /merch.
const wa = (text) => `https://wa.me/${PHONE_PRIMARY.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
const Kicker = ({ children }) => <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/55">{children}</div>;

function Fold({ title, children, open: initial = false }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-b border-foreground/10">
      <button onClick={() => setOpen(!open)} className="w-full py-4 flex items-center justify-between text-left text-[12px] font-medium uppercase tracking-[0.18em]">
        {title}<ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-5 text-sm text-foreground/70 leading-relaxed">{children}</div>}
    </div>
  );
}

export default function MerchProduct() {
  const { id } = useParams();
  const item = merchById(id);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  useEffect(() => { setImg(0); setQty(1); window.scrollTo(0, 0); }, [id]);

  if (!item) {
    return (
      <div className="py-32 text-center px-5">
        <h1 className="text-4xl text-primary font-semibold">We couldn't find that item</h1>
        <Link to="/merch" className="inline-block mt-6 h-12 px-8 bg-primary text-white text-[12px] font-medium uppercase tracking-[0.2em] leading-[48px]">Back to merch</Link>
      </div>
    );
  }

  const related = [...MERCH.filter((m) => m.kind === item.kind && m.id !== item.id), ...MERCH.filter((m) => m.kind !== item.kind)].slice(0, 4);
  const orderText = `Hello Berille, I'd like to order ${qty} × Berille ${item.name}. Please share the price and availability.`;

  return (
    <div className="bg-white font-body pb-24">
      {/* Breadcrumb */}
      <nav className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-6 flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] text-foreground/50">
        <Link to="/merch" className="hover:text-foreground">Merch</Link><ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/merch?cat=${item.kind}#shop`} className="hover:text-foreground">{item.kind}</Link><ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground">{item.name}</span>
      </nav>

      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-6 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start">
        {/* Gallery */}
        <div className="grid gap-3 lg:grid-cols-[84px_1fr]">
          <div className="order-2 lg:order-1 flex lg:flex-col gap-3 overflow-x-auto">
            {item.images.map((src, k) => (
              <button key={src} onClick={() => setImg(k)} aria-label={`Photo ${k + 1}`}
                className={`shrink-0 w-[72px] lg:w-[84px] aspect-[3/4] overflow-hidden bg-[#eeece8] transition ${k === img ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="order-1 lg:order-2 relative aspect-[4/5] bg-[#eeece8] overflow-hidden">
            <img key={item.images[img]} src={item.images[img]} alt={`Berille ${item.name}`} className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-500" />
          </div>
        </div>

        {/* Buy box */}
        <div className="lg:sticky lg:top-8">
          <Kicker>{item.kind}</Kicker>
          <h1 className="mt-3 font-body font-light text-4xl lg:text-5xl leading-tight tracking-tight text-foreground">Berille {item.name}</h1>
          <div className="mt-4 text-lg text-foreground/80">{item.price ? kes(item.price) : "Ask for price"}</div>
          <p className="mt-6 text-[15px] leading-relaxed text-foreground/70 max-w-lg">{item.blurb}</p>

          <div className="mt-8">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/55 mb-2">Quantity</div>
            <div className="inline-flex items-center border border-foreground/20">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-12 h-12 grid place-items-center hover:bg-[#f4f2ee]" aria-label="Fewer"><Minus className="w-4 h-4" /></button>
              <input value={qty} onChange={(e) => setQty(Math.max(1, Math.min(999, Number(e.target.value.replace(/\D/g, "")) || 1)))} className="w-14 h-12 text-center outline-none" aria-label="Quantity" />
              <button onClick={() => setQty((q) => Math.min(999, q + 1))} className="w-12 h-12 grid place-items-center hover:bg-[#f4f2ee]" aria-label="More"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 max-w-md">
            <a href={wa(orderText)} target="_blank" rel="noreferrer" className="h-14 bg-primary text-white text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 hover:bg-primary/90">
              <MessageCircle className="w-4 h-4" /> Order on WhatsApp
            </a>
            <a href={wa(`Hello Berille, I'd like a bulk quote for Berille ${item.name}s for our church, team or event.`)} target="_blank" rel="noreferrer" className="h-14 border border-primary text-primary text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center hover:bg-[#f4f2ee]">
              Ask for a bulk quote
            </a>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 max-w-md text-center">
            {[[Store, "Collect in Nairobi"], [Truck, "Delivery available"], [Gift, "Gift & bulk orders"]].map(([I, t]) => (
              <div key={t} className="bg-[#f4f2ee] px-2 py-4"><I className="w-5 h-5 mx-auto text-primary" /><div className="mt-2 text-[11px] uppercase tracking-[0.12em] text-foreground/70">{t}</div></div>
            ))}
          </div>

          <div className="mt-8 max-w-lg border-t border-foreground/10">
            <Fold title="Details" open>
              <ul className="space-y-1.5">{item.details.map((d) => <li key={d} className="flex gap-2"><span className="text-accent">•</span>{d}</li>)}</ul>
            </Fold>
            <Fold title="Collection & delivery">Collect from our shop at Speed Printers Building, 10 Kirinyaga Road, Nairobi, or ask us to deliver. We confirm the delivery fee with you when you order.</Fold>
            <Fold title="Bulk & custom orders">Kitting out a church, school, team or event? Message us with the quantity you need and we'll send you a tailored quote.</Fold>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-20 lg:pt-28">
        <div className="flex items-end justify-between border-b border-foreground/10 pb-5">
          <h2 className="font-body text-2xl lg:text-3xl font-light uppercase tracking-tight">You may also like</h2>
          <Link to="/merch#shop" className="text-[12px] uppercase tracking-[0.18em] text-foreground/60 hover:text-foreground">View all</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
          {related.map((m) => (
            <Link key={m.id} to={`/merch/${m.id}`} className="group block">
              <div className="relative aspect-[3/4] bg-[#eeece8] overflow-hidden">
                <img src={m.images[0]} alt={`Berille ${m.name}`} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="mt-3 flex items-start justify-between gap-3 text-[13px]">
                <div><div className="font-medium">{m.name}</div><div className="text-foreground/50 text-[12px] mt-0.5">{m.kind}</div></div>
                <div className="text-foreground/70 whitespace-nowrap">{m.price ? kes(m.price) : "Ask for price"}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
