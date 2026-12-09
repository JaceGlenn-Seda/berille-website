// Product renders for the book calculator, drawn in code in Berille's colours
// (in the spirit of Lulu's option thumbnails, no stock photos needed).
const NAVY = "#003366";
const GOLD = "#C5A059";

const Frame = ({ children, bg = "linear-gradient(160deg,#eef1f7,#dde3ee)" }) => (
  <div className="absolute inset-0 overflow-hidden" style={{ background: bg }}>{children}</div>
);

// A closed book seen at an angle: cover + page block edge.
function Closed({ thick = 10, hard = false, cover = NAVY, sheen = null, left = "26%", width = "46%" }) {
  return (
    <div className="absolute" style={{ left, width, top: "16%", bottom: "14%" }}>
      {/* page block */}
      <div className="absolute rounded-[2px]" style={{ right: -thick * 0.55, top: hard ? 4 : 2, bottom: hard ? 4 : 2, width: thick, background: "repeating-linear-gradient(180deg,#fbf8f1 0 2px,#e8e1d3 2px 3px)", transform: "skewY(-12deg)", transformOrigin: "left" }} />
      {/* cover */}
      <div className="absolute inset-0 shadow-[6px_8px_14px_rgba(0,25,60,.25)]" style={{ background: cover, borderRadius: hard ? 3 : 2 }}>
        <div className="absolute left-0 top-0 bottom-0" style={{ width: hard ? 7 : 4, background: "rgba(0,0,0,.18)" }} />
        <div className="absolute" style={{ left: "22%", right: "18%", top: "26%", height: 2, background: GOLD }} />
        <div className="absolute" style={{ left: "22%", right: "30%", top: "34%", height: 2, background: "rgba(255,255,255,.55)" }} />
        {sheen && <div className="absolute inset-0" style={{ background: sheen, borderRadius: hard ? 3 : 2 }} />}
      </div>
    </div>
  );
}

export function BindingArt({ type }) {
  if (type === "hardcover") return <Frame><Closed thick={14} hard /></Frame>;
  if (type === "coil")
    return (
      <Frame>
        <Closed thick={6} cover="#1c4f7f" />
        <div className="absolute flex flex-col justify-between" style={{ left: "23%", top: "19%", bottom: "17%" }}>
          {Array.from({ length: 9 }).map((_, i) => <div key={i} className="w-3 h-[5px] rounded-full border-2 border-[#8a8f99] bg-transparent" />)}
        </div>
      </Frame>
    );
  if (type === "saddle")
    return (
      <Frame>
        <Closed thick={3} cover="#2c5d8f" />
        <div className="absolute w-[3px] h-[10%] bg-[#9aa0a8] rounded" style={{ left: "27.5%", top: "32%" }} />
        <div className="absolute w-[3px] h-[10%] bg-[#9aa0a8] rounded" style={{ left: "27.5%", top: "58%" }} />
      </Frame>
    );
  return <Frame><Closed thick={9} /></Frame>;
}

// An open page showing what the inside print looks like.
export function InkArt({ type }) {
  const lines = (c) => [80, 92, 70, 88, 60].map((w, i) => <div key={i} style={{ width: `${w}%`, height: 3, background: c, borderRadius: 2 }} />);
  const page = (content) => (
    <div className="absolute bg-white shadow-[4px_6px_12px_rgba(0,25,60,.18)] rounded-[2px] p-[8%] flex flex-col gap-[7%] overflow-hidden" style={{ left: "18%", right: "18%", top: "12%", bottom: "10%" }}>{content}</div>
  );
  if (type === "prem_bw")
    return <Frame>{page(<div className="absolute inset-0" style={{ background: "repeating-linear-gradient(115deg,#111 0 7px,#fff 7px 14px)" }} />)}</Frame>;
  if (type === "std_col")
    return <Frame>{page(<>{lines("#c9cbd1")}<div className="flex gap-[6%] mt-1">{[NAVY, GOLD, "#7a2e2e"].map((c) => <div key={c} style={{ width: "26%", aspectRatio: "1", background: c, borderRadius: 2 }} />)}</div></>)}</Frame>;
  if (type === "prem_col")
    return <Frame>{page(<div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#f6c36b,#e06b4f 35%,#3f7fbf 65%,#2f6a4f)" }} />)}</Frame>;
  return <Frame>{page(lines("#9aa0a8"))}</Frame>;
}

// Fanned page edges in the paper's colour and finish.
export function PaperArt({ type }) {
  const color = type === "cream80" ? "#f3e9d2" : "#ffffff";
  const gloss = type === "coated115";
  return (
    <Frame>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="absolute rounded-[2px] border border-[#e3dccd] shadow-sm"
          style={{ left: `${20 + i * 3}%`, right: `${22 - i * 3}%`, top: `${18 + i * 4}%`, bottom: `${18 - i * 2}%`, background: gloss ? `linear-gradient(135deg,${color},#eef2f8 45%,${color} 60%)` : color, transform: `rotate(${-6 + i * 3}deg)` }} />
      ))}
    </Frame>
  );
}

export function FinishArt({ type }) {
  const sheen =
    type === "gloss" ? "linear-gradient(125deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.55) 45%,rgba(255,255,255,0) 60%)"
    : type === "soft" ? "radial-gradient(circle at 30% 30%,rgba(255,255,255,.12),rgba(0,0,0,.08))"
    : "linear-gradient(0deg,rgba(255,255,255,.06),rgba(255,255,255,.06))";
  return <Frame><Closed thick={8} cover={type === "soft" ? "#0f3d6b" : NAVY} sheen={sheen} /></Frame>;
}

// The large preview in the summary: book shape follows the chosen size.
const RATIO = { pocket: 4.25 / 6.87, a5: 5.83 / 8.27, trade: 6 / 9, square: 1, a4: 8.27 / 11.69 };
export function PreviewBook({ spec }) {
  const r = RATIO[spec.size] || 0.7;
  const hard = spec.binding === "hardcover";
  const thick = Math.max(3, Math.min(26, (spec.pages || 100) / 22));
  const h = 66; // % of panel height
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative" style={{ height: `${h}%`, aspectRatio: String(r) }}>
        <div className="absolute rounded-[2px]" style={{ right: -thick * 0.6, top: 3, bottom: 3, width: thick, background: "repeating-linear-gradient(180deg,#fbf8f1 0 2px,#e4ddcf 2px 3px)", transform: "skewY(-14deg)", transformOrigin: "left" }} />
        <div className="absolute inset-0 shadow-[10px_14px_26px_rgba(0,25,60,.3)]" style={{ background: spec.finish === "soft" ? "#0f3d6b" : NAVY, borderRadius: hard ? 4 : 2 }}>
          <div className="absolute left-0 top-0 bottom-0" style={{ width: hard ? 9 : 5, background: "rgba(0,0,0,.2)" }} />
          {spec.binding === "coil" && (
            <div className="absolute -left-1.5 top-[4%] bottom-[4%] flex flex-col justify-between">
              {Array.from({ length: 14 }).map((_, i) => <div key={i} className="w-4 h-[6px] rounded-full border-2 border-[#9aa0a8]" />)}
            </div>
          )}
          <div className="absolute" style={{ left: "18%", right: "18%", top: "24%", height: 2, background: GOLD }} />
          <div className="absolute text-white/90 text-center font-heading" style={{ left: "10%", right: "10%", top: "30%", fontSize: "clamp(10px,1.4vw,18px)" }}>Your Book</div>
          <div className="absolute text-[#C5A059] text-center tracking-[0.2em] uppercase" style={{ left: "10%", right: "10%", bottom: "10%", fontSize: 8 }}>Berille</div>
          {spec.finish === "gloss" && <div className="absolute inset-0" style={{ background: "linear-gradient(125deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.35) 45%,rgba(255,255,255,0) 60%)" }} />}
        </div>
      </div>
    </div>
  );
}
