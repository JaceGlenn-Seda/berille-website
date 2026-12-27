import { useEffect, useState } from "react";

// Berille notebooks opening and turning behind the "Make a Book" title. Phones get a square cut with
// one notebook above the title; people who prefer less motion see a still picture.
const media = (q) => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(q) : null);

export default function BookVideo({ square = false }) {
  const [phone, setPhone] = useState(() => !!media("(max-width: 1023px)")?.matches);
  const [still, setStill] = useState(() => !!media("(prefers-reduced-motion: reduce)")?.matches);
  useEffect(() => {
    const a = media("(max-width: 1023px)"), b = media("(prefers-reduced-motion: reduce)");
    if (!a || !b) return undefined;
    const on = () => { setPhone(a.matches); setStill(b.matches); };
    a.addEventListener("change", on); b.addEventListener("change", on);
    return () => { a.removeEventListener("change", on); b.removeEventListener("change", on); };
  }, []);
  const file = `/video/make-a-book${phone || square ? "-phone" : ""}`;
  const cls = "absolute inset-0 w-full h-full object-cover";
  if (still) return <img src={`${file}.jpg`} alt="" className={cls} />;
  return <video key={file} src={`${file}.mp4`} poster={`${file}.jpg`} autoPlay muted loop playsInline aria-hidden="true" className={cls} />;
}
