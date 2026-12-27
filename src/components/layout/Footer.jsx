import { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import Logo from "@/components/Logo";
import {
  PHONE_PRIMARY, PHONE_PRIMARY_LABEL, EMAIL, ADDRESS,
} from "@/lib/brand";

const GROUPS = [
  ["Publish & print", [["How publishing works", "/publishing"], ["How printing works", "/printing"], ["Start a submission", "/publish"], ["Pricing calculator", "/pricing"], ["ISBN registration", "/isbn-registration"], ["My account", "/account"]]],
  ["Read & shop", [["Why read with Berille", "/reading"], ["Bookstore", "/bookstore"], ["Read online", "/read/salt-and-sunrise"], ["Merchandise", "/merch"], ["Cart", "/cart"]]],
  ["Berille", [["About", "/about"], ["Services", "/services"], ["Events", "/events"], ["FAQ", "/faq"], ["Contact", "/contact"]]],
];

// Berille has no social media pages yet: add [label, url, icon] entries here when they do.
const heading = "text-[11px] font-medium uppercase tracking-[0.2em] text-accent mb-5";
const link = "text-white/75 hover:text-white transition-colors";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | busy | done | error
  const sub = async (e) => {
    e.preventDefault();
    if (state === "busy" || state === "done") return;
    setState("busy");
    try {
      await base44.functions.invoke("subscribe", { email });
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <footer className="bg-background px-3 pb-3 sm:px-5 sm:pb-5">
      {/* Newsletter card, sitting over the top edge of the footer */}
      <div className="relative z-10 mx-auto max-w-[1180px] px-2 sm:px-6 -mb-28 sm:-mb-16">
        <div className="rounded-[20px] bg-[#0B4C92] text-white shadow-[0_24px_50px_-24px_rgba(0,18,40,0.6)] p-5 sm:p-6 lg:pr-8 flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-8">
          <div className="flex items-center gap-5 lg:gap-6 lg:flex-1 min-w-0">
            <img src="/photos/faq-800.webp" alt="A reader beside a stack of new books" loading="lazy" className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-[14px] object-cover object-[30%_30%]" />
            <div className="min-w-0">
              <h2 className="font-heading text-2xl sm:text-[1.9rem] font-semibold leading-tight">Subscribe to Berille updates</h2>
              <p className="mt-1 text-sm sm:text-[15px] text-white/85 leading-snug">New releases, publishing tips and events, straight to your inbox.</p>
            </div>
          </div>
          <div className="lg:w-[420px] shrink-0">
            {state === "done" ? (
              <div role="status" className="subscribe-done flex items-center justify-center gap-3 h-[52px] rounded-full bg-[#3BB54A] text-white font-medium">
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" className="tick-draw" /></svg>
                You're subscribed. Check your inbox.
              </div>
            ) : (
              <form onSubmit={sub} className="flex items-center rounded-full bg-white p-1.5">
                <input
                  required type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
                  placeholder="Your email" aria-label="Email address"
                  className="min-w-0 flex-1 bg-transparent px-4 text-[15px] text-primary placeholder:text-primary/45 outline-none"
                />
                <button disabled={state === "busy"} aria-live="polite" className="shrink-0 inline-flex items-center justify-center h-11 px-6 rounded-full bg-accent text-primary text-sm font-semibold hover:brightness-105">
                  {state === "busy" ? <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-label="Subscribing" /> : "Subscribe now"}
                </button>
              </form>
            )}
            {state === "error" && <p className="mt-2 px-2 text-xs text-red-200">That didn't go through. Please check your email and try again.</p>}
          </div>
        </div>
      </div>

      <div className="relative isolate overflow-hidden mx-auto max-w-[1400px] rounded-[28px] bg-primary text-primary-foreground px-6 sm:px-10 lg:px-14 pt-44 sm:pt-32 pb-8">
        {/* Open Berille notebook, tinted into the navy */}
        <img src="/merch/notebook-2.webp" alt="" aria-hidden="true" loading="lazy" className="absolute -z-10 inset-y-0 right-0 h-full w-full lg:w-[68%] object-cover object-[50%_35%] opacity-50 mix-blend-luminosity" style={{ WebkitMaskImage: "linear-gradient(90deg, transparent, #000 55%)", maskImage: "linear-gradient(90deg, transparent, #000 55%)" }} />
        <div aria-hidden="true" className="absolute -z-10 inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary/45" />

        {/* Link columns + contact column */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {GROUPS.map(([t, links]) => (
            <div key={t}>
              <div className={heading}>{t}</div>
              <ul className="space-y-3 text-sm">
                {links.map(([l, to]) => (
                  <li key={l}><Link to={to} className={link}>{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 md:col-span-1">
            <div className={heading}>Visit or call</div>
            <ul className="space-y-3 text-sm">
              <li className="text-white/75 leading-relaxed">{ADDRESS}</li>
              <li><a href={`tel:${PHONE_PRIMARY}`} className={link}>{PHONE_PRIMARY_LABEL}</a></li>
              <li><a href={`mailto:${EMAIL}`} className={`${link} break-all`}>{EMAIL}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 mb-8 h-px bg-white/15" />

        {/* Logo, privacy and copyright */}
        <div>
          <Logo tone="light" className="h-14 w-auto" />
          <p className="mt-6 text-sm font-medium text-white"><Link to="/privacy" className="hover:underline underline-offset-4">Privacy</Link><span className="mx-3 text-white/50">|</span>© Copyright {new Date().getFullYear()} Berille Publishers Ltd</p>
          <p className="mt-3 text-sm text-white/75">This site only stores what it needs to keep you signed in. <Link to="/privacy" className="text-white underline underline-offset-4 hover:no-underline">Privacy notice</Link></p>
        </div>
      </div>
    </footer>
  );
}
