import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, MessageCircle, Mail, Layers, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { byCategory, itemsOf, quoteTotals, rateFor } from "@/lib/printRates";
import { kes, WHATSAPP } from "@/lib/brand";
import PriceTables, { STICKER_SWATCH, FOIL_SWATCH, FILM_SWATCH } from "@/components/print/PriceTables";

const priceOf = (r) => (r && typeof r.price_kes === "number" ? r.price_kes : null);
const gsmOf = (item) => Number((item.match(/(\d+)\s*gsm/i) || [])[1]) || null;

/* ---------- small illustrations (no photos needed) ---------- */
function PaperArt({ className = "" }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      {[0, 1, 2].map((i) => (
        <div key={i} className="absolute rounded-[4px] bg-[#fffdf8] border border-[#e4ddcf] shadow-md"
          style={{ inset: `${14 + i * 6}% ${22 - i * 6}% ${10 - i * 3}% ${26 - i * 8}%`, transform: `rotate(${(i - 1) * 7}deg)` }}>
          {i === 2 && <div className="p-[12%] space-y-[6%]">{[70, 90, 60, 85].map((w, k) => <div key={k} className="h-[3px] rounded bg-[#d8cfbf]" style={{ width: `${w}%` }} />)}</div>}
        </div>
      ))}
    </div>
  );
}
function StickerArt({ className = "" }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <div className="absolute rounded-lg bg-white shadow-md border border-[#e4ddcf] grid grid-cols-3"
        style={{ left: "22%", right: "22%", top: "20%", bottom: "20%", gap: "8%", padding: "8%" }}>
        {["#003366", "#C5A059", "#7a2e2e", "#C5A059", "#003366", "#2f4a3a"].map((c, i) => (
          <div key={i} className="rounded-full" style={{ background: c, aspectRatio: "1" }} />
        ))}
      </div>
    </div>
  );
}
function BannerArt({ className = "" }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <div className="absolute rounded-sm shadow-lg flex flex-col items-center justify-center"
        style={{ left: "32%", right: "32%", top: "10%", bottom: "18%", background: "#003366", gap: "8%" }}>
        <div style={{ width: "50%", height: 3, background: "#C5A059" }} />
        <div style={{ width: "66%", height: 3, background: "rgba(255,255,255,.7)" }} />
        <div style={{ width: "40%", height: 3, background: "rgba(255,255,255,.4)" }} />
      </div>
      <div className="absolute" style={{ left: "calc(50% - 1px)", bottom: "6%", width: 2, height: "12%", background: "#8a8f99" }} />
      <div className="absolute rounded" style={{ left: "38%", right: "38%", bottom: "5%", height: 3, background: "#8a8f99" }} />
    </div>
  );
}
const PRODUCTS = [
  { key: "Paper printing", label: "Paper printing", Art: PaperArt, unit: "sheet" },
  { key: "Stickers", label: "Stickers", Art: StickerArt, unit: "piece" },
  { key: "Banners", label: "Banners", Art: BannerArt, unit: "piece" },
];

/* ---------- option tile ---------- */
function Tile({ active, onClick, title, sub, swatch, children, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`relative text-left rounded-2xl border bg-card overflow-hidden transition focus:outline-none ${
        active ? "border-primary ring-2 ring-primary/20 shadow-md" : "border-border hover:border-primary/40 hover:shadow-sm"
      } disabled:opacity-40`}>
      {active && <span className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-primary text-primary-foreground grid place-items-center"><Check className="w-3 h-3" /></span>}
      {swatch !== undefined && <div className={`h-16 ${swatch}`}>{children}</div>}
      <div className="px-3.5 py-3">
        <div className="text-sm font-medium text-foreground leading-tight">{title}</div>
        {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
      </div>
    </button>
  );
}

function Section({ title, hint, children }) {
  return (
    <div className="py-7 border-t border-border/70 first:border-t-0">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h3 className="font-heading text-xl text-primary font-semibold">{title}</h3>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-border/70">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-5 text-left">
        <span className="font-heading text-xl text-primary font-semibold">{title}</span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-8">{children}</div>}
    </div>
  );
}

const paperSwatch = (item) => {
  const gsm = gsmOf(item) || 120;
  const shade = Math.max(0, Math.min(1, (gsm - 70) / 230));
  return { background: `linear-gradient(135deg, #fffdf8, rgb(${238 - shade * 20}, ${232 - shade * 22}, ${220 - shade * 26}))` };
};

export default function PrintStudio({ rows }) {
  const [service, setService] = useState("Paper printing");
  const [item, setItem] = useState("");
  const [sides, setSides] = useState("Single-sided");
  const [qty, setQty] = useState(100);
  const [lamination, setLamination] = useState("");
  const [foil, setFoil] = useState("");
  const [askContact, setAskContact] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState("");

  const items = useMemo(() => itemsOf(rows, service), [rows, service]);
  const pendingItem = useRef(null);
  useEffect(() => {
    const want = pendingItem.current;
    pendingItem.current = null;
    setItem(want && items.includes(want) ? want : items[0] || "");
  }, [items]);

  // "Get a quote" on the full price list lands here.
  useEffect(() => {
    const onQuote = (e) => {
      const d = e.detail || {};
      if (d.sides) setSides(d.sides);
      if (d.lamination !== undefined) setLamination(d.lamination);
      if (d.foil !== undefined) setFoil(d.foil);
      if (d.service && d.service !== service) { pendingItem.current = d.item; setService(d.service); }
      else if (d.item) setItem(d.item);
    };
    window.addEventListener("berille:quote", onQuote);
    return () => window.removeEventListener("berille:quote", onQuote);
  }, [service]);

  const product = PRODUCTS.find((p) => p.key === service);
  const film = byCategory(rows, "Lamination");
  const foils = byCategory(rows, "Foil");
  const quantity = Math.max(0, Number(qty) || 0);
  const totals = quoteTotals(rows, { service, item, sides, qty: quantity, lamination, foil });
  const ready = item && quantity > 0 && totals.unit != null;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.phone) { setError("Please add your name, email and phone."); return; }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("submitQuoteRequest", {
        ...form, service, material: item, sides: service === "Paper printing" ? sides : "Per piece",
        quantity, lamination, foil,
      });
      setSent(res.data);
    } catch {
      setError("We couldn't send the quote. Please try again or WhatsApp us.");
    } finally {
      setBusy(false);
    }
  };

  const field = "w-full h-11 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-primary";
  const spec = [
    ["Product", service],
    ["Material", item || "—"],
    ["Printing", service === "Paper printing" ? sides : "—"],
    ["Quantity", quantity ? quantity.toLocaleString("en-KE") : "—"],
    ["Film", lamination || "None"],
    ["Foil", foil || "None"],
  ];

  return (
    <div id="studio" className="scroll-mt-24">
      {/* Product type */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
        <div className="text-sm font-medium text-foreground shrink-0 lg:w-28">Choose a product type</div>
        <div className="grid grid-cols-3 gap-3 flex-1 max-w-2xl">
          {PRODUCTS.map(({ key, label, Art }) => (
            <button key={key} onClick={() => setService(key)}
              className={`rounded-2xl border p-2 pb-3 text-center transition ${
                service === key ? "border-primary bg-primary/[0.04] ring-2 ring-primary/20" : "border-border bg-card hover:border-primary/40"
              }`}>
              <div className="h-24 sm:h-28 rounded-xl bg-[linear-gradient(160deg,#efe9df,#e2d9ca)] relative overflow-hidden">
                <Art className="absolute inset-0" />
              </div>
              <div className="mt-2 text-sm font-medium">{label}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_420px] items-start">
        {/* Options */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
            <h2 className="font-heading text-4xl text-primary font-semibold">{service}</h2>
            <div className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3 max-w-xs">
              <Layers className="w-5 h-5 text-accent shrink-0" />
              <p className="text-xs text-muted-foreground leading-snug">Printed at our Kirinyaga Road shop in Nairobi. Collect in town or have it delivered.</p>
            </div>
          </div>

          <Section title={service === "Paper printing" ? "Paper" : service === "Stickers" ? "Sticker finish" : "Banner material"}
            hint={`Price per ${product.unit}`}>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((it) => {
                const r = service === "Paper printing" ? rateFor(rows, service, it, sides) : rateFor(rows, service, it);
                const p = priceOf(r);
                const backlit = /backlit/i.test(it), satin = /satin/i.test(it);
                const sw = service === "Stickers" ? STICKER_SWATCH[it] || "bg-secondary"
                  : service === "Banners" ? (backlit ? "bg-[radial-gradient(circle_at_50%_40%,#fff7d6,#f3d98b_40%,#003366_100%)]" : satin ? "bg-[linear-gradient(135deg,#f7f1e6,#e9dcc6_50%,#f7f1e6)]" : "bg-[linear-gradient(135deg,#0b3c6e,#003366_60%,#002446)]")
                  : "";
                return (
                  <Tile key={it} active={item === it} onClick={() => setItem(it)} title={it}
                    sub={p == null ? "Price on request" : `${kes(p)} / ${product.unit}`} swatch={sw}>
                    {service === "Paper printing" && (
                      <div className="h-full grid place-items-center" style={paperSwatch(it)}>
                        <span className="font-heading text-2xl text-primary/80">{gsmOf(it) ? `${gsmOf(it)}gsm` : ""}</span>
                      </div>
                    )}
                  </Tile>
                );
              })}
            </div>
          </Section>

          {service === "Paper printing" && (
            <Section title="Printing">
              <div className="grid grid-cols-2 gap-3 max-w-md">
                {["Single-sided", "Double-sided"].map((s) => (
                  <Tile key={s} active={sides === s} onClick={() => setSides(s)} title={s}
                    sub={s === "Single-sided" ? "Print on the front only" : "Print on both sides"} swatch="bg-[linear-gradient(160deg,#efe9df,#e2d9ca)]">
                    <div className="h-full flex items-center justify-center gap-2">
                      <div className="w-8 h-10 bg-white rounded-sm shadow border border-[#e4ddcf] p-1 space-y-1">{[1, 2, 3].map((k) => <div key={k} className="h-[2px] bg-[#c9bfa9]" />)}</div>
                      {s === "Double-sided" && <div className="w-8 h-10 bg-white rounded-sm shadow border border-[#e4ddcf] p-1 space-y-1">{[1, 2, 3].map((k) => <div key={k} className="h-[2px] bg-[#c9bfa9]" />)}</div>}
                    </div>
                  </Tile>
                ))}
              </div>
            </Section>
          )}

          <Section title="Quantity" hint={`${product.unit}s`}>
            <div className="flex flex-wrap items-center gap-2">
              <input type="number" min={1} max={100000} value={qty} onChange={(e) => setQty(e.target.value)}
                className="w-32 h-11 rounded-xl border border-border bg-card px-4 text-sm outline-none focus:border-primary" />
              {[50, 100, 250, 500, 1000].map((n) => (
                <button key={n} onClick={() => setQty(n)}
                  className={`h-11 px-4 rounded-xl border text-sm transition ${Number(qty) === n ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40"}`}>{n}</button>
              ))}
            </div>
          </Section>

          <Section title="Film finish" hint="Optional · added per unit">
            <div className="grid gap-3 grid-cols-3 sm:grid-cols-6">
              <Tile active={!lamination} onClick={() => setLamination("")} title="None" swatch="bg-[repeating-linear-gradient(45deg,#f4f1ea_0_6px,#ebe6dc_6px_12px)]" />
              {film.map((r) => (
                <Tile key={r.id} active={lamination === r.item} onClick={() => setLamination(r.item)} title={r.item}
                  sub={`+${kes(r.price_kes)}`} swatch={FILM_SWATCH[r.item] || "bg-secondary"} />
              ))}
            </div>
          </Section>

          <Section title="Foil" hint="Optional · added per unit">
            <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
              <Tile active={!foil} onClick={() => setFoil("")} title="None" swatch="bg-[repeating-linear-gradient(45deg,#f4f1ea_0_6px,#ebe6dc_6px_12px)]" />
              {foils.map((r) => (
                <Tile key={r.id} active={foil === r.item} onClick={() => setFoil(r.item)} title={r.item}
                  sub={`+${kes(r.price_kes)}`} swatch={FOIL_SWATCH(r.item)} />
              ))}
            </div>
          </Section>

          <div className="mt-4">
            <Accordion title="Full price list">
              <PriceTables rows={rows} compact />
            </Accordion>
            <Accordion title="Bulk orders & custom jobs">
              <p className="text-sm text-muted-foreground max-w-xl">Printing a large run, a custom size, or something not listed here? Message us with the details and we'll send you a tailored quote.</p>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#25D366] text-white text-sm font-medium">
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </Accordion>
          </div>
        </div>

        {/* Summary */}
        <aside id="quote-summary" className="scroll-mt-24 lg:sticky lg:top-24 rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="relative h-52 rounded-2xl bg-[linear-gradient(160deg,#eef0f6,#dfe3ee)] overflow-hidden">
            {ready ? (
              <>
                <product.Art className="absolute inset-0" />
                {foil && <div className={`absolute bottom-4 left-4 h-6 px-3 rounded-full text-[11px] font-medium grid place-items-center text-primary shadow ${FOIL_SWATCH(foil)}`}>{foil} foil</div>}
                {lamination && <div className="absolute bottom-4 right-4 h-6 px-3 rounded-full bg-white/90 text-[11px] font-medium grid place-items-center text-primary shadow">{lamination} film</div>}
              </>
            ) : (
              <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Select all options</div>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
            {spec.map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{k}</dt>
                <dd className="text-sm text-foreground truncate">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 pt-5 border-t border-border">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">{ready ? `${kes(totals.unit + totals.addons)} per ${product.unit}` : "Choose your options"}</span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-heading text-4xl font-semibold text-primary">{ready ? kes(totals.total) : totals.unit == null && item ? "On request" : "KES 0"}</span>
              <span className="text-xs text-muted-foreground">estimate</span>
            </div>
          </div>

          {sent ? (
            <div className="mt-5 rounded-2xl bg-secondary p-4 flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm"><strong>Quote sent.</strong> Check your inbox for the full breakdown. Our team will confirm the final price shortly.</div>
            </div>
          ) : askContact ? (
            <form onSubmit={submit} className="mt-5 space-y-2.5">
              <input className={field} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className={field} type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className={field} type="tel" placeholder="Phone (e.g. 0712 345 678)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button disabled={busy || !ready} className="w-full h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
                {busy ? "Sending…" : "Send my quote"}
              </button>
            </form>
          ) : (
            <div className="mt-5 grid gap-2.5">
              <button disabled={!ready} onClick={() => setAskContact(true)}
                className="w-full h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50">
                <Mail className="w-4 h-4" /> Email me this quote
              </button>
              <a href={WHATSAPP} target="_blank" rel="noreferrer"
                className="w-full h-12 rounded-full border border-border text-sm font-medium inline-flex items-center justify-center gap-2 hover:border-primary/40">
                <MessageCircle className="w-4 h-4 text-[#25D366]" /> Ask on WhatsApp
              </a>
            </div>
          )}
        </aside>
      </div>

      {/* Phones: keep the running total in view */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur px-5 py-3 flex items-center justify-between gap-4">
        <div>
          <div className="text-[11px] text-muted-foreground">Estimate</div>
          <div className="font-heading text-2xl font-semibold text-primary leading-none">{ready ? kes(totals.total) : "—"}</div>
        </div>
        <button onClick={() => document.getElementById("quote-summary")?.scrollIntoView({ behavior: "smooth" })}
          className="h-11 px-5 rounded-full bg-primary text-primary-foreground text-sm font-medium">Get my quote</button>
      </div>
    </div>
  );
}
