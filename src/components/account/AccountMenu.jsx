import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { User, PackageSearch, BookOpen, Package, PenLine, Printer, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isReturning } from "@/lib/returning";

const LINKS = [["library", "My library", BookOpen], ["orders", "My orders", Package], ["submissions", "My books", PenLine], ["print", "Print quotes", Printer], ["profile", "Profile", Settings]];
const row = "flex items-center gap-3 px-5 py-2.5 text-[15px] text-foreground/85 hover:bg-[#F4EFE4] hover:text-primary transition-colors";

// One person icon in the header. New visitors see "Sign up" first, returning visitors see "Log in" first,
// signed-in customers see their account.
export default function AccountMenu({ className }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  const name = (user?.full_name || user?.email || "").trim();
  const back = pathname === "/" ? "" : `?returnTo=${encodeURIComponent(pathname + search)}`;
  const solid = "h-12 rounded-full bg-primary text-white font-medium grid place-items-center hover:bg-primary/90 transition-colors";
  const soft = "h-12 rounded-full bg-[#EEF2F8] text-primary font-medium grid place-items-center hover:bg-[#e1e9f4] transition-colors";
  const signUp = <Link key="up" to={`/register${back}`} className={isReturning() ? soft : solid}>Sign up</Link>;
  const logIn = <Link key="in" to={`/login${back}`} className={isReturning() ? solid : soft}>Log in</Link>;

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={isAuthenticated ? "My account" : "Sign up or log in"}
        className={isAuthenticated ? "ml-1 w-9 h-9 rounded-full bg-accent text-primary grid place-items-center font-medium hover:ring-2 hover:ring-white/40 transition" : `${className} ${open ? "bg-white/15 text-white" : ""}`}>
        {isAuthenticated ? name.charAt(0).toUpperCase() || "B" : <User className="w-5 h-5" />}
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+14px)] z-50 w-[272px] overflow-hidden rounded-2xl bg-white text-foreground border border-[#e8e1d2] shadow-[0_30px_70px_-24px_rgba(0,20,50,0.5)] animate-in fade-in slide-in-from-top-2 duration-150">
          {isAuthenticated ? (
            <>
              <div className="px-5 pt-5 pb-4 border-b border-[#eee7d9]">
                <div className="font-heading text-2xl font-semibold text-primary leading-tight">Hello, {name.split(/[ @]/)[0]}</div>
                <div className="mt-0.5 text-[13px] text-foreground/55 truncate">{user?.email}</div>
              </div>
              <div className="py-2">{LINKS.map(([tab, t, I]) => <Link key={tab} to={`/account?tab=${tab}`} className={row}><I className="w-[18px] h-[18px] text-[#A8833E]" />{t}</Link>)}</div>
              <button type="button" onClick={() => logout()} className={`${row} w-full border-t border-[#eee7d9] py-3.5`}><LogOut className="w-[18px] h-[18px] text-[#A8833E]" />Log out</button>
            </>
          ) : (
            <>
              <div className="p-5 grid gap-3">
                {isReturning() && <div className="font-heading text-2xl font-semibold text-primary leading-none pb-1">Welcome back</div>}
                {isReturning() ? [logIn, signUp] : [signUp, logIn]}
              </div>
              <Link to={`/login?returnTo=${encodeURIComponent("/account?tab=orders")}`} className={`${row} border-t border-[#eee7d9] py-4`}><PackageSearch className="w-5 h-5 text-[#A8833E]" />Track my order</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
