import { Link } from "react-router-dom";
import { ArrowLeft, List, ShieldCheck, ALargeSmall } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { THEMES } from "./ReaderPage";

export function TopBar({ title, chapters, goTo, size, setSize, theme, setTheme }) {
  return (
    <div className="h-14 px-3 sm:px-6 flex items-center justify-between gap-3 border-b border-black/10 bg-[#F3EEE4]">
      <Link to="/bookstore" className="flex items-center gap-2 text-sm text-[#003366]"><ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Back to store</span></Link>
      <div className="font-heading text-xl font-semibold text-[#003366] truncate">{title}</div>
      <div className="flex items-center gap-1">
        <span className="hidden md:flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#6E675C] mr-2"><ShieldCheck className="w-3.5 h-3.5" />Protected</span>
        <Popover>
          <PopoverTrigger className="p-2 rounded-full hover:bg-black/5" aria-label="Contents"><List className="w-5 h-5" /></PopoverTrigger>
          <PopoverContent align="end" className="w-64 space-y-1">
            {chapters.map((c) => <button key={c.title} onClick={() => goTo(c.page)} className="block w-full text-left text-sm py-1.5 hover:text-primary">{c.title}</button>)}
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger className="p-2 rounded-full hover:bg-black/5" aria-label="Settings"><ALargeSmall className="w-5 h-5" /></PopoverTrigger>
          <PopoverContent align="end" className="w-64 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-2"><span>Text size</span><span className="font-mono text-muted-foreground">{size}px</span></div>
              <Slider min={14} max={26} step={1} value={[size]} onValueChange={(v) => setSize(v[0])} />
            </div>
            <div><div className="text-xs mb-2">Page colour</div>
              <div className="flex gap-2">{Object.entries(THEMES).map(([k, t]) => <button key={k} onClick={() => setTheme(k)} className={`flex-1 py-2 rounded-lg text-xs border ${theme === k ? "ring-2 ring-primary" : ""}`} style={{ background: t.bg, color: t.fg }}>{t.label}</button>)}</div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

export function BottomBar({ page, total, flip, prev, next, indicator }) {
  return (
    <div className="px-4 pb-3 pt-2 max-w-xl mx-auto w-full">
      <div className="flex items-center justify-between text-xs text-[#6E675C]">
        <button onClick={prev} className="px-3 py-1.5 rounded-full border border-black/15 hover:bg-black/5">Previous</button>
        <span className="font-mono">{indicator}</span>
        <button onClick={next} className="px-3 py-1.5 rounded-full border border-black/15 hover:bg-black/5">Next</button>
      </div>
      <Slider className="mt-3" min={0} max={Math.max(1, total - 1)} step={1} value={[page]} onValueChange={(v) => flip(v[0])} />
    </div>
  );
}
