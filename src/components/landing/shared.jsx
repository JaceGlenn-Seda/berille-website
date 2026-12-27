import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isReturning } from "@/lib/returning";

// What one Berille account does. Shown on the landing page as information, never as competing buttons.
export const SERVICES = [
  { art: "books", name: "Read", text: "Buy Kenyan books in print, or read them online.", colour: "#003366", ink: "#FBF5E8" },
  { art: "write", name: "Publish", text: "Send your manuscript and follow it to the shelf.", colour: "#C9A050", ink: "#002B57" },
  { art: "printer", name: "Print", text: "Price paper, stickers and banners in seconds.", colour: "#0B4C92", ink: "#FBF5E8" },
  { art: "isbn", name: "Register", text: "We get the ISBN your book needs to be sold.", colour: "#FBF5E8", ink: "#003366" },
  { art: "merch", name: "Shop", text: "Notebooks, bags and hoodies with the crest.", colour: "#012A50", ink: "#E3C27E" },
  { art: "parcel", name: "Track", text: "Know the moment your order is ready.", colour: "#D9B87A", ink: "#002B57" },
];

// The one button on the page. Same words, same place to go, everywhere it appears.
export function Cta({ note = true, dark = false, centre = false, className = "", join = "", member }) {
  const { isAuthenticated } = useAuth();
  const [to, label] = isAuthenticated ? member || ["/account", "Go to my account"] : isReturning() ? [`/login${join}`, "Log in to your account"] : [`/register${join}`, "Create your free account"];
  return (
    <div className={`${centre ? "flex flex-col items-center" : ""} ${className}`}>
      <Link to={to} className={`group h-14 px-8 inline-flex items-center justify-center gap-3 text-[17px] font-medium transition-colors ${dark ? "bg-accent text-primary hover:bg-[#d9b56a]" : "bg-primary text-white hover:bg-[#002750]"}`}>
        {label} <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
      </Link>
      {note && !isAuthenticated && <p className={`mt-4 text-sm ${dark ? "text-white/70" : "text-foreground/60"}`}>Free to join. Takes less than a minute.</p>}
    </div>
  );
}

export const Icon = ({ art, className = "" }) => <img src={`/icons/${art}.webp`} alt="" loading="lazy" className={`object-contain ${className}`} />;
