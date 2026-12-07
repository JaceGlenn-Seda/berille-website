import { LOGO_NAVY, LOGO_WHITE } from "@/lib/brand";

/**
 * Berille logo lockup.
 * tone="dark"  → navy logo for light backgrounds
 * tone="light" → white logo for navy/dark backgrounds
 */
export default function Logo({ tone = "dark", className = "" }) {
  const src = tone === "light" ? LOGO_WHITE : LOGO_NAVY;

  if (src) {
    return <img src={src} alt="Berille Publishers" className={`w-auto object-contain ${className || "h-11"}`} />;
  }

  return (
    <span className={`font-heading text-[26px] font-semibold leading-none ${tone === "light" ? "text-[#FCFAF7]" : "text-primary"} ${className}`}>
      Berille
    </span>
  );
}
