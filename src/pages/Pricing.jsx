import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Check, ChevronDown, Download, FileText, BookOpenCheck, Store } from "lucide-react";
import { DEFAULT_RATES, OPTIONS, PRODUCTS, BINDING_LIMITS, calcCost, authorEarns } from "@/lib/pricing";
import { useRates } from "@/lib/useBooks";
import { kes, WHATSAPP, DELIVERY } from "@/lib/brand";
import { BindingArt, InkArt, PaperArt, FinishArt, PreviewBook } from "@/components/pricing/BookArt";

// Free photos from Unsplash (Unsplash License), shown on the product-type tiles.
const u = (id) => `https://images.unsplash.com/${id}?w=480&h=300&q=70&auto=format&fit=crop`;
const PHOTOS = {
  print: u("photo-1686161238569-f32e92b6c363"),
  children: u("photo-1666888735993-6ed30a900f36"),
  textbook: u("photo-1630852722128-db210d1b62a7"),
  notebook: u("photo-1562217199-6e6d4cd031f5"),
  magazine: u("photo-1598027097863-319c291951a5"),
  yearbook: u("photo-1491841651911-c44c30c34548"),
};

const BINDING_GROUPS = [
  ["Paperback options", ["paperback", "coil", "saddle"]],
  ["Hardcover options", ["hardcover"]],
];
const BINDING_LABEL = { paperback: "Perfect Bound", coil: "Coil Bound", saddle: "Saddle Stitch", hardcover: "Case Wrap" };
const label = (group, id) => (OPTIONS[group].find((o) => o[0] === id) || [])[1] || id;

function Tile({ active, onClick, title, sub, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`group w-[132px] sm:w-[148px] text-left rounded-xl bg-card transition ${active ? "ring-2 ring-primary" : "ring-1 ring-border hover:ring-primary/40"}`}>
      <div className="relative h-[96px] sm:h-[104px] m-1.5 rounded-lg overflow-hidden">
        {children}
        {active && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground grid place-items-center"><Check className="w-3 h-3" /></span>}
      </div>
      <div className="px-3 pb-3 pt-1">
        <div className={`text-[13px] leading-tight ${active ? "text-primary font-medium" : "text-foreground"}`}>{title}</div>
        {sub && <div className="text-[11px] text-muted-foreground mt-0.5 leading-tight">{sub}</div>}
      </div>
    </button>
  );
}

function Group({ title, more, children }) {
  return (
    <section className="py-7">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="text-[17px] font-semibold text-foreground">{title}</h3>
        {more && <Link to={more[1]} className="text-xs text-primary underline underline-offset-2">{more[0]}</Link>}
      </div>
      {children}
    </section>
  );
}

function Accordion({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-border">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-5 text-left text-[17px] font-semibold text-foreground/80">
        {title}<ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-8">{children}</div>}
    </div>
  );
}

export default function Pricing() {
  const nav = useNavigate();
  const { data } = useRates();
  const rates = { ...DEFAULT_RATES, ...(data || {}) };
  const [params] = useSearchParams();
  const initial = PRODUCTS.find((p) => p.id === params.get("product")) || PRODUCTS[0];
  const [product, setProduct] = useState(initial.id);
  const [s, setS] = useState({ ...initial.preset, finish: "matte", qty: 1 });
  const [retail, setRetail] = useState(1500);
  const [delivery, setDelivery] = useState("collect");
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const p = PRODUCTS.find((x) => x.id === params.get("product"));
    if (p && p.id !== product) { setProduct(p.id); setS((x) => ({ ...x, ...p.preset })); }
  }, [params]);

  const pick = (p) => { setProduct(p.id); setS((x) => ({ ...x, ...p.preset })); };
  const [min, max] = BINDING_LIMITS[s.binding];
  const pages = Math.min(max, Math.max(min, Number(s.pages) || min));
  const spec = { ...s, pages };
  const c = calcCost(rates, spec);
  const earn = authorEarns(c.single, retail);
  const productLabel = PRODUCTS.find((p) => p.id === product).label;
  const ship = DELIVERY.find((d) => d.id === delivery) || DELIVERY[0];

  const changeBinding = (v) => {
    const [a, b] = BINDING_LIMITS[v];
    setS((x) => ({ ...x, binding: v, pages: Math.min(b, Math.max(a, Number(x.pages) || a)) }));
  };
  const create = () => {
    sessionStorage.setItem("berille_spec", JSON.stringify({ ...spec, product, retail }));
    nav("/publish");
  };
  const template = () => {
    const w = 148 * 2 + c.spine, h = 210;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff" stroke="#003366"/><rect x="148" width="${c.spine || 1}" height="${h}" fill="#e8eef5" stroke="#003366" stroke-dasharray="2"/><text x="${w / 2}" y="${h / 2}" font-size="6" text-anchor="middle" fill="#003366">Back cover | Spine ${c.spine.toFixed(1)}mm | Front cover (${pages} pages)</text></svg>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `berille-cover-template-${pages}pp.svg`;
    a.click();
  };
  const interiorTemplate = () => {
    const sizes = Object.fromEntries(OPTIONS.size.map(([id, , dims]) => [id, dims]));
    const txt = `Berille interior template\n\nBook size: ${label("size", s.size)} (${sizes[s.size]})\nPages: ${pages}\nMargins: 0.75 in inside, 0.5 in outside, top and bottom\nBleed: 0.125 in on all sides if images reach the edge\nExport: PDF with fonts embedded\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    a.download = `berille-interior-guide-${s.size}.txt`;
    a.click();
  };

  const specRows = [
    ["Book size", label("size", s.size)],
    ["Page count", pages],
    ["Binding type", BINDING_LABEL[s.binding]],
    ["Interior colour", label("ink", s.ink)],
    ["Paper type", label("paper", s.paper)],
    ["Cover finish", label("finish", s.finish)],
  ];

  return (
    <div className="pb-24">
      {/* Header */}
      <section className="mx-auto max-w-[1240px] px-5 lg:px-10 pt-12 lg:pt-16">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
          <div className="max-w-2xl">
            <h1 className="text-5xl lg:text-[64px] font-semibold text-foreground leading-[1]">Pricing Calculator</h1>
            <p className="mt-5 text-[17px] text-foreground/80">Calculate your book's printing cost, see what you could earn on the Berille Bookstore, and download free templates with our book cost calculator.</p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-secondary px-5 py-4 max-w-sm">
            <BookOpenCheck className="w-11 h-11 text-primary shrink-0" />
            <div className="text-sm leading-relaxed">
              <div>Need details about formats? <Link to="/print-prices" className="text-primary underline underline-offset-2">See our print price list</Link></div>
              <div className="mt-1.5">Volume discounts on bulk orders? <a href={WHATSAPP} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">Contact us</a></div>
            </div>
          </div>
        </div>

        {/* Product type */}
        <div className="mt-12 flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="text-sm font-medium lg:w-24 shrink-0">Choose a product type</div>
          <div className="flex gap-2.5 overflow-x-auto pb-2 -mx-5 px-5 lg:mx-0 lg:px-0">
            {PRODUCTS.map((p) => (
              <button key={p.id} onClick={() => pick(p)}
                className={`shrink-0 w-[140px] rounded-xl p-1.5 pb-2.5 text-center transition ${product === p.id ? "bg-primary/[0.06] ring-2 ring-primary" : "bg-secondary/60 hover:bg-secondary"}`}>
                <div className="h-[86px] rounded-lg overflow-hidden bg-secondary">
                  <img src={PHOTOS[p.id]} alt={p.label} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div className="mt-2 text-[13px] font-medium">{p.label}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Builder */}
      <section className="mx-auto max-w-[1240px] px-5 lg:px-10 mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] items-start">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <h2 className="text-[28px] font-semibold text-foreground">{productLabel}</h2>
            <div className="flex items-start gap-3 rounded-2xl bg-secondary/70 px-5 py-4 max-w-sm">
              <div className="text-sm">
                <div className="font-medium">Sell on the Berille Bookstore</div>
                <div className="text-muted-foreground text-[13px] mt-0.5">Every approved book can be listed in our online store and read in the Berille reader. You keep 80% of each sale.</div>
              </div>
              <Store className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            </div>
          </div>

          <Group title="Book Size & Page Count">
            <div className="flex flex-col sm:flex-row gap-3">
              <select value={s.size} onChange={(e) => set("size", e.target.value)}
                className="flex-1 h-11 rounded-lg border border-foreground/40 bg-card px-3 text-sm outline-none focus:border-primary">
                {OPTIONS.size.map(([id, name, dims]) => <option key={id} value={id}>{name} ({dims})</option>)}
              </select>
              <input type="number" value={s.pages} onChange={(e) => set("pages", e.target.value)} onBlur={() => set("pages", pages)}
                placeholder="Page Count" className="sm:w-36 h-11 rounded-lg border border-foreground/40 bg-card px-3 text-sm outline-none focus:border-primary" />
            </div>
            <div className="mt-1.5 text-right text-[11px] font-mono tracking-wider text-muted-foreground">MIN–MAX: {min}–{max}</div>
          </Group>

          <Group title="Binding Type" more={["More about binding types", "/publish"]}>
            {BINDING_GROUPS.map(([g, ids]) => (
              <div key={g} className="mb-6 last:mb-0">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-3">{g}</div>
                <div className="flex flex-wrap gap-3">
                  {ids.map((id) => (
                    <Tile key={id} active={s.binding === id} onClick={() => changeBinding(id)} title={BINDING_LABEL[id]}
                      sub={`${BINDING_LIMITS[id][0]}–${BINDING_LIMITS[id][1]} pages`}>
                      <BindingArt type={id} />
                    </Tile>
                  ))}
                </div>
              </div>
            ))}
          </Group>

          <Group title="Interior Colour">
            <div className="flex flex-wrap gap-3">
              {OPTIONS.ink.map(([id, name]) => (
                <Tile key={id} active={s.ink === id} onClick={() => set("ink", id)} title={name}><InkArt type={id} /></Tile>
              ))}
            </div>
          </Group>

          <Group title="Paper Type">
            <div className="flex flex-wrap gap-3">
              {OPTIONS.paper.map(([id, name, note]) => (
                <Tile key={id} active={s.paper === id} onClick={() => set("paper", id)} title={name} sub={note}><PaperArt type={id} /></Tile>
              ))}
            </div>
          </Group>

          <Group title="Cover Finish">
            <div className="flex flex-wrap gap-3">
              {OPTIONS.finish.map(([id, name]) => (
                <Tile key={id} active={s.finish === id} onClick={() => set("finish", id)} title={name}><FinishArt type={id} /></Tile>
              ))}
            </div>
          </Group>

          <div className="mt-4">
            <Accordion title="Earnings Estimates">
              <div className="grid sm:grid-cols-3 gap-4 items-end">
                <label className="text-sm">Your retail price (KES)
                  <input type="number" min={0} value={retail} onChange={(e) => setRetail(Number(e.target.value) || 0)}
                    className="block mt-1.5 w-full h-11 rounded-lg border border-foreground/40 bg-card px-3 text-sm" />
                </label>
                <div className="rounded-xl bg-secondary px-4 py-3"><div className="text-xs text-muted-foreground">Print cost per copy</div><div className="text-lg font-semibold">{kes(c.single)}</div></div>
                <div className="rounded-xl bg-primary text-primary-foreground px-4 py-3"><div className="text-xs text-white/70">You earn per sale</div><div className="text-lg font-semibold text-accent">{kes(earn)}</div></div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">You keep 80% of what's left after the print cost on every Berille Bookstore sale.</p>
            </Accordion>
            <Accordion title="Quantity & Delivery Estimates">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm">Number of copies
                  <input type="number" min={1} value={s.qty} onChange={(e) => set("qty", Math.max(1, Number(e.target.value) || 1))}
                    className="block mt-1.5 w-full h-11 rounded-lg border border-foreground/40 bg-card px-3 text-sm" />
                </label>
                <label className="text-sm">Delivery
                  <select value={delivery} onChange={(e) => setDelivery(e.target.value)} className="block mt-1.5 w-full h-11 rounded-lg border border-foreground/40 bg-card px-3 text-sm">
                    {DELIVERY.map((d) => <option key={d.id} value={d.id}>{d.label}{d.price ? ` · ${kes(d.price)}` : " · Free"}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                {[["Per copy", kes(c.perCopy)], ["Bulk discount", `${c.pct}%`], ["Delivery", ship.price ? kes(ship.price) : "Free"], ["Order total", kes(c.total + ship.price)]].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-secondary px-4 py-3"><div className="text-xs text-muted-foreground">{k}</div><div className="font-semibold">{v}</div></div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Bulk discounts start at 10 copies and reach 30% from 500 copies.</p>
            </Accordion>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 rounded-3xl bg-secondary/60 p-4">
          <div className="relative h-64 rounded-2xl overflow-hidden" style={{ background: "linear-gradient(160deg,#e9edf6,#d6deec)" }}>
            <PreviewBook spec={spec} />
          </div>
          <dl className="mt-5 px-1 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {specRows.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{k}</dt>
                <dd className="text-sm truncate">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button onClick={interiorTemplate} className="h-10 rounded-full bg-card border border-border text-[13px] inline-flex items-center justify-center gap-1.5 hover:border-primary/40"><FileText className="w-4 h-4" /> Book Template</button>
            <button onClick={template} className="h-10 rounded-full bg-card border border-border text-[13px] inline-flex items-center justify-center gap-1.5 hover:border-primary/40"><Download className="w-4 h-4" /> Cover Template</button>
          </div>
          <div className="mt-5 px-1 flex items-end justify-between">
            <div><span className="text-3xl font-semibold">{kes(c.perCopy).replace("KES ", "")}</span> <span className="text-sm text-muted-foreground">KES</span></div>
            <div className="text-sm font-medium">per {productLabel}</div>
          </div>
          {c.spine > 0 && <div className="px-1 mt-1 text-xs text-muted-foreground">Spine width {c.spine.toFixed(1)} mm</div>}
          <button onClick={create} className="mt-5 w-full sm:w-auto px-7 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium">Create Your {productLabel}</button>
        </aside>
      </section>
    </div>
  );
}
