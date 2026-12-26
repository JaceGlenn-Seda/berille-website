import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ChevronRight, Minus, Plus, ShoppingBag, Store, Truck, ShieldCheck, ChevronDown, Check } from "lucide-react";
import { useMerch } from "@/lib/useMerch";
import { useCart } from "@/lib/cart";
import { kes } from "@/lib/brand";

// Single product page for a merch item, in the same editorial style as /merch.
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
  const { list: MERCH, find } = useMerch();
  const item = find(id);
  const navigate = useNavigate();
  const { add } = useCart();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState("");
  const [added, setAdded] = useState(false);
  useEffect(() => { setImg(0); setQty(1); setSize(""); setAdded(false); window.scrollTo(0, 0); }, [id]);

  if (!item) {
    return (
      <div className="py-32 text-center px-5">
        <h1 className="text-4xl text-primary font-semibold">We couldn't find that item</h1>
        <Link to="/merch" className="inline-block mt-6 h-12 px-8 bg-primary text-white text-[12px] font-medium uppercase tracking-[0.2em] leading-[48px]">Back to merch</Link>
      </div>
    );
  }

  const related = [...MERCH.filter((m) => m.kind === item.kind && m.id !== item.id), ...MERCH.filter((m) => m.kind !== item.kind)].slice(0, 4);
  const needsSize = item.sizes?.length > 0;
  const canBuy = !!item.price && (!needsSize || size);
  const addToCart = (go) => {
    if (!canBuy) return;
    add({ key: `merch-${item.id}-${size || "one"}`, kind: "merch", merchId: item.id, size: size || null, title: `Berille ${item.name}`,
      author: item.kind, format: size ? `Size ${size}` : item.kind, price: item.price, qty, image: item.images[0] });
    if (go) navigate("/cart"); else { setAdded(true); setTimeout(() => setAdded(false), 2500); }
  };

  return (
    <div className="bg-white font-body pb-24">
      {/* Breadcrumb */}
      <nav className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-6 flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] text-foreground/50">
        <Link to="/merch" className="hover:text-foreground">Merch</Link><ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/merch?cat=${item.kind}`} className="hover:text-foreground">{item.kind}</Link><ChevronRight className="w-3.5 h-3.5" />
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
          <div className="mt-4 text-lg text-foreground/80">{item.price ? kes(item.price) : "Price coming soon"}</div>
          <p className="mt-6 text-[15px] leading-relaxed text-foreground/70 max-w-lg">{item.blurb}</p>

          {needsSize && (
            <div className="mt-8">
              <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/55 mb-2">Size</div>
              <div className="flex flex-wrap gap-2">
                {item.sizes.map((z) => (
                  <button key={z} onClick={() => setSize(z)} className={`min-w-12 h-12 px-3 border text-sm ${size === z ? "border-primary bg-primary text-white" : "border-foreground/20 hover:border-primary"}`}>{z}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/55 mb-2">Quantity</div>
            <div className="inline-flex items-center border border-foreground/20">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-12 h-12 grid place-items-center hover:bg-[#f4f2ee]" aria-label="Fewer"><Minus className="w-4 h-4" /></button>
              <input value={qty} onChange={(e) => setQty(Math.max(1, Math.min(999, Number(e.target.value.replace(/\D/g, "")) || 1)))} className="w-14 h-12 text-center outline-none" aria-label="Quantity" />
              <button onClick={() => setQty((q) => Math.min(999, q + 1))} className="w-12 h-12 grid place-items-center hover:bg-[#f4f2ee]" aria-label="More"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 max-w-md">
            {item.price ? (
              <>
                <button onClick={() => addToCart(true)} disabled={!canBuy} className="h-14 bg-primary text-white text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-40">
                  Buy now
                </button>
                <button onClick={() => addToCart(false)} disabled={!canBuy} className="h-14 border border-primary text-primary text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 hover:bg-[#f4f2ee] disabled:opacity-40">
                  {added ? <><Check className="w-4 h-4" /> Added to cart</> : <><ShoppingBag className="w-4 h-4" /> Add to cart</>}
                </button>
                {needsSize && !size && <p className="text-[12px] text-foreground/55">Choose a size to continue.</p>}
              </>
            ) : (
              <div className="h-14 border border-foreground/15 text-foreground/50 text-[12px] font-medium uppercase tracking-[0.2em] grid place-items-center">Price coming soon</div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 max-w-md text-center">
            {[[Store, "Collect in Nairobi"], [Truck, "Delivery available"], [ShieldCheck, "Secure M-Pesa or card"]].map(([I, t]) => (
              <div key={t} className="bg-[#f4f2ee] px-2 py-4"><I className="w-5 h-5 mx-auto text-primary" /><div className="mt-2 text-[11px] uppercase tracking-[0.12em] text-foreground/70">{t}</div></div>
            ))}
          </div>

          <div className="mt-8 max-w-lg border-t border-foreground/10">
            <Fold title="Details" open>
              <ul className="space-y-1.5">{item.details.map((d) => <li key={d} className="flex gap-2"><span className="text-accent">•</span>{d}</li>)}</ul>
            </Fold>
            <Fold title="Collection & delivery">Collect from our shop at Speed Printers Building, 10 Kirinyaga Road, Nairobi, or choose delivery at checkout. We confirm the delivery fee with you before dispatch, and you get an email the moment your order is ready.</Fold>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-20 lg:pt-28">
        <div className="flex items-end justify-between border-b border-foreground/10 pb-5">
          <h2 className="font-body text-2xl lg:text-3xl font-light uppercase tracking-tight">You may also like</h2>
          <Link to="/merch" className="text-[12px] uppercase tracking-[0.18em] text-foreground/60 hover:text-foreground">View all</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
          {related.map((m) => (
            <Link key={m.id} to={`/merch/${m.id}`} className="group block">
              <div className="relative aspect-[3/4] bg-[#eeece8] overflow-hidden">
                <img src={m.images[0]} alt={`Berille ${m.name}`} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="mt-3 flex items-start justify-between gap-3 text-[13px]">
                <div><div className="font-medium">{m.name}</div><div className="text-foreground/50 text-[12px] mt-0.5">{m.kind}</div></div>
                <div className="text-foreground/70 whitespace-nowrap">{m.price ? kes(m.price) : "Price coming soon"}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
