// Original Berille line illustrations (navy + gold). Drawn as SVG so they stay crisp and light.
const N = "#003366";      // navy ink
const NL = "#DCE5F1";     // light navy fill
const NM = "#9FB3CE";     // mid navy
const G = "#C5A059";      // gold
const GL = "#EFE3C6";     // light gold
const W = "#FFFFFF";
const s = { stroke: N, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" };

// The Berille crest, simplified: a book-shaped shield with a "B".
export function Crest({ x = 0, y = 0, w = 20, fill = W, ink = N }) {
  const h = w * 1.45;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={w} height={h} rx={w * 0.12} fill={fill} stroke={ink} strokeWidth={Math.max(1, w / 14)} />
      <rect x={w * 0.14} y={h * 0.1} width={w * 0.72} height={h * 0.8} rx={w * 0.06} fill="none" stroke={ink} strokeWidth={Math.max(0.8, w / 22)} />
      <text x={w / 2} y={h * 0.64} textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize={w * 0.62} fill={ink}>B</text>
    </g>
  );
}

const Sparkle = ({ x, y, r = 8, c = G }) => (
  <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`} fill={c} />
);

// A lying book (spine facing out) for stacks.
function Book({ x, y, w, h = 26, fill = NL, band = false, crest = false }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={fill} {...s} />
      <line x1={x + 10} y1={y + h / 2} x2={x + w * 0.45} y2={y + h / 2} {...s} strokeWidth={1.5} />
      {band && <rect x={x + w - 34} y={y} width={12} height={h} fill={G} stroke={N} strokeWidth={2} />}
      {crest && <Crest x={x + w * 0.62} y={y + 4} w={12} fill={W} />}
    </g>
  );
}

const Cloud = ({ x, y, k = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M0 40 Q0 18 22 18 Q28 0 50 4 Q70 -8 86 12 Q110 10 112 32 Q126 36 122 50 L4 50 Q-4 48 0 40Z" fill="none" stroke={NM} strokeWidth={1.5} />
);

// Hero: book stacks, a Berille Bookstore window and a manuscript window.
export function PublishHero({ className = "" }) {
  return (
    <svg viewBox="0 0 1200 430" className={className} role="img" aria-label="Illustration of books, the Berille Bookstore and a manuscript ready to publish">
      <Cloud x={70} y={40} k={1.4} /><Cloud x={420} y={18} k={1.1} /><Cloud x={930} y={30} k={1.5} />
      {[[150, 120], [640, 60], [1010, 140], [880, 230], [90, 260]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={i % 2 ? 7 : 10} />)}
      <line x1="40" y1="402" x2="1160" y2="402" {...s} strokeWidth={1.5} stroke={NM} />

      {/* left stack */}
      <Book x={110} y={376} w={250} fill={W} band />
      <Book x={126} y={350} w={220} fill={NL} />
      <Book x={100} y={324} w={240} fill={W} crest />
      <Book x={132} y={298} w={200} fill={NL} band />
      <Book x={116} y={272} w={226} fill={W} />
      {/* mug */}
      <g {...s} fill={W}><rect x="60" y="346" width="38" height="56" rx="6" /><path d="M98 360 q18 2 16 18 q-2 14 -16 14" fill="none" /></g>
      <path d="M72 334 q-6 -10 2 -18 M84 334 q-6 -10 2 -18" fill="none" stroke={NM} strokeWidth={1.5} />

      {/* right stack + plant */}
      <Book x={850} y={376} w={250} fill={W} />
      <Book x={870} y={350} w={214} fill={NL} band />
      <Book x={860} y={324} w={232} fill={W} crest />
      <g {...s} fill={GL}><path d="M990 324 l8 -44 h56 l8 44 z" /></g>
      {[[1026, 280, -60, -70], [1026, 280, 10, -96], [1026, 280, 60, -64], [1026, 280, -24, -100], [1026, 280, 42, -96]].map(([x, y, dx, dy], i) => (
        <path key={i} d={`M${x} ${y} q${dx * 0.2} ${dy * 0.7} ${dx} ${dy}`} fill="none" {...s} />
      ))}
      {[[968, 214], [1036, 186], [1088, 218], [1004, 182], [1068, 186]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={14} ry={6} transform={`rotate(${i * 35} ${x} ${y})`} fill={NL} {...s} strokeWidth={1.5} />)}

      {/* manuscript / dashboard window */}
      <g transform="translate(40 -40)">
        <rect x="620" y="70" width="330" height="200" rx="8" fill={W} {...s} />
        <rect x="620" y="70" width="330" height="20" rx="8" fill={N} />
        {[634, 646, 658].map((cx) => <circle key={cx} cx={cx} cy={80} r={3.5} fill={W} />)}
        <rect x="620" y="90" width="66" height="180" fill={NL} stroke={N} strokeWidth={2} />
        {[104, 120, 136, 152, 168].map((y, i) => <rect key={y} x="632" y={y} width="42" height="8" rx="3" fill={i === 0 ? N : W} stroke={i ? N : "none"} strokeWidth={1} />)}
        {[106, 148, 190].map((y) => (
          <g key={y}>
            <rect x="700" y={y} width="150" height="32" rx="4" fill={W} {...s} strokeWidth={1.5} />
            <rect x="708" y={y + 6} width="20" height="20" rx="2" fill={N} />
            <line x1="738" y1={y + 16} x2="800" y2={y + 16} stroke={NM} strokeWidth={2} />
            <line x1="812" y1={y + 16} x2="840" y2={y + 16} stroke={NM} strokeWidth={2} />
          </g>
        ))}
        <rect x="864" y="106" width="74" height="70" rx="4" fill={W} {...s} strokeWidth={1.5} />
        <polyline points="872,164 888,142 902,152 916,124 930,134" fill="none" stroke={G} strokeWidth={2.5} strokeLinejoin="round" />
        <polyline points="872,168 888,160 902,166 916,150 930,156" fill="none" stroke={N} strokeWidth={1.5} strokeDasharray="3 3" />
        <rect x="864" y="190" width="74" height="32" rx="4" fill={GL} stroke={G} strokeWidth={1.5} />
        <text x="901" y="211" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontSize="10" fill={N}>KES</text>
      </g>
      {/* bookstore window */}
      <g>
        <rect x="330" y="150" width="400" height="250" rx="8" fill={W} {...s} />
        <rect x="330" y="150" width="400" height="22" rx="8" fill={N} />
        {[346, 358, 370].map((cx) => <circle key={cx} cx={cx} cy={161} r={3.5} fill={W} />)}
        <text x="530" y="165" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontSize="10" letterSpacing="2" fill={W}>BERILLE BOOKSTORE</text>
        {/* awning */}
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d={`M${330 + i * 50} 172 h50 v24 a25 18 0 0 1 -50 0z`} fill={i % 2 ? W : N} {...s} />
        ))}
        {/* book on display */}
        <g transform="rotate(-12 430 300)">
          <rect x="388" y="236" width="92" height="124" rx="4" fill={N} {...s} />
          <rect x="398" y="236" width="6" height="124" fill={G} />
          <Crest x={424} y={262} w={22} fill={W} />
          <rect x="412" y="318" width="54" height="5" rx="2" fill={G} />
        </g>
        <Sparkle x={378} y={250} r={8} /><Sparkle x={500} y={368} r={7} />
        <rect x="530" y="244" width="150" height="14" rx="3" fill={N} />
        <rect x="530" y="266" width="110" height="7" rx="3" fill={NM} />
        {[288, 302, 316].map((y) => <rect key={y} x="530" y={y} width="150" height="4" rx="2" fill={NL} />)}
        <rect x="530" y="340" width="64" height="18" rx="9" fill={N} />
        <rect x="602" y="340" width="64" height="18" rx="9" fill={GL} stroke={G} />
      </g>

    </svg>
  );
}

// Upload card: interior PDF + cover PDF.
export function UploadArt({ className = "" }) {
  const Doc = ({ x, y, label, sub }) => (
    <g>
      <path d={`M${x} ${y} h70 l26 26 v104 h-96z`} fill={W} {...s} />
      <path d={`M${x + 70} ${y} v26 h26`} fill="none" {...s} />
      <text x={x + 48} y={y + 82} textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="15" fill={N}>{label}</text>
      <text x={x + 48} y={y + 102} textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="13" fill={NM}>{sub}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 520 300" className={className} role="img" aria-label="Upload your manuscript and cover">
      <rect x="10" y="10" width="500" height="280" rx="18" fill={W} stroke="#E4E8EF" strokeWidth={2} />
      <rect x="36" y="34" width="22" height="22" rx="4" fill="none" {...s} />
      <path d="M47 50 v-10 M42 44 l5 -5 l5 5" fill="none" {...s} strokeWidth={1.8} />
      <text x="70" y="52" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600" fontSize="22" fill={N}>Send us your book</text>
      <rect x="36" y="76" width="210" height="190" rx="12" fill="none" stroke={NM} strokeWidth={2} strokeDasharray="7 6" />
      <rect x="274" y="76" width="210" height="190" rx="12" fill="none" stroke={NM} strokeWidth={2} strokeDasharray="7 6" />
      <Doc x={93} y={98} label="MANUSCRIPT" sub="PDF / WORD" />
      <path d="M334 150 q-24 0 -22 -22 q2 -22 26 -20 q6 -22 32 -16 q20 4 20 26 q20 0 20 18 q0 16 -20 16z" fill={N} />
      <path d="M368 146 v-26 M358 130 l10 -10 l10 10" fill="none" stroke={W} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x="358" y="190" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontSize="12" fill={NM}>Upload your cover</text>
      <g transform="translate(400 150)">
        <path d="M0 0 h56 l20 20 v84 h-76z" fill={W} {...s} />
        <path d="M56 0 v20 h20" fill="none" {...s} />
        <text x="38" y="58" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="13" fill={N}>COVER</text>
        <text x="38" y="76" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="11" fill={NM}>PDF / JPG</text>
        <path d="M60 78 l0 40 l10 -9 l8 16 l7 -3 l-8 -16 l13 -1z" fill={W} {...s} strokeWidth={2} />
      </g>
      <Sparkle x={262} y={60} r={7} />
    </svg>
  );
}

// Circle icons (Berille benefits).
const Circle = ({ children, label }) => (
  <svg viewBox="0 0 120 120" className="w-24 h-24" role="img" aria-label={label}>
    <circle cx="60" cy="60" r="56" fill={W} />
    {children}
  </svg>
);
export const IconNairobi = () => (
  <Circle label="Printed in Nairobi">
    <path d="M26 82 h68" {...s} />
    <rect x="34" y="52" width="14" height="30" fill={NL} {...s} /><rect x="52" y="36" width="16" height="46" fill={N} {...s} />
    <rect x="72" y="46" width="14" height="36" fill={NL} {...s} />
    {[42, 50, 58, 66].map((y) => <line key={y} x1="56" y1={y} x2="64" y2={y} stroke={W} strokeWidth={2} />)}
    <path d="M60 36 v-8" {...s} /><circle cx="60" cy="26" r="3" fill={G} />
    <Sparkle x={90} y={34} r={6} />
  </Circle>
);
export const IconMpesa = () => (
  <Circle label="Pay with M-Pesa">
    <rect x="40" y="24" width="40" height="70" rx="7" fill={W} {...s} />
    <rect x="46" y="34" width="28" height="42" rx="3" fill={NL} stroke={N} strokeWidth={1.5} />
    <circle cx="60" cy="86" r="3" fill={N} />
    <circle cx="80" cy="42" r="14" fill={G} {...s} />
    <path d="M74 42 l4 4 l8 -8" fill="none" stroke={W} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
  </Circle>
);
export const IconRights = () => (
  <Circle label="You keep your rights">
    <path d="M60 22 l28 10 v22 c0 20 -12 32 -28 40 c-16 -8 -28 -20 -28 -40 v-22z" fill={N} {...s} />
    <Crest x={50} y={38} w={20} fill={W} />
    <Sparkle x={92} y={86} r={6} />
  </Circle>
);
export const IconIsbn = () => (
  <Circle label="ISBN registration">
    <rect x="28" y="40" width="64" height="40" rx="4" fill={W} {...s} />
    {[34, 38, 41, 46, 49, 53, 58, 61, 65, 70, 73, 78, 82, 85].map((x, i) => <line key={x} x1={x} y1="46" x2={x} y2={i % 3 ? 68 : 72} stroke={N} strokeWidth={i % 4 ? 1.6 : 2.6} />)}
    <text x="60" y="78" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontSize="7" fill={N}>978-9966</text>
    <circle cx="88" cy="38" r="9" fill={G} />
  </Circle>
);
export const IconCover = () => (
  <Circle label="Cover design">
    <rect x="34" y="28" width="42" height="60" rx="3" fill={N} {...s} />
    <rect x="40" y="28" width="5" height="60" fill={G} />
    <rect x="50" y="44" width="20" height="4" rx="2" fill={GL} />
    <path d="M84 30 l8 8 l-26 26 l-11 3 l3 -11z" fill={GL} {...s} />
    <Sparkle x={30} y={92} r={6} />
  </Circle>
);
export const IconBookstore = () => (
  <Circle label="Listed in the Berille Bookstore">
    <path d="M30 50 h60 l-4 -14 h-52z" fill={N} {...s} />
    <rect x="34" y="50" width="52" height="38" fill={W} {...s} />
    <rect x="42" y="60" width="14" height="20" fill={NL} stroke={N} strokeWidth={1.5} />
    <rect x="60" y="60" width="18" height="28" fill={GL} stroke={N} strokeWidth={1.5} />
    <Sparkle x={92} y={30} r={6} />
  </Circle>
);

// Book mockup for the "ways to sell" cards, with a badge cluster.
export function SellArt({ variant = "store", className = "" }) {
  const cover = variant === "events" ? W : variant === "online" ? W : W;
  return (
    <svg viewBox="0 0 400 260" className={className} aria-hidden="true">
      <g transform="rotate(-14 160 230)">
        <rect x="40" y="40" width="190" height="260" rx="6" fill="#00000014" transform="translate(8 8)" />
        <rect x="40" y="40" width="190" height="260" rx="6" fill={cover} stroke="#E6E9EF" strokeWidth={2} />
        <rect x="40" y="40" width="12" height="260" fill={variant === "store" ? NL : variant === "events" ? GL : NL} />
        <text x="140" y="110" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600" fontSize="34" fill={N}>Your</text>
        <text x="140" y="146" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600" fontSize="34" fill={N}>{variant === "store" ? "Book" : variant === "events" ? "Story" : "Words"}</text>
        <rect x="64" y="170" width="152" height="110" fill={variant === "events" ? G : variant === "online" ? NM : N} opacity="0.9" />
        <Crest x={128} y={196} w={24} fill={W} />
      </g>
      {variant === "store" && (
        <g transform="translate(222 96)">
          <rect width="150" height="64" rx="8" fill={N} />
          <Crest x={16} y={14} w={24} fill={W} />
          <text x="52" y="40" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="600" fontSize="26" fill={W}>Berille</text>
        </g>
      )}
      {variant === "events" && (
        <g transform="translate(212 70)">
          <rect width="170" height="122" rx="10" fill={G} />
          {[["AUTHOR COPIES", 0, 0, 150], ["LAUNCHES", 0, 36, 76], ["CHURCH", 82, 36, 68], ["M-PESA", 0, 72, 150]].map(([t, x, y, w]) => (
            <g key={t} transform={`translate(${10 + x} ${12 + y})`}>
              <rect width={w} height="28" rx="5" fill={t === "M-PESA" ? "#3BB54A" : W} />
              <text x={w / 2} y="19" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="12" letterSpacing="1" fill={t === "M-PESA" ? W : N}>{t}</text>
            </g>
          ))}
        </g>
      )}
      {variant === "online" && (
        <g transform="translate(220 92)">
          <rect width="150" height="44" rx="8" fill={N} />
          <text x="75" y="28" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="13" letterSpacing="1.5" fill={W}>READ ONLINE</text>
          <rect y="54" width="150" height="40" rx="8" fill={W} />
          <text x="75" y="80" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight="600" fontSize="12" letterSpacing="1.5" fill={N}>FREE SAMPLE</text>
        </g>
      )}
    </svg>
  );
}
