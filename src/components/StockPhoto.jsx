import { PHOTOS, photographerUrl, UNSPLASH_URL } from "@/lib/photos";

// A real photo by name, sized for the screen it is on.
export default function StockPhoto({ name, className = "", sizes = "100vw", eager = false, decorative = false }) {
  const x = PHOTOS[name];
  const at = (w) => `${x.src}&auto=format&fit=max&q=75&w=${w}`;
  return <img src={at(1600)} srcSet={[640, 1080, 1600, 2400].map((w) => `${at(w)} ${w}w`).join(", ")} sizes={sizes} alt={decorative ? "" : x.alt} loading={eager ? "eager" : "lazy"} className={className} style={{ objectPosition: x.pos }} />;
}

// Small "Photo by …" line for page headers.
export function PhotoCredit({ name, className = "absolute right-4 bottom-3" }) {
  const x = PHOTOS[name];
  const a = "hover:text-white hover:underline underline-offset-2";
  return <p className={`${className} text-[10.5px] text-white/85 [text-shadow:0_1px_4px_rgba(0,15,35,0.9)]`}>Photo by <a href={photographerUrl(x)} target="_blank" rel="noreferrer" className={a}>{x.by}</a> on <a href={UNSPLASH_URL} target="_blank" rel="noreferrer" className={a}>Unsplash</a></p>;
}
