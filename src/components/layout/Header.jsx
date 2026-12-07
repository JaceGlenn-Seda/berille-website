import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, User, Menu, X, Phone, Mail } from "lucide-react";
import Logo from "@/components/Logo";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  PHONE_PRIMARY, PHONE_SECONDARY, PHONE_PRIMARY_LABEL, PHONE_SECONDARY_LABEL,
  EMAIL, WHATSAPP,
} from "@/lib/brand";
import { useCart } from "@/lib/cart";
import HeaderNav from "./HeaderNav";
import HeaderMobileNav from "./HeaderMobileNav";

export default function Header() {
  const [hidden, setHidden] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const { count } = useCart();
  const nav = useNavigate();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setLifted(y > 24);
      setHidden(y > last && y > 260 && !open);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  const submit = (e) => {
    e.preventDefault();
    nav(`/bookstore?q=${encodeURIComponent(q)}`);
    setSearching(false);
  };
  const iconBtn = "p-2.5 rounded-full text-foreground/80 hover:text-primary hover:bg-white/50 transition-colors";

  return (
    <>
      <div className="bg-primary text-primary-foreground/90">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <div className="flex h-9 items-center justify-center gap-5 text-[13px] font-medium sm:hidden">
            <a href={`tel:${PHONE_PRIMARY}`} className="flex items-center gap-1.5 whitespace-nowrap">
              <Phone className="w-3.5 h-3.5" />{PHONE_PRIMARY_LABEL}
            </a>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 whitespace-nowrap text-[#25D366]">
              <WhatsAppIcon className="w-4 h-4" />WhatsApp Us
            </a>
          </div>
          <div className="hidden h-9 items-center justify-between gap-4 text-[13px] font-medium sm:flex">
            <div className="flex min-w-0 items-center gap-3">
              <a href={`tel:${PHONE_PRIMARY}`} className="flex items-center gap-1.5 whitespace-nowrap hover:text-accent">
                <Phone className="w-3.5 h-3.5" />{PHONE_PRIMARY_LABEL}
              </a>
              <span className="opacity-50">·</span>
              <a href={`tel:${PHONE_SECONDARY}`} className="flex items-center gap-1.5 whitespace-nowrap hover:text-accent">
                <Phone className="w-3.5 h-3.5" />{PHONE_SECONDARY_LABEL}
              </a>
              <span className="hidden opacity-50 md:inline">·</span>
              <a href={`mailto:${EMAIL}`} className="hidden min-w-0 items-center gap-1.5 hover:text-accent md:flex">
                <Mail className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{EMAIL}</span>
              </a>
            </div>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-1.5 text-[#25D366] hover:text-[#25D366]/80">
              <WhatsAppIcon className="w-4 h-4" />WhatsApp Us
            </a>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-500 ease-out ${hidden ? "-translate-y-full" : ""}
          border-b backdrop-blur-2xl backdrop-saturate-150
          ${lifted
            ? "bg-background/70 border-border/70 shadow-[0_10px_40px_-18px_rgba(0,20,50,0.35)]"
            : "bg-background/35 border-white/50 shadow-[0_1px_0_0_rgba(255,255,255,0.4)_inset]"}`}
      >
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10 h-16 lg:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-4 lg:gap-6">
          <Link to="/" aria-label="Berille Publishers home" className="shrink-0 justify-self-start">
            <Logo className="h-9 lg:h-11 w-auto transition-transform duration-300 hover:scale-[1.02]" />
          </Link>
          <HeaderNav />
          <div className="flex items-center gap-0.5 justify-self-end">
            {searching && (
              <form onSubmit={submit} className="hidden sm:block">
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search bookstore"
                  className="h-10 w-56 rounded-full border border-border/80 bg-white/60 backdrop-blur px-4 text-sm outline-none focus:border-primary"
                />
              </form>
            )}
            <button
              onClick={() => (searching && q ? nav(`/bookstore?q=${encodeURIComponent(q)}`) : setSearching(!searching))}
              className={iconBtn}
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            <Link to="/cart" className={`relative ${iconBtn}`} aria-label="Cart">
              <ShoppingBag className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-primary text-primary-foreground text-[10px] rounded-full w-4 h-4 grid place-items-center">{count}</span>
              )}
            </Link>
            <Link to="/dashboard" className={iconBtn} aria-label="Account"><User className="w-5 h-5" /></Link>
            <button onClick={() => setOpen(!open)} className={`xl:hidden ${iconBtn}`} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {open && <HeaderMobileNav onClose={() => setOpen(false)} />}
      </header>
    </>
  );
}