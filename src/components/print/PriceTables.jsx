import { useState } from "react";
import { ArrowRight, FileText, Sticker, Flag, Sparkles } from "lucide-react";
import { byCategory, itemsOf, rateFor } from "@/lib/printRates";
import { kes } from "@/lib/brand";

// Sends a choice to the estimate builder further down the page and scrolls to it.
const quote = (detail) => {
  window.dispatchEvent(new CustomEvent("berille:quote", { detail }));
  document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
};

const priceOf = (r) => (r && typeof r.price_kes === "number" ? r.price_kes : null);
const gsmOf = (item) => Number((item.match(/(\d+)\s*gsm/i) || [])[1]) || null;
const familyOf = (item) =>
  /^bond/i.test(item) ? "Bond" : /^art paper/i.test(item) ? "Art paper" : /^art board/i.test(item) ? "Art board" : "Specialty";

const TABS = [
  { key: "paper", label: "Paper", icon: FileText },
  { key: "stickers", label: "Stickers", icon: Sticker },
  { key: "banners", label: "Banners", icon: Flag },
  { key: "finishes", label: "Finishes", icon: Sparkles },
];

// Visual swatches so each option is recognisable at a glance.
export const STICKER_SWATCH = {
  Frost: "bg-[linear-gradient(135deg,#f6f7f8,#dfe3e6)] backdrop-blur",
  Gloss: "bg-[linear-gradient(135deg,#ffffff_0%,#e9eef5_40%,#ffffff_55%,#d6dde8_100%)]",
  Matte: "bg-[#e8e4dc]",
  Clear: "bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:12px_12px]",
  "Reflective gloss": "bg-[linear-gradient(120deg,#c9ccd1,#ffffff_45%,#9aa0a8_70%,#e6e8eb)]",
  "Reflective honeycomb": "bg-[radial-gradient(circle_at_50%_50%,#ffffff_0_30%,transparent_31%),linear-gradient(120deg,#b8bcc4,#f2f3f5)] bg-[length:10px_10px,100%_100%]",
};
export const FOIL_SWATCH = (name) => {
  const n = name.toLowerCase();
  if (n.includes("laser") || n.includes("wavy") || n.includes("quicksand"))
    return "bg-[linear-gradient(120deg,#ffd6e8,#c9f0ff,#fff5b8,#d9c9ff,#c9ffd8)]";
  if (n.includes("rose")) return "bg-[linear-gradient(120deg,#e8b4a6,#fbe1d8,#c98e7e)]";
  if (n.includes("copper")) return "bg-[linear-gradient(120deg,#b46a3c,#e9a679,#8c4f2b)]";
  if (n.includes("sapphire")) return "bg-[linear-gradient(120deg,#1d3f8f,#5a7fd8,#152d66)]";
  if (n.includes("skyblue") || n.includes("sky")) return "bg-[linear-gradient(120deg,#6cb7e6,#c7e8fb,#4a98c9)]";
  if (n.includes("platinum")) return "bg-[linear-gradient(120deg,#d9dbe0,#ffffff,#b9bcc4)]";
  if (n.includes("silver")) return "bg-[linear-gradient(120deg,#a9adb5,#f1f2f4,#8d929b)]";
  return "bg-[linear-gradient(120deg,#b8892f,#f3d98b,#9c7224)]"; // gold
};
export const FILM_SWATCH = {
  Matte: "bg-[#ebe7df]",
  Gloss: "bg-[linear-gradient(135deg,#ffffff,#e7ecf3_45%,#ffffff_60%,#dfe5ee)]",
  Frost: "bg-[linear-gradient(135deg,#f3f4f5,#dde1e4)]",
  "Soft touch": "bg-[#e4ddd2]",
  "Holographic/3D": "bg-[linear-gradient(120deg,#ffd6e8,#c9f0ff,#fff5b8,#d9c9ff)]",
};

function Price({ value, unit }) {
  if (value == null) return <span className="text-sm text-muted-foreground">Price on request</span>;
  return (
    <span className="flex items-baseline gap-1">
      <span className="text-[11px] text-muted-foreground">KES</span>
      <span className="font-heading text-3xl font-semibold text-primary leading-none">{value.toLocaleString("en-KE")}</span>
      {unit && <span className="text-[11px] text-muted-foreground">/{unit}</span>}
    </span>
  );
}

function QuoteLink({ onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary/80 hover:text-primary disabled:opacity-40 group"
    >
      Get a quote <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function PaperCard({ rows, item, sides }) {
  const r = rateFor(rows, "Paper printing", item, sides);
  const gsm = gsmOf(item);
  const sheets = gsm ? Math.max(2, Math.min(9, Math.round(gsm / 40))) : 4;
  const label = gsm ? item.replace(/\s*\d+\s*gsm/i, "") : item;
  return (
    <div className="group relative rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-xl hover:border-primary/30">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
          <div className="mt-1 font-heading text-4xl font-semibold text-primary leading-none">
            {gsm ? <>{gsm}<span className="text-base align-top ml-0.5 text-muted-foreground">gsm</span></> : <span className="text-3xl">{item}</span>}
          </div>
        </div>
        {/* Paper stack: thicker stocks show more sheets. */}
        <div className="relative w-12 h-14 mt-1" aria-hidden>
          {Array.from({ length: sheets }).map((_, i) => (
            <div
              key={i}
              className="absolute inset-x-0 h-10 rounded-[3px] border border-[#e4ddcf] bg-[#fffdf8] shadow-sm"
              style={{ top: i * 1.6, transform: `rotate(${(i % 2 ? 1 : -1) * (sheets - i) * 0.6}deg)` }}
            />
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-end justify-between">
        <Price value={priceOf(r)} unit="sheet" />
      </div>
      <QuoteLink disabled={priceOf(r) == null} onClick={() => quote({ service: "Paper printing", item, sides })} />
    </div>
  );
}

function SwatchCard({ title, value, unit, swatch, subtitle, onQuote }) {
  return (
    <div className="group rounded-2xl border border-border bg-card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-xl hover:border-primary/30">
      <div className={`h-24 ${swatch} relative`}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
      </div>
      <div className="p-5">
        <div className="font-medium text-foreground">{title}</div>
        {subtitle && <div className="text-xs text-muted-foreground mt-0.5">{subtitle}</div>}
        <div className="mt-4"><Price value={value} unit={unit} /></div>
        <QuoteLink disabled={value == null} onClick={onQuote} />
      </div>
    </div>
  );
}

export default function PriceTables({ rows, compact = false }) {
  const [tab, setTab] = useState("paper");
  const [sides, setSides] = useState("Single-sided");

  const paper = itemsOf(rows, "Paper printing");
  const families = ["Bond", "Art paper", "Art board", "Specialty"]
    .map((f) => [f, paper.filter((i) => familyOf(i) === f)])
    .filter(([, list]) => list.length);
  const stickers = itemsOf(rows, "Stickers");
  const banners = itemsOf(rows, "Banners");
  const film = byCategory(rows, "Lamination");
  const foil = byCategory(rows, "Foil");
  const cheapest = (cat) => Math.min(...byCategory(rows, cat).map(priceOf).filter((v) => v != null));

  return (
    <div>
      {/* Category switcher */}
      <div className={`${compact ? "" : "sticky top-16 z-20"} -mx-5 px-5 py-3 bg-background/90 backdrop-blur border-b border-border/60 lg:mx-0 lg:px-0 lg:rounded-full lg:border lg:p-1.5 lg:bg-card/90 lg:w-fit`}>
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 shrink-0 px-5 h-10 rounded-full text-sm transition ${
                tab === key ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-primary"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick "from" prices */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ["Paper printing", "Paper printing", "sheet"],
          ["Stickers", "Stickers", ""],
          ["Banners", "Banners", ""],
          ["Foil add-on", "Foil", "unit"],
        ].map(([label, cat]) => (
          <div key={label} className="rounded-2xl bg-primary text-primary-foreground px-5 py-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">{label}</div>
            <div className="mt-1 text-sm text-white/70">from <span className="font-heading text-2xl text-white">KES {Number.isFinite(cheapest(cat)) ? cheapest(cat).toLocaleString("en-KE") : "—"}</span></div>
          </div>
        ))}
      </div>

      <div className="mt-12">
        {tab === "paper" && (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-heading text-3xl text-primary font-semibold">Paper printing</h3>
                <p className="text-sm text-muted-foreground mt-1">Price per printed sheet. Heavier paper feels more premium.</p>
              </div>
              <div className="inline-flex rounded-full border border-border bg-card p-1">
                {["Single-sided", "Double-sided"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSides(s)}
                    className={`px-4 h-9 rounded-full text-sm transition ${sides === s ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-primary"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-8 space-y-10">
              {families.map(([family, list]) => (
                <div key={family}>
                  <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent mb-4">{family}</div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {list.map((item) => <PaperCard key={item} rows={rows} item={item} sides={sides} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "stickers" && (
          <div>
            <h3 className="font-heading text-3xl text-primary font-semibold">Stickers</h3>
            <p className="text-sm text-muted-foreground mt-1">Labels, packaging and branding stickers in six finishes.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stickers.map((item) => {
                const r = rateFor(rows, "Stickers", item);
                return (
                  <SwatchCard key={item} title={item} value={priceOf(r)} swatch={STICKER_SWATCH[item] || "bg-secondary"}
                    onQuote={() => quote({ service: "Stickers", item })} />
                );
              })}
            </div>
          </div>
        )}

        {tab === "banners" && (
          <div>
            <h3 className="font-heading text-3xl text-primary font-semibold">Banners</h3>
            <p className="text-sm text-muted-foreground mt-1">Event, church and shop-front banners. Backlit options glow when lit from behind.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {banners.map((item) => {
                const r = rateFor(rows, "Banners", item);
                const backlit = /backlit/i.test(item);
                const satin = /satin/i.test(item);
                const swatch = backlit
                  ? "bg-[radial-gradient(circle_at_50%_40%,#fff7d6,#f3d98b_40%,#003366_100%)]"
                  : satin
                  ? "bg-[linear-gradient(135deg,#f7f1e6,#e9dcc6_50%,#f7f1e6)]"
                  : "bg-[linear-gradient(135deg,#0b3c6e,#003366_60%,#002446)]";
                return (
                  <SwatchCard key={item} title={item} subtitle={backlit ? "Backlit material" : satin ? "Fabric finish" : "PVC flex"}
                    value={priceOf(r)} swatch={swatch} onQuote={() => quote({ service: "Banners", item })} />
                );
              })}
            </div>
          </div>
        )}

        {tab === "finishes" && (
          <div className="space-y-12">
            <div>
              <h3 className="font-heading text-3xl text-primary font-semibold">Foil</h3>
              <p className="text-sm text-muted-foreground mt-1">Metallic and holographic foil for covers, cards and invitations. Added per unit.</p>
              <div className="mt-8 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {foil.map((r) => (
                  <button key={r.id} onClick={() => quote({ foil: r.item })}
                    className="group text-left rounded-2xl border border-border bg-card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className={`h-16 ${FOIL_SWATCH(r.item)}`} />
                    <div className="p-4 flex items-center justify-between">
                      <span className="text-sm font-medium">{r.item}</span>
                      <span className="text-sm text-primary font-semibold whitespace-nowrap">+{kes(r.price_kes)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-heading text-3xl text-primary font-semibold">Film</h3>
              <p className="text-sm text-muted-foreground mt-1">Protective film that changes the look and feel. Added per unit.</p>
              <div className="mt-8 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                {film.map((r) => (
                  <button key={r.id} onClick={() => quote({ lamination: r.item })}
                    className="group text-left rounded-2xl border border-border bg-card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className={`h-16 ${FILM_SWATCH[r.item] || "bg-secondary"}`} />
                    <div className="p-4 flex items-center justify-between">
                      <span className="text-sm font-medium">{r.item}</span>
                      <span className="text-sm text-primary font-semibold whitespace-nowrap">+{kes(r.price_kes)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-12 text-sm text-muted-foreground">All prices in Kenyan shillings. Tap any option to start an estimate; our team confirms the final quote.</p>
    </div>
  );
}
