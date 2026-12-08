import { memo, forwardRef, Children, useCallback, useImperativeHandle, useRef, useState } from "react";
import ReaderPage from "./ReaderPage";
import { READ_PASS, kes } from "@/lib/brand";

// One page on screen at a time; the next page glides in. Nothing behind it can show through.
// Exposes the same pageFlip() API the reader already uses (flipNext, flipPrev, flip(n)).
const SlideBook = forwardRef(function SlideBook({ width, height, startPage = 0, onFlip, children, className }, ref) {
  const pages = Children.toArray(children);
  const [view, setView] = useState({ idx: startPage, dir: 1 });
  const idxRef = useRef(startPage);
  const touch = useRef(null);

  const go = useCallback((n) => {
    const next = Math.max(0, Math.min(pages.length - 1, n));
    if (next === idxRef.current) return;
    const dir = next > idxRef.current ? 1 : -1;
    idxRef.current = next;
    setView({ idx: next, dir });
    onFlip?.({ data: next });
  }, [pages.length, onFlip]);

  useImperativeHandle(ref, () => ({
    pageFlip: () => ({ flipNext: () => go(idxRef.current + 1), flipPrev: () => go(idxRef.current - 1), flip: go }),
  }), [go]);

  return (
    <div
      className={`relative overflow-hidden rounded-sm ${className || ""}`}
      style={{ width, height }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (dx < -45) go(idxRef.current + 1);
        if (dx > 45) go(idxRef.current - 1);
      }}
    >
      <style>{"@keyframes bp-in-r{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}@keyframes bp-in-l{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}"}</style>
      <div
        key={view.idx}
        className="absolute inset-0"
        style={{ animation: `${view.dir > 0 ? "bp-in-r" : "bp-in-l"} 420ms cubic-bezier(.22,.61,.36,1) both` }}
      >
        {pages[view.idx]}
      </div>
    </div>
  );
});

// Memoised so page-indicator updates never re-render the book.
function BookView({ flipRef, d, pages, theme, size, wm, locked, book, start, total, onFlip, onPass }) {
  const common = { theme, size, watermark: wm };
  return (
    <SlideBook
      ref={flipRef}
      width={d.w}
      height={d.h}
      startPage={Math.min(start, total - 1)}
      onFlip={onFlip}
      className="shadow-2xl"
    >
      <ReaderPage {...common} watermark="" side="right">
        <div className="text-center">
          <div className="w-10 h-px bg-[#C5A059] mx-auto mb-7" />
          <h1 className="font-semibold leading-tight" style={{ fontSize: "2em" }}>{book.title}</h1>
          <div className="mt-5 uppercase tracking-[0.22em] text-[0.62em] opacity-70">{book.author}</div>
          <div className="w-10 h-px bg-[#C5A059] mx-auto mt-7" />
          <div className="mt-10 text-[0.7em] opacity-60">Berille Publishers</div>
        </div>
      </ReaderPage>

      {pages.map((p, i) => (
        <ReaderPage key={i} {...common} number={i + 2} side={i % 2 === 0 ? "left" : "right"}>
          {p.head && (
            <h2 className="font-semibold text-center mb-4" style={{ fontSize: "1.25em", color: "#9C7A43" }}>{p.head}</h2>
          )}
          {p.paras.map((t, j) => (
            <p key={j} className="mb-3" style={{ textIndent: j === 0 ? 0 : "1.15em" }}>{t}</p>
          ))}
        </ReaderPage>
      ))}

      <ReaderPage {...common} side="left">
        {locked ? (
          <div className="text-center">
            <h2 className="font-semibold leading-snug" style={{ fontSize: "1.4em" }}>Continue reading with a Berille reading pass</h2>
            <p className="mt-3 opacity-80" style={{ fontSize: "0.8em" }}>You have reached the end of the free sample of {book.title}.</p>
            <div className="mt-6 flex flex-col gap-2">
              <button onClick={() => onPass("30_day")} className="py-2.5 rounded-full bg-[#003366] text-white font-body" style={{ fontSize: "0.72em" }}>30 days · {kes(READ_PASS.thirty)}</button>
              <button onClick={() => onPass("lifetime")} className="py-2.5 rounded-full bg-[#C5A059] text-black font-body" style={{ fontSize: "0.72em" }}>Lifetime · {kes(READ_PASS.lifetime)}</button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-10 h-px bg-[#C5A059] mx-auto mb-5" />
            <div className="font-semibold" style={{ fontSize: "1.3em" }}>End of the demo excerpt</div>
            <div className="mt-3 opacity-70" style={{ fontSize: "0.8em" }}>The full book is available in the bookstore.</div>
          </div>
        )}
      </ReaderPage>

      <ReaderPage {...common} watermark="" side="right">
        <div className="text-center opacity-60" style={{ fontSize: "0.85em" }}>Berille Publishers<br />Discipleship Through Literature</div>
      </ReaderPage>
    </SlideBook>
  );
}

export default memo(BookView);
