import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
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
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ease-out ${hidden ? "-translate-y-full" : ""}
          border-b backdrop-blur-2xl backdrop-saturate-150
          ${lifted
            ? "bg-background/70 border-border/70 shadow-[0_10px_40px_-18px_rgba(0,20,50,0.35)]"
            : "bg-background/35 border-white/50 shadow-[0_1px_0_0_rgba(255,255,255,0.4)_inset]"}`}
      >
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10 h-16 lg:h-[72px] flex items-center justify-between gap-4 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-6">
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
            <Link to="/account" className={`${iconBtn} relative`} aria-label="Account (coming soon)" title="Accounts coming soon"><User className="w-5 h-5" /><span className="absolute -top-1 -right-2 rounded-full bg-accent text-primary text-[8px] font-mono uppercase px-1 leading-[14px]">Soon</span></Link>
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