import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown } from "lucide-react";

// Shared building blocks for the Lulu-style calculator (books and print jobs).
export function Tile({ active, onClick, title, sub, children }) {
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

export function Group({ title, more, children }) {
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

export function Accordion({ title, children }) {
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

