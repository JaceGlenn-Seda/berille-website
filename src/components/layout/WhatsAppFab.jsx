import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { WHATSAPP } from "@/lib/brand";

// Floating WhatsApp button. On the homepage and service pages it stays out of the hero and slides in once the visitor scrolls on.
export default function WhatsAppFab() {
  const { pathname } = useLocation();
  const home = ["/", "/reading", "/publishing", "/printing"].includes(pathname);
  const [shown, setShown] = useState(!home);
  useEffect(() => {
    if (!home) { setShown(true); return undefined; }
    const on = () => setShown(window.scrollY > window.innerHeight * 1.1);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [home]);
  return (
    <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" aria-hidden={!shown} tabIndex={shown ? 0 : -1}
      className={`fixed bottom-5 right-5 z-30 w-14 h-14 rounded-full bg-[#25D366] text-white grid place-items-center shadow-xl hover:scale-105 transition-all duration-300 ${shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"}`}>
      <WhatsAppIcon variant="white" className="w-8 h-8" />
    </a>
  );
}
