import { useState } from "react";
import { ChevronUp } from "lucide-react";
import { kes } from "@/lib/brand";

export default function PriceBar({ label, c, qty, earn, onTemplate, onCreate }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-primary text-primary-foreground shadow-[0_-10px_30px_rgba(0,20,50,0.25)]">
      {open && (
        <div className="mx-auto max-w-[1100px] px-5 pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm border-b border-white/15 pb-5">
          <div><div className="text-white/60 text-xs">Total for {qty}</div><div className="font-heading text-2xl">{kes(c.total)}</div></div>
          <div><div className="text-white/60 text-xs">Bulk discount</div><div className="font-heading text-2xl">{c.pct}%</div></div>
          <div><div className="text-white/60 text-xs">Spine width</div><div className="font-heading text-2xl">{c.spine ? `${c.spine.toFixed(1)} mm` : "n/a"}</div></div>
          <div><div className="text-white/60 text-xs">You earn per sale</div><div className="font-heading text-2xl text-accent">{kes(earn)}</div></div>
        </div>
      )}
      <div className="mx-auto max-w-[1100px] px-5 py-3 flex flex-wrap items-center gap-3 justify-between">
        <button onClick={() => setOpen(!open)} className="flex items-center gap-3 text-left">
          <div><div className="font-heading text-3xl leading-none">{kes(c.perCopy)}</div><div className="text-xs text-white/70">per {label}</div></div>
          <ChevronUp className={`w-5 h-5 transition ${open ? "rotate-180" : ""}`} />
        </button>
        <div className="flex gap-2">
          <button onClick={onTemplate} className="hidden sm:block px-5 py-2.5 rounded-full border border-white/40 text-sm">Download Cover Template</button>
          <button onClick={onCreate} className="px-6 py-2.5 rounded-full bg-accent text-accent-foreground text-sm font-medium">Create Your Print Book</button>
        </div>
      </div>
    </div>
  );
}
