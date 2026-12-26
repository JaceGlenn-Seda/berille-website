import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/AuthContext";
import HeaderNav from "./HeaderNav";
import HeaderMobileNav from "./HeaderMobileNav";

export default function Header() {
  const [lifted, setLifted] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const { count } = useCart();
  const { user, isAuthenticated } = useAuth();
  const initial = (user?.full_name || user?.email || "?").trim().charAt(0).toUpperCase();
  const nav = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setLifted(y > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    nav(`/bookstore?q=${encodeURIComponent(q)}`);
    setSearching(false);
  };
  const iconBtn = "p-2.5 rounded-full text-white/85 hover:text-accent hover:bg-white/10 transition-colors";

  return (
    <>
      {/* Always visible: a full-width solid navy bar fixed to the top while scrolling. */}
      <header className="sticky top-0 z-40">
        <div className={`bg-primary text-primary-foreground transition-shadow duration-300
          ${lifted ? "shadow-[0_18px_44px_-16px_rgba(0,20,50,0.55)]" : "shadow-[0_8px_24px_-14px_rgba(0,20,50,0.45)]"}`}>
        <div className="mx-auto max-w-[1400px] px-5 lg:px-7 h-16 lg:h-[68px] flex items-center justify-between gap-4 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-6">
          <Link to="/" aria-label="Berille Publishers home" className="shrink-0 justify-self-start">
            <Logo tone="light" className="h-9 lg:h-10 w-auto transition-transform duration-300 hover:scale-[1.02]" />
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
                  className="h-10 w-56 rounded-full border border-white/20 bg-white/10 text-white placeholder:text-white/60 px-4 text-sm outline-none focus:border-accent"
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
                <span className="absolute top-0.5 right-0.5 bg-accent text-primary text-[10px] rounded-full w-4 h-4 grid place-items-center">{count}</span>
              )}
            </Link>
            {isAuthenticated ? (
              <Link to="/account" className="ml-1 w-9 h-9 rounded-full bg-accent text-primary grid place-items-center font-medium hover:ring-2 hover:ring-white/40 transition" aria-label="My account" title="My account">{initial}</Link>
            ) : (
              <>
                <Link to="/login" className={`sm:hidden ${iconBtn}`} aria-label="Log in"><User className="w-5 h-5" /></Link>
                <Link to="/login" className="hidden sm:inline-flex h-9 px-4 items-center rounded-full text-[14px] font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors">Log in</Link>
                <Link to="/register" className="hidden sm:inline-flex ml-1 h-9 px-4 items-center rounded-full bg-white text-primary text-[14px] font-medium hover:bg-accent transition-colors whitespace-nowrap">Create free account</Link>
              </>
            )}
            <button onClick={() => setOpen(!open)} className={`xl:hidden ${iconBtn}`} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        </div>
        {open && <HeaderMobileNav onClose={() => setOpen(false)} />}
      </header>
    </>
  );
}