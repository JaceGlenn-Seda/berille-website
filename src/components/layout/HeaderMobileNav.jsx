import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { NAV, READ_LINK } from "@/lib/nav";

const top = "block py-3 font-body text-[15px] font-medium text-primary border-b border-border/60";

export default function HeaderMobileNav({ onClose }) {
  const [active, setActive] = useState(null);
  return (
    <div className="xl:hidden bg-background text-foreground px-5 py-4 max-h-[75vh] overflow-y-auto shadow-xl">
      {NAV.map((m) =>
        m.to ? (
          <Link key={m.label} to={m.to} onClick={onClose} className={top}>{m.label}</Link>
        ) : (
          <div key={m.label} className="border-b border-border/60">
            <button onClick={() => setActive(active === m.label ? null : m.label)}
              className="w-full flex items-center justify-between py-3 font-body text-[15px] font-medium text-primary">
              {m.label}
              <ChevronDown className={`w-4 h-4 transition-transform ${active === m.label ? "rotate-180" : ""}`} />
            </button>
            {active === m.label && (
              <div className="pb-3 space-y-4">
                {m.groups.map((g) => (
                  <div key={g.title}>
                    <div className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground mb-1">{g.title}</div>
                    {g.items.map((it) => (
                      <Link key={it.label + it.to} to={it.to} onClick={onClose} className="block py-1.5 text-sm text-foreground/80">{it.label}</Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      )}
      <Link to={READ_LINK.to} onClick={onClose} className={top}>{READ_LINK.label}</Link>
      <Link to="/account" onClick={onClose} className="block py-3 font-body text-[15px] font-medium text-primary">My account</Link>
    </div>
  );
}
