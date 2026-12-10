import { memo } from "react";
import HTMLFlipBook from "react-pageflip";
import ReaderPage from "./ReaderPage";
import { READ_PASS, kes } from "@/lib/brand";

// Memoised so page-indicator updates never re-render (and re-initialise) the flip book.
function BookView({ flipRef, d, pages, theme, size, wm, locked, book, start, total, onFlip, onPass }) {
  const common = { theme, size, watermark: wm };
  return (
    <HTMLFlipBook
      ref={flipRef}
      width={d.w}
      height={d.h}
      size="fixed"
      showCover
      usePortrait={d.mobile}
      mobileScrollSupport={false}
      flippingTime={700}
      maxShadowOpacity={0.25}
      drawShadow
      startPage={Math.min(start, total - 1)}
      onFlip={onFlip}
      className="shadow-2xl"
      style={{}}
    >
      <ReaderPage {...common} watermark="" side="right" density="hard">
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
              <button type="button" disabled aria-disabled="true" className="py-2.5 rounded-full bg-[#003366] text-white font-body opacity-60 cursor-not-allowed" style={{ fontSize: "0.72em" }}>30-day pass · Coming soon</button>
              <button type="button" disabled aria-disabled="true" className="py-2.5 rounded-full bg-[#C5A059] text-black font-body opacity-60 cursor-not-allowed" style={{ fontSize: "0.72em" }}>Lifetime pass · Coming soon</button>
            </div>
            <p className="mt-3 opacity-60" style={{ fontSize: "0.68em" }}>Reading passes are coming soon.</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-10 h-px bg-[#C5A059] mx-auto mb-5" />
            <div className="font-semibold" style={{ fontSize: "1.3em" }}>End of the demo excerpt</div>
            <div className="mt-3 opacity-70" style={{ fontSize: "0.8em" }}>The full book is available in the bookstore.</div>
          </div>
        )}
      </ReaderPage>

      <ReaderPage {...common} watermark="" side="right" density="hard">
        <div className="text-center opacity-60" style={{ fontSize: "0.85em" }}>Berille Publishers<br />Discipleship Through Literature</div>
      </ReaderPage>
    </HTMLFlipBook>
  );
}

export default memo(BookView);
