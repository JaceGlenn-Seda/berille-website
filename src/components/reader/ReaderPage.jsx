import { forwardRef } from "react";

export const THEMES = {
  paper: { bg: "#FBF7EF", fg: "#201E1A", label: "Paper" },
  sepia: { bg: "#F1E4C8", fg: "#463622", label: "Sepia" },
  night: { bg: "#1B1B1F", fg: "#DCD7CA", label: "Night" },
};

function Watermark({ text }) {
  const rows = Array.from({ length: 12 });
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ opacity: 0.06 }}>
      <div style={{ position: "absolute", inset: "-60%", transform: "rotate(-30deg)", display: "flex", flexDirection: "column", justifyContent: "space-around" }}>
        {rows.map((_, i) => (
          <div key={i} className="whitespace-nowrap font-mono text-[11px] tracking-wider" style={{ marginLeft: i % 2 ? 90 : 0 }}>
            {Array.from({ length: 6 }).map(() => `${text}      `).join("")}
          </div>
        ))}
      </div>
    </div>
  );
}

const ReaderPage = forwardRef(function ReaderPage({ index, theme, size, watermark, children, number, side, density = "soft" }, ref) {
  const t = THEMES[theme];
  return (
    <div ref={ref} className="no-select h-full" data-density={density}>
      {/* Page colour lives on this inner layer: the flip library rewrites the outer element's
          inline style mid-turn, which used to drop the background and let text show through. */}
      <div
        className="relative w-full h-full overflow-hidden"
        style={{ background: t.bg, color: t.fg, fontSize: size, fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 500, textAlign: "justify" }}
      >
        <div
          className="absolute inset-y-0 w-10 pointer-events-none"
          style={{
            [side === "left" ? "right" : "left"]: 0,
            background: `linear-gradient(${side === "left" ? "to left" : "to right"}, rgba(0,0,0,0.12), transparent)`,
          }}
        />
        <div className="relative h-full flex flex-col justify-start leading-[1.62] px-[11%] pt-[10%] pb-[13%]">{children}</div>
        {number && <div className="absolute bottom-[5%] inset-x-0 text-center opacity-55" style={{ fontSize: "0.66em" }}>{number}</div>}
        {watermark && <Watermark text={watermark} />}
      </div>
    </div>
  );
});

export default ReaderPage;
