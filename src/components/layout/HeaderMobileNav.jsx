import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { NAV, READ_LINK } from "@/lib/nav";

export default function HeaderMobileNav({ onClose }) {
  const [active, setActive] = useState(null);
  return (
    <div className="xl:hidden border-t border-border/60 bg-background/90 backdrop-blur-2xl px-5 py-4 max-h-[75vh] overflow-y-auto">
      {NAV.map((m) => (
        <div key={m.label} className="border-b border-border/60">
          <button
            onClick={() => setActive(active === m.label ? null : m.label)}
            className="w-full flex items-center justify-between py-3 font-body text-[15px] font-medium text-primary"
          >
            {m.label}
            <ChevronDown className={`w-4 h-4 transition-transform ${active === m.label ? "rotate-180" : ""}`} />
          </button>
          {active === m.label && (
            <div className="pb-3 space-y-4">
              {m.groups.map((g) => (
                <div key={g.title}>
                  <div className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground mb-1">{g.title}</div>
                  {g.items.map((it) => (
                    <a key={it.label + it.to} href={it.to} onClick={onClose} className="block py-1.5 text-sm text-foreground/80">{it.label}</a>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      <a href={READ_LINK.to} onClick={onClose} className="block py-3 font-body text-[15px] font-medium text-primary">{READ_LINK.label}{READ_LINK.soon && " · coming soon"}</a>
      <a href="/#contact" onClick={onClose} className="block py-3 font-body text-[15px] font-medium text-primary">Contact</a>
    </div>
  );
}
