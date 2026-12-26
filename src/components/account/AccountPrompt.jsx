import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCOUNT_TYPES } from "@/lib/profiles";

// "Create your free account" pop-up. Any action that needs an account calls requireAccount():
// signed-in people carry on, everyone else sees this card and comes straight back afterwards.
const Ctx = createContext({ requireAccount: () => true, openWelcome: () => {} });
export const useAccountPrompt = () => useContext(Ctx);

const COPY = {
  checkout: { title: "Almost yours.", text: "Create a free Berille account to pay securely with M-Pesa or card and track your order until it's ready.", image: "/merch/tote-1.webp" },
  read: { title: "Keep reading.", text: "Create a free account to get a reading pass. Your books stay in your library, ready on any device.", image: "/merch/notebook-2.webp" },
  publish: { title: "Your book, your dashboard.", text: "Create a free author account to submit your manuscript and follow it from review to print.", image: "/merch/notebook-1.webp" },
  default: { title: "Join Berille.", text: "Create a free account to read, publish and order with Berille, all in one place.", image: "/merch/hoodie-2.webp" },
};

function Shell({ onClose, image, children, label }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4 bg-[#001a33]/60 backdrop-blur-[2px] animate-in fade-in duration-200" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[860px] grid md:grid-cols-[0.85fr_1fr] overflow-hidden rounded-2xl bg-primary text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.6)] animate-in zoom-in-95 duration-200">
        <div className="relative hidden md:block bg-[#EEF2F8] min-h-[380px]">
          <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="p-8 sm:p-10">
          <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 w-9 h-9 grid place-items-center rounded-full hover:bg-white/10"><X className="w-5 h-5" /></button>
          {children}
        </div>
      </div>
    </div>
  );
}

export function AccountPromptProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { pathname, search } = useLocation();
  const [prompt, setPrompt] = useState(null);
  const [welcome, setWelcome] = useState(false);

  const requireAccount = useCallback((reason = "default", returnTo) => {
    if (isAuthenticated) return true;
    setPrompt({ ...(COPY[reason] || COPY.default), returnTo: returnTo || pathname + search, reason });
    return false;
  }, [isAuthenticated, pathname, search]);

  const close = () => setPrompt(null);
  const closeWelcome = () => { setWelcome(false); try { localStorage.setItem("berille_welcomed", "1"); } catch {} };
  const back = (to) => `?returnTo=${encodeURIComponent(to)}`;

  return (
    <Ctx.Provider value={{ requireAccount, openWelcome: () => setWelcome(true) }}>
      {children}
      {prompt && (
        <Shell onClose={close} image={prompt.image} label="Create your free account">
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent">Free account</div>
          <h2 className="mt-3 font-heading text-4xl sm:text-5xl font-semibold leading-[1.02]">{prompt.title}</h2>
          <p className="mt-4 text-white/80 leading-relaxed">{prompt.text}</p>
          <Link to={`/register${prompt.reason === "publish" ? "?as=author&" : "?"}${back(prompt.returnTo).slice(1)}`} onClick={close}
            className="mt-8 h-12 px-7 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f]">Create free account <ArrowRight className="w-4 h-4" /></Link>
          <p className="mt-5 text-sm text-white/70">Already have an account? <Link to={`/login${back(prompt.returnTo)}`} onClick={close} className="text-white font-medium underline underline-offset-2">Log in</Link></p>
        </Shell>
      )}
      {welcome && (
        <Shell onClose={closeWelcome} image="/merch/notebook-2.webp" label="Welcome to Berille">
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent">Welcome to Berille</div>
          <h2 className="mt-3 font-heading text-4xl font-semibold leading-[1.05]">What brings you here today?</h2>
          <div className="mt-6 grid gap-2.5">
            {ACCOUNT_TYPES.map((a) => (
              <Link key={a.id} to={`/register?as=${a.id}`} onClick={closeWelcome}
                className="group flex items-center gap-4 rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 hover:bg-white/10 hover:border-accent transition">
                <span className="w-10 h-10 rounded-full bg-accent text-primary grid place-items-center shrink-0"><a.icon className="w-5 h-5" /></span>
                <span className="flex-1"><span className="block font-medium">{a.title}</span><span className="block text-[13px] text-white/65">{a.desc}</span></span>
                <ArrowRight className="w-4 h-4 text-accent opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" />
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-white/70">Have an account? <Link to="/login" onClick={closeWelcome} className="text-white font-medium underline underline-offset-2">Log in</Link></span>
            <button onClick={closeWelcome} className="text-white/60 hover:text-white underline underline-offset-2">Just browsing</button>
          </div>
        </Shell>
      )}
    </Ctx.Provider>
  );
}
