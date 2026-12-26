import { PHOTOS } from "@/lib/photos";

// A site photo by name, with a smaller copy for phones and small slots.
export default function StockPhoto({ name, className = "", sizes = "100vw", eager = false, decorative = false, pos }) {
  const x = PHOTOS[name];
  const base = `/photos/${x.file}`;
  return <img src={`${base}.webp`} srcSet={`${base}-800.webp 800w, ${base}.webp 2000w`} sizes={sizes} alt={decorative ? "" : x.alt} loading={eager ? "eager" : "lazy"} className={className} style={{ objectPosition: pos || x.pos }} />;
}

// Kept so existing pages still build; the photos are Berille's own picks, so no credit line is shown.
export function PhotoCredit() { return null; }
