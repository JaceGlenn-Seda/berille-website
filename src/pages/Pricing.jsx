import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Baby, GraduationCap, NotebookPen, Newspaper, Award } from "lucide-react";
import { DEFAULT_RATES, OPTIONS, PRODUCTS, BINDING_LIMITS, calcCost, authorEarns } from "@/lib/pricing";
import { useRates } from "@/lib/useBooks";
import OptionGroup from "@/components/pricing/OptionGroup";
import PriceBar from "@/components/pricing/PriceBar";
import PricingBanner from "@/components/pricing/PricingBanner";
import CraftBand from "@/components/pricing/CraftBand";

const ICONS = { BookOpen, Baby, GraduationCap, NotebookPen, Newspaper, Award };

export default function Pricing() {
  const nav = useNavigate();
  const { data } = useRates();
  const rates = { ...DEFAULT_RATES, ...(data || {}) };
  const [params] = useSearchParams();
  const initial = PRODUCTS.find((p) => p.id === params.get("product")) || PRODUCTS[0];
  const [product, setProduct] = useState(initial.id);
  const [s, setS] = useState({ ...initial.preset, finish: "matte", qty: 1 });
  const [retail, setRetail] = useState(1500);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const p = PRODUCTS.find((x) => x.id === params.get("product"));
    if (p && p.id !== product) {
      setProduct(p.id);
      setS((x) => ({ ...x, ...p.preset }));
    }
  }, [params]);

  const pick = (p) => {
    setProduct(p.id);
    setS((x) => ({ ...x, ...p.preset }));
  };
  const [min, max] = BINDING_LIMITS[s.binding];
  const pages = Math.min(max, Math.max(min, Number(s.pages) || min));
  const spec = { ...s, pages };
  const c = calcCost(rates, spec);
  const earn = authorEarns(c.single, retail);
  const label = PRODUCTS.find((p) => p.id === product).label;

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
  const changeBinding = (v) => {
    const [a, b] = BINDING_LIMITS[v];
    setS((x) => ({ ...x, binding: v, pages: Math.min(b, Math.max(a, Number(x.pages) || a)) }));
  };

  return (
    <div className="pb-40">
      <PricingBanner />
      <CraftBand />
      <div className="mx-auto max-w-[1100px] px-5 py-16 space-y-16">
        <div>
          <h2 className="text-3xl text-primary font-semibold mb-5">1. Choose a product type</h2>
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Select value={product} onValueChange={(v) => pick(PRODUCTS.find((p) => p.id === v))}>
              <SelectTrigger className="h-12 w-full sm:w-72 rounded-xl border-border bg-card text-base">
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {PRODUCTS.map((p) => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">Pick a category to jump straight to its rates</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {PRODUCTS.map((p) => {
              const I = ICONS[p.icon];
              return (
                <button key={p.id} onClick={() => pick(p)} className={`rounded-2xl border p-6 text-left transition ${product === p.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"}`}>
                  <I className="w-8 h-8" /><div className="mt-5 font-heading text-2xl">{p.label}</div>
                </button>
              );
            })}
          </div>
        </div>
        <OptionGroup title="2. Book size" value={s.size} onChange={(v) => set("size", v)} options={OPTIONS.size} />
        <div>
          <h2 className="text-3xl text-primary font-semibold mb-5">3. Page count</h2>
          <div className="flex items-center gap-4">
            <input type="number" value={s.pages} onChange={(e) => set("pages", e.target.value)} onBlur={() => set("pages", pages)} className="h-12 w-32 rounded-xl border border-border bg-card px-4 text-lg" />
            <span className="text-sm text-muted-foreground">{min}–{max} pages for {s.binding === "saddle" ? "saddle stitch" : s.binding}</span>
          </div>
        </div>
        <OptionGroup title="4. Interior colour" value={s.ink} onChange={(v) => set("ink", v)} options={OPTIONS.ink} />
        <OptionGroup title="5. Paper type" value={s.paper} onChange={(v) => set("paper", v)} options={OPTIONS.paper} />
        <OptionGroup title="6. Binding" value={s.binding} onChange={changeBinding} options={OPTIONS.binding} />
        <OptionGroup title="7. Cover finish" value={s.finish} onChange={(v) => set("finish", v)} options={OPTIONS.finish} />
        <div>
          <h2 className="text-3xl text-primary font-semibold mb-5">8. Quantity & retail price</h2>
          <div className="flex flex-wrap gap-6">
            <label className="text-sm">Copies<input type="number" min={1} value={s.qty} onChange={(e) => set("qty", Math.max(1, Number(e.target.value) || 1))} className="block mt-1 h-12 w-32 rounded-xl border border-border bg-card px-4 text-lg" /></label>
            <label className="text-sm">Retail price (KES)<input type="number" min={0} value={retail} onChange={(e) => setRetail(Number(e.target.value) || 0)} className="block mt-1 h-12 w-40 rounded-xl border border-border bg-card px-4 text-lg" /></label>
          </div>
        </div>
      </div>
      <PriceBar label={label} c={c} qty={s.qty} earn={earn} onTemplate={template} onCreate={create} />
    </div>
  );
}