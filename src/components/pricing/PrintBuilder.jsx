import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Mail, MessageCircle, CheckCircle2, Layers } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { byCategory, itemsOf, quoteTotals, rateFor } from "@/lib/printRates";
import { kes, WHATSAPP } from "@/lib/brand";
import { Tile, Group, Accordion } from "@/components/pricing/CalcUI";

const NAVY = "#003366";
const GOLD = "#C5A059";

// Banner render (no good free photo of a Berille-style roll-up, so we draw one).
function BannerArt() {
  return (
    <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#eef1f7,#dde3ee)" }}>
      <div className="absolute shadow-lg flex flex-col items-center justify-center rounded-[2px]"
        style={{ left: "36%", right: "36%", top: "10%", bottom: "18%", background: NAVY, gap: "7%" }}>
        <div style={{ width: "46%", height: 3, background: GOLD }} />
        <div style={{ width: "62%", height: 3, background: "rgba(255,255,255,.75)" }} />
        <div style={{ width: "40%", height: 3, background: "rgba(255,255,255,.45)" }} />
      </div>
      <div className="absolute" style={{ left: "calc(50% - 1px)", bottom: "7%", width: 2, height: "11%", background: "#8a8f99" }} />
      <div className="absolute rounded" style={{ left: "40%", right: "40%", bottom: "6%", height: 3, background: "#8a8f99" }} />
    </div>
  );
}

const u = (id) => `https://images.unsplash.com/${id}?w=640&h=420&q=70&auto=format&fit=crop`;
// Photos from Unsplash (Unsplash License): Alexander Grey (paper), Jon Tyson (stickers).
export const PRINT_TYPES = [
  { id: "paper", label: "Paper Printing", service: "Paper printing", unit: "sheet", photo: u("photo-1562240020-ce31ccb0fa7d") },
  { id: "stickers", label: "Stickers", service: "Stickers", unit: "piece", photo: u("photo-1621252756235-7f37e5e5125e") },
  { id: "banners", label: "Banners", service: "Banners", unit: "piece", Art: BannerArt },
];

const priceOf = (r) => (r && typeof r.price_kes === "number" ? r.price_kes : null);
const gsmOf = (item) => Number((item.match(/(\d+)\s*gsm/i) || [])[1]) || null;

/* ---------- option thumbnails ---------- */
const Frame = ({ children, bg = "linear-gradient(160deg,#eef1f7,#dde3ee)" }) => (
  <div className="absolute inset-0 overflow-hidden" style={{ background: bg }}>{children}</div>
);
function PaperThumb({ item }) {
  const gsm = gsmOf(item) || 120;
  const sheets = Math.max(2, Math.min(6, Math.round(gsm / 55)));
  return (
    <Frame>
      {Array.from({ length: sheets }).map((_, i) => (
        <div key={i} className="absolute rounded-[2px] bg-white border border-[#e3dccd] shadow-sm"
          style={{ left: `${22 + i * 2}%`, right: `${24 - i * 2}%`, top: `${20 + i * 3}%`, bottom: `${20 - i * 1.5}%`, transform: `rotate(${-5 + i * 2}deg)` }} />
      ))}
      <div className="absolute inset-x-0 bottom-[8%] text-center font-heading text-lg text-primary/80">{gsmOf(item) ? `${gsmOf(item)}gsm` : ""}</div>
    </Frame>
  );
}
const STICKER = {
  Frost: "linear-gradient(135deg,#f6f7f8,#dfe3e6)",
  Gloss: "linear-gradient(135deg,#ffffff 0%,#e9eef5 40%,#ffffff 55%,#d6dde8 100%)",
  Matte: "#e8e4dc",
  Clear: "repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/12px 12px",
  "Reflective gloss": "linear-gradient(120deg,#c9ccd1,#ffffff 45%,#9aa0a8 70%,#e6e8eb)",
  "Reflective honeycomb": "linear-gradient(120deg,#b8bcc4,#f2f3f5)",
};
function StickerThumb({ item }) {
  return (
    <Frame>
      <div className="absolute rounded-full shadow-md grid place-items-center border-4 border-white"
        style={{ left: "30%", right: "30%", top: "14%", bottom: "14%", background: STICKER[item] || "#eee" }}>
        <span className="font-heading text-primary text-lg">B</span>
      </div>
    </Frame>
  );
}
function BannerThumb({ item }) {
  const backlit = /backlit/i.test(item), satin = /satin/i.test(item);
  const bg = backlit ? "radial-gradient(circle at 50% 40%,#fff7d6,#f3d98b 40%,#003366 100%)" : satin ? "linear-gradient(135deg,#f7f1e6,#e9dcc6 50%,#f7f1e6)" : `linear-gradient(135deg,#0b3c6e,${NAVY} 60%,#002446)`;
  return (
    <Frame>
      <div className="absolute rounded-[2px] shadow-md" style={{ left: "34%", right: "34%", top: "12%", bottom: "16%", background: bg }} />
    </Frame>
  );
}
const FOIL = (name) => {
  const n = name.toLowerCase();
  if (/laser|wavy|quicksand/.test(n)) return "linear-gradient(120deg,#ffd6e8,#c9f0ff,#fff5b8,#d9c9ff,#c9ffd8)";
  if (n.includes("rose")) return "linear-gradient(120deg,#e8b4a6,#fbe1d8,#c98e7e)";
  if (n.includes("copper")) return "linear-gradient(120deg,#b46a3c,#e9a679,#8c4f2b)";
  if (n.includes("sapphire")) return "linear-gradient(120deg,#1d3f8f,#5a7fd8,#152d66)";
  if (n.includes("sky")) return "linear-gradient(120deg,#6cb7e6,#c7e8fb,#4a98c9)";
  if (n.includes("platinum")) return "linear-gradient(120deg,#d9dbe0,#ffffff,#b9bcc4)";
  if (n.includes("silver")) return "linear-gradient(120deg,#a9adb5,#f1f2f4,#8d929b)";
  return "linear-gradient(120deg,#b8892f,#f3d98b,#9c7224)";
};
const FILM = {
  Matte: "#ebe7df",
  Gloss: "linear-gradient(135deg,#ffffff,#e7ecf3 45%,#ffffff 60%,#dfe5ee)",
  Frost: "linear-gradient(135deg,#f3f4f5,#dde1e4)",
  "Soft touch": "#e4ddd2",
  "Holographic/3D": "linear-gradient(120deg,#ffd6e8,#c9f0ff,#fff5b8,#d9c9ff)",
};
const NONE = "repeating-linear-gradient(45deg,#f4f1ea 0 6px,#ebe6dc 6px 12px)";
const Swatch = ({ bg }) => <Frame bg={bg} />;

export default function PrintBuilder({ type }) {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["print-rates"],
    queryFn: async () => (await base44.entities.PrintRate.list({ sort: "sort_order", limit: 200 })).items,
  });
  const service = type.service;
  const items = useMemo(() => itemsOf(rows, service), [rows, service]);
  const [item, setItem] = useState("");
  const [sides, setSides] = useState("Single-sided");
  const [qty, setQty] = useState(100);
  const [lamination, setLamination] = useState("");
  const [foil, setFoil] = useState("");
  const [ask, setAsk] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setItem(items[0] || ""); setSent(false); setAsk(false); }, [items]);

  const quantity = Math.max(0, Number(qty) || 0);
  const t = quoteTotals(rows, { service, item, sides, qty: quantity, lamination, foil });
  const ready = item && quantity > 0 && t.unit != null;
  const film = byCategory(rows, "Lamination");
  const foils = byCategory(rows, "Foil");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.phone) { setError("Please add your name, email and phone."); return; }
    setBusy(true);
    try {
      await base44.functions.invoke("submitQuoteRequest", {
        ...form, service, material: item, sides: service === "Paper printing" ? sides : "Per piece", quantity, lamination, foil,
      });
      setSent(true);
    } catch {
      setError("We couldn't send the quote. Please try again or WhatsApp us.");
    } finally {
      setBusy(false);
    }
  };

  const field = "w-full h-11 rounded-lg border border-foreground/30 bg-card px-3 text-sm outline-none focus:border-primary";
  const specRows = [
    ["Material", item || "—"],
    ["Printing", service === "Paper printing" ? sides : "—"],
    ["Quantity", quantity ? quantity.toLocaleString("en-KE") : "—"],
    ["Film", lamination || "None"],
    ["Foil", foil || "None"],
    ["Price per " + type.unit, ready ? kes(t.unit + t.addons) : "—"],
  ];

  if (isLoading) return <div className="mx-auto max-w-[1240px] px-5 lg:px-10 py-20 text-center text-muted-foreground">Loading prices…</div>;

  return (
    <section className="mx-auto max-w-[1240px] px-5 lg:px-10 mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] items-start">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <h2 className="text-[28px] font-semibold text-foreground">{type.label}</h2>
          <div className="flex items-start gap-3 rounded-2xl bg-secondary/70 px-5 py-4 max-w-sm">
            <div className="text-sm">
              <div className="font-medium">Printed in Nairobi</div>
              <div className="text-muted-foreground text-[13px] mt-0.5">Made at our Kirinyaga Road shop. Collect in town or have it delivered.</div>
            </div>
            <Layers className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          </div>
        </div>

        <Group title={service === "Paper printing" ? "Paper" : service === "Stickers" ? "Sticker Finish" : "Banner Material"}
          more={["See the full price list", "/print-prices"]}>
          <div className="flex flex-wrap gap-3">
            {items.map((it) => {
              const p = priceOf(service === "Paper printing" ? rateFor(rows, service, it, sides) : rateFor(rows, service, it));
              return (
                <Tile key={it} active={item === it} onClick={() => setItem(it)} title={it}
                  sub={p == null ? "Price on request" : `${kes(p)} / ${type.unit}`}>
                  {service === "Paper printing" ? <PaperThumb item={it} /> : service === "Stickers" ? <StickerThumb item={it} /> : <BannerThumb item={it} />}
                </Tile>
              );
            })}
          </div>
        </Group>

        {service === "Paper printing" && (
          <Group title="Printing">
            <div className="flex flex-wrap gap-3">
              {["Single-sided", "Double-sided"].map((sd) => (
                <Tile key={sd} active={sides === sd} onClick={() => setSides(sd)} title={sd}
                  sub={sd === "Single-sided" ? "Front only" : "Front and back"}>
                  <Frame>
                    <div className="absolute inset-0 flex items-center justify-center gap-2">
                      {(sd === "Single-sided" ? [0] : [0, 1]).map((k) => (
                        <div key={k} className="w-9 h-12 bg-white rounded-[2px] shadow border border-[#e3dccd] p-1.5 space-y-1">
                          {[1, 2, 3, 4].map((l) => <div key={l} className="h-[2px] bg-[#c9bfa9]" />)}
                        </div>
                      ))}
                    </div>
                  </Frame>
                </Tile>
              ))}
            </div>
          </Group>
        )}

        <Group title="Quantity">
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" min={1} max={100000} value={qty} onChange={(e) => setQty(e.target.value)}
              className="w-32 h-11 rounded-lg border border-foreground/40 bg-card px-3 text-sm outline-none focus:border-primary" />
            {[50, 100, 250, 500, 1000].map((n) => (
              <button key={n} onClick={() => setQty(n)}
                className={`h-11 px-4 rounded-lg text-sm transition ${Number(qty) === n ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border hover:ring-primary/40"}`}>{n}</button>
            ))}
            <span className="text-xs text-muted-foreground ml-1">{type.unit}s</span>
          </div>
        </Group>

        <Group title="Film Finish">
          <div className="flex flex-wrap gap-3">
            <Tile active={!lamination} onClick={() => setLamination("")} title="None"><Swatch bg={NONE} /></Tile>
            {film.map((r) => (
              <Tile key={r.id} active={lamination === r.item} onClick={() => setLamination(r.item)} title={r.item} sub={`+${kes(r.price_kes)} / unit`}>
                <Swatch bg={FILM[r.item] || "#eee"} />
              </Tile>
            ))}
          </div>
        </Group>

        <Group title="Foil">
          <div className="flex flex-wrap gap-3">
            <Tile active={!foil} onClick={() => setFoil("")} title="None"><Swatch bg={NONE} /></Tile>
            {foils.map((r) => (
              <Tile key={r.id} active={foil === r.item} onClick={() => setFoil(r.item)} title={r.item} sub={`+${kes(r.price_kes)} / unit`}>
                <Swatch bg={FOIL(r.item)} />
              </Tile>
            ))}
          </div>
        </Group>

        <div className="mt-4">
          <Accordion title="Bulk Orders & Custom Jobs">
            <p className="text-sm text-muted-foreground max-w-xl">Printing a large run, a custom size, or something not listed here? Message us with the details and we'll send a tailored quote.</p>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#25D366] text-white text-sm font-medium">
              <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
            </a>
          </Accordion>
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 rounded-3xl bg-secondary/60 p-4">
        <div className="relative h-64 rounded-2xl overflow-hidden" style={{ background: "linear-gradient(160deg,#e9edf6,#d6deec)" }}>
          {type.Art ? <type.Art /> : <img src={type.photo} alt={type.label} className="absolute inset-0 w-full h-full object-cover" />}
          {foil && <div className="absolute bottom-3 left-3 h-7 px-3 rounded-full text-[11px] font-medium grid place-items-center text-primary shadow" style={{ background: FOIL(foil) }}>{foil} foil</div>}
          {lamination && <div className="absolute bottom-3 right-3 h-7 px-3 rounded-full bg-white/90 text-[11px] font-medium grid place-items-center text-primary shadow">{lamination} film</div>}
        </div>
        <dl className="mt-5 px-1 grid grid-cols-2 gap-x-4 gap-y-2.5">
          {specRows.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{k}</dt>
              <dd className="text-sm truncate">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 px-1 flex items-end justify-between">
          <div>
            <span className="text-3xl font-semibold">{ready ? t.total.toLocaleString("en-KE") : t.unit == null && item ? "On request" : "0"}</span>
            {ready && <span className="text-sm text-muted-foreground"> KES</span>}
          </div>
          <div className="text-sm font-medium">estimate total</div>
        </div>

        {sent ? (
          <div className="mt-5 rounded-2xl bg-card p-4 flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-sm"><strong>Quote sent.</strong> Check your inbox for the full breakdown. Our team will confirm the final price shortly.</div>
          </div>
        ) : ask ? (
          <form onSubmit={submit} className="mt-5 space-y-2.5">
            <input className={field} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className={field} type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className={field} type="tel" placeholder="Phone (e.g. 0712 345 678)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button disabled={busy || !ready} className="w-full h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">{busy ? "Sending…" : "Send my quote"}</button>
          </form>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button disabled={!ready} onClick={() => setAsk(true)}
              className="px-7 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50">
              <Mail className="w-4 h-4" /> Email Me This Quote
            </button>
            <a href={WHATSAPP} target="_blank" rel="noreferrer"
              className="px-5 h-12 rounded-full bg-card border border-border text-sm font-medium inline-flex items-center gap-2 hover:border-primary/40">
              <MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp
            </a>
          </div>
        )}
        <p className="mt-4 px-1 text-[11px] text-muted-foreground">Prices in KES. Our team confirms the final quote. <Link to="/print-prices" className="underline">Full price list</Link></p>
      </aside>
    </section>
  );
}
