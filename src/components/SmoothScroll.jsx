import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Slow, eased wheel scrolling across the marketing site (disabled in the reader).
export default function SmoothScroll() {
  const { pathname } = useLocation();
  const off = pathname.startsWith("/read");

  useEffect(() => {
    if (off) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let target = window.scrollY;
    let current = window.scrollY;
    let raf = 0;
    let running = false;

    const maxY = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const tick = () => {
      const top = Math.max(0, Math.min(maxY(), target));
      target = top;
      current += (top - current) * 0.075;
      if (Math.abs(top - current) < 0.5) {
        current = top;
        window.scrollTo(0, Math.round(current));
        running = false;
        return;
      }
      window.scrollTo(0, current);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const nestedScrollable = (el) => {
      while (el && el !== document.body) {
        const s = getComputedStyle(el);
        const oy = s.overflowY;
        if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 4) return true;
        el = el.parentElement;
      }
      return false;
    };

    const onWheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (nestedScrollable(e.target)) return;
      const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? window.innerHeight : 1;
      e.preventDefault();
      target = Math.max(0, Math.min(maxY(), target + e.deltaY * unit * 0.9));
      start();
    };

    const resync = () => {
      if (!running) {
        target = window.scrollY;
        current = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", resync, { passive: true });
    window.addEventListener("resize", resync);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", resync);
      window.removeEventListener("resize", resync);
      cancelAnimationFrame(raf);
    };
  }, [off, pathname]);

  return null;
}
