import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";

function Item({ it, onPick }) {
  const cls = "block rounded-lg px-2 py-1.5 -mx-2 font-heading text-[18px] font-semibold text-primary hover:bg-[#efe7d6] transition-colors";
  return (
    <Link to={it.to} className={cls} onClick={onPick}>
      {it.label}
      {it.desc && <span className="block text-[11px] text-muted-foreground">{it.desc}</span>}
    </Link>
  );
}

export default function NavDropdown({ label, groups, wide }) {
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { timer.current = setTimeout(() => setOpen(false), 140); };

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex items-center gap-1 font-heading text-[19px] font-semibold leading-none transition-colors ${open ? "text-accent" : "text-white hover:text-accent"}`}
      >
        {label}
        <ChevronDown className={`w-3.5 h-3.5 mt-0.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`absolute left-1/2 -translate-x-1/2 top-full pt-4 transition-all duration-200 ${open ? "visible opacity-100 translate-y-0" : "invisible opacity-0 -translate-y-1"} ${wide ? "w-[560px]" : "w-[300px]"}`}>
        <div
          className="rounded-2xl border border-[#ece6da] border-t-[3px] border-t-accent bg-[#FAF7F2] p-5 shadow-[0_28px_70px_-24px_rgba(0,20,50,0.45)] grid gap-5"
          style={{ gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))` }}
        >
          {groups.map((g) => (
            <div key={g.title}>
              <div className="font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A8833E] mb-2">{g.title}</div>
              <ul className="space-y-0.5">
                {g.items.map((it) => (
                  <li key={it.label + it.to}><Item it={it} onPick={() => setOpen(false)} /></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
