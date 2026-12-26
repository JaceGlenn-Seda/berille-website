import { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Facebook, Twitter, Instagram, ArrowRight } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import Logo from "@/components/Logo";
import {
  PHONE_PRIMARY, PHONE_SECONDARY, PHONE_PRIMARY_LABEL, PHONE_SECONDARY_LABEL,
  EMAIL, WHATSAPP, ADDRESS,
} from "@/lib/brand";
import { useToast } from "@/components/ui/use-toast";

const GROUPS = [
  ["Publish", [["Make a book", "/publish"], ["Print pricing calculator", "/pricing"], ["ISBN registration", "/isbn-registration"], ["Author dashboard (coming soon)", "/account"]]],
  ["Read & Shop", [["Bookstore", "/bookstore"], ["Read online", "/read/salt-and-sunrise"], ["Merchandise", "/merch"], ["Cart", "/cart"]]],
  ["Berille", [["About", "/#about"], ["Services", "/#services"], ["Testimonials", "/#testimonials"], ["FAQ", "/#faq"], ["Contact", "/contact"]]],
];

const SOCIALS = [
  ["Facebook", "https://facebook.com", <Facebook key="f" className="w-4 h-4" />],
  ["Instagram", "https://instagram.com", <Instagram key="i" className="w-4 h-4" />],
  ["X / Twitter", "https://twitter.com", <Twitter key="t" className="w-4 h-4" />],
  ["WhatsApp", WHATSAPP, <WhatsAppIcon key="w" variant="white" className="w-4 h-4" />],
];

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
      <div className="relative isolate overflow-hidden mx-auto max-w-[1400px] rounded-[28px] bg-primary text-primary-foreground px-6 sm:px-10 lg:px-14 pt-14 pb-8">
        {/* Open Berille notebook, tinted into the navy */}
        <img src="/merch/notebook-2.webp" alt="" aria-hidden="true" loading="lazy" className="absolute -z-10 inset-y-0 right-0 h-full w-full lg:w-[68%] object-cover object-[50%_35%] opacity-50 mix-blend-luminosity" style={{ WebkitMaskImage: "linear-gradient(90deg, transparent, #000 55%)", maskImage: "linear-gradient(90deg, transparent, #000 55%)" }} />
        <div aria-hidden="true" className="absolute -z-10 inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary/45" />

        {/* Top: brand + newsletter */}
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0 max-w-sm">
            <Logo tone="light" className="h-11 w-auto" />
            <p className="mt-5 text-sm leading-relaxed text-white/70">
              Publishing, printing and bookselling from Nairobi. Bring your manuscript, we'll help you put it in readers' hands.
            </p>
          </div>
          <div className="min-w-0 w-full lg:w-[440px]">
            <p className="font-heading text-xl mb-4">Get new releases and publishing tips</p>
            {state === "done" ? (
              <div role="status" className="subscribe-done flex items-center justify-center gap-3 h-[52px] rounded-full bg-[#3BB54A] text-white font-medium">
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" className="tick-draw" /></svg>
                You're subscribed
              </div>
            ) : (
              <form onSubmit={sub} className={`flex items-center rounded-full border p-1.5 transition-colors duration-500 ${state === "done" ? "border-[#3BB54A]/70 bg-[#3BB54A]/10" : "border-white/30 bg-white/5 focus-within:border-accent"}`}>
              <input
                required type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
                placeholder="Your email" aria-label="Email address" readOnly={state === "done"}
                className="min-w-0 flex-1 bg-transparent px-4 text-sm placeholder:text-white/50 outline-none"
              />
              <button disabled={state === "busy"} aria-live="polite"
                className={`relative inline-flex shrink-0 items-center justify-center gap-2 h-10 rounded-full text-sm font-medium overflow-hidden transition-all duration-500 ${state === "done" ? "w-10 sm:w-[132px] bg-[#3BB54A] text-white" : "px-4 sm:px-5 bg-accent text-accent-foreground hover:brightness-105"}`}>
                {state === "done" ? (
                  <>
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" className="tick-draw" />
                    </svg>
                    <span className="hidden sm:inline">Subscribed</span>
                  </>
                ) : state === "busy" ? (
                  <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-label="Subscribing" />
                ) : (
                  <>Subscribe <ArrowRight className="hidden sm:block w-4 h-4" /></>
                )}
              </button>
            </form>
            )}
            <p className={`mt-3 text-xs transition-opacity duration-500 ${state === "done" || state === "error" ? "opacity-100" : "opacity-0"} ${state === "error" ? "text-red-300" : "text-white/70"}`}>
              {state === "error" ? "That didn't go through. Please check your email and try again." : "Thank you! Check your inbox for a welcome email."}
            </p>
          </div>
        </div>

        <div className="my-12 h-px bg-white/15" />

        {/* Middle: link columns + contact column */}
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

        <div className="mt-14 mb-6 h-px bg-white/15" />

        {/* Bottom: copyright + socials */}
        <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/55">© {new Date().getFullYear()} Berille Publishers Ltd · All prices in KES</p>
          <div className="flex gap-2">
            {SOCIALS.map(([label, href, icon]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                className="w-9 h-9 rounded-full border border-white/25 grid place-items-center text-white/80 hover:bg-white/10 hover:text-white transition-colors">
                {icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
