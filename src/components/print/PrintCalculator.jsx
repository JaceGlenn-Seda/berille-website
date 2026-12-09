import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { SERVICES, SIDES, byCategory, itemsOf, quoteTotals } from "@/lib/printRates";
import { kes } from "@/lib/brand";

const field = "w-full h-12 rounded-xl border border-border bg-card px-4 text-sm outline-none focus:border-primary";

export default function PrintCalculator() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["print-rates"],
    queryFn: async () => (await base44.entities.PrintRate.list({ sort: "sort_order", limit: 200 })).items,
  });

  const [service, setService] = useState(SERVICES[0]);
  const [item, setItem] = useState("");
  const [sides, setSides] = useState(SIDES[0]);
  const [qty, setQty] = useState(100);
  const [lamination, setLamination] = useState("");
  const [foil, setFoil] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState("");

  const items = useMemo(() => itemsOf(rows, service), [rows, service]);
  // Choices made on the rate card above ("Get a quote") arrive here.
  const pendingItem = useRef(null);
  useEffect(() => {
    const want = pendingItem.current;
    pendingItem.current = null;
    setItem(want && items.includes(want) ? want : items[0] || "");
  }, [items]);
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

  const laminationOptions = byCategory(rows, "Lamination");
  const foilOptions = byCategory(rows, "Foil");
  const totals = quoteTotals(rows, { service, item, sides, qty: Number(qty) || 0, lamination, foil });
  const onRequest = totals.unit == null;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.phone) { setError("Please add your name, email and phone."); return; }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("submitQuoteRequest", {
        ...form, service, material: item, sides: service === "Paper printing" ? sides : "Per piece",
        quantity: Number(qty) || 0, lamination, foil,
      });
      setSent(res.data);
    } catch {
      setError("We couldn't send the quote. Please try again or email us.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] items-start">
      <div className="rounded-3xl border border-border bg-card p-6 lg:p-9 space-y-6">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">1. Service</div>
          <div className="grid grid-cols-3 gap-2">
            {SERVICES.map((s) => (
              <button key={s} onClick={() => setService(s)} className={`px-3 py-3 rounded-xl border text-xs sm:text-sm transition ${service === s ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"}`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-sm block">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">2. Material</span>
            <select value={item} onChange={(e) => setItem(e.target.value)} className={`${field} mt-2`} disabled={isLoading}>
              {items.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </label>
          {service === "Paper printing" && (
            <label className="text-sm block">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">3. Sides</span>
              <select value={sides} onChange={(e) => setSides(e.target.value)} className={`${field} mt-2`}>
                {SIDES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          )}
          <label className="text-sm block">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">4. Quantity</span>
            <input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className={`${field} mt-2`} />
          </label>
          <label className="text-sm block">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">5. Lamination (optional)</span>
            <select value={lamination} onChange={(e) => setLamination(e.target.value)} className={`${field} mt-2`}>
              <option value="">None</option>
              {laminationOptions.map((r) => <option key={r.id} value={r.item}>{r.item}{typeof r.price_kes === "number" ? ` · ${kes(r.price_kes)}` : ""}</option>)}
            </select>
          </label>
          <label className="text-sm block">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">6. Foil (optional)</span>
            <select value={foil} onChange={(e) => setFoil(e.target.value)} className={`${field} mt-2`}>
              <option value="">None</option>
              {foilOptions.map((r) => <option key={r.id} value={r.item}>{r.item}{typeof r.price_kes === "number" ? ` · ${kes(r.price_kes)}` : ""}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="rounded-3xl bg-primary text-primary-foreground p-7 lg:p-8 space-y-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">Your estimate</div>
        {onRequest ? (
          <div className="font-heading text-4xl leading-tight">Price on request</div>
        ) : (
          <>
            <div className="font-heading text-5xl leading-none">{kes(totals.total)}</div>
            <div className="text-sm text-white/70">
              {kes(totals.unit)} per unit{totals.addons ? ` + ${kes(totals.addons)} add-ons` : ""} × {Number(qty) || 0}
            </div>
          </>
        )}

        {sent ? (
          <div className="rounded-2xl bg-white/10 p-5 text-sm space-y-2">
            <CheckCircle2 className="w-6 h-6 text-accent" />
            <div className="font-medium">Quote sent to {form.email}</div>
            <div className="text-white/75">Your estimate is {kes(sent.total_kes)}. Our team will confirm it shortly.</div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-11 rounded-xl bg-white/10 border border-white/25 px-4 text-sm placeholder:text-white/55 outline-none focus:border-accent" />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-11 rounded-xl bg-white/10 border border-white/25 px-4 text-sm placeholder:text-white/55 outline-none focus:border-accent" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-11 rounded-xl bg-white/10 border border-white/25 px-4 text-sm placeholder:text-white/55 outline-none focus:border-accent" />
            {error && <div className="text-xs text-red-200">{error}</div>}
            <button disabled={busy || onRequest} className="w-full h-12 rounded-full bg-accent text-accent-foreground text-sm font-medium disabled:opacity-60">
              {busy ? "Sending…" : "Email me this quote"}
            </button>
          </form>
        )}
        <p className="text-[11px] text-white/55">Prices per unit. Final quote confirmed by our team.</p>
      </div>
    </div>
  );
}