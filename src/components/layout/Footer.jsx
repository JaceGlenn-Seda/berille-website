import { useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, ArrowRight } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import Logo from "@/components/Logo";
import {
  PHONE_PRIMARY, PHONE_SECONDARY, PHONE_PRIMARY_LABEL, PHONE_SECONDARY_LABEL,
  EMAIL, WHATSAPP, ADDRESS,
} from "@/lib/brand";
import { useToast } from "@/components/ui/use-toast";

const GROUPS = [
  ["Publish", [["Make a book", "/publish"], ["Pricing calculator", "/pricing"], ["Print price list", "/print-prices"], ["ISBN registration", "/isbn-registration"], ["Author dashboard", "/dashboard"]]],
  ["Read & Shop", [["Bookstore", "/bookstore"], ["Read online", "/read/salt-and-sunrise"], ["Cart", "/cart"]]],
  ["Berille", [["Services", "/#services"], ["About", "/#about"], ["Contact", "/contact"]]],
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
  const { toast } = useToast();
  const sub = (e) => {
    e.preventDefault();
    toast({ title: "Thank you", description: "You're on the list for new releases and publishing tips." });
    setEmail("");
  };

  return (
    <footer className="bg-background px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[1400px] lg:grid lg:grid-cols-[300px_1fr] xl:grid-cols-[360px_1fr] rounded-[28px] bg-primary text-primary-foreground overflow-hidden">
        {/* Photo: Janko Ferlič on Unsplash (Unsplash License) */}
        <div className="relative hidden lg:block">
          <img src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=70&auto=format&fit=crop"
            alt="A warmly lit library" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary/80" />
          <div className="absolute bottom-8 left-8 right-8">
            <div className="font-heading text-2xl leading-tight text-white">Discipleship<br />Through Literature</div>
            <div className="mt-3 h-px w-12 bg-accent" />
          </div>
        </div>
        <div className="px-6 sm:px-10 lg:px-12 pt-14 pb-8">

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
            <form onSubmit={sub} className="flex items-center rounded-full border border-white/30 bg-white/5 p-1.5 focus-within:border-accent transition-colors">
              <input
                required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email" aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm placeholder:text-white/50 outline-none"
              />
              <button className="inline-flex shrink-0 items-center gap-2 h-10 px-4 sm:px-5 rounded-full bg-accent text-accent-foreground text-sm font-medium hover:brightness-105">
                Subscribe <ArrowRight className="hidden sm:block w-4 h-4" />
              </button>
            </form>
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
                  <li key={l}>{to.includes("#") ? <a href={to} className={link}>{l}</a> : <Link to={to} className={link}>{l}</Link>}</li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 md:col-span-1">
            <div className={heading}>Visit or call</div>
            <ul className="space-y-3 text-sm">
              <li className="text-white/75 leading-relaxed">{ADDRESS}</li>
              <li><a href={`tel:${PHONE_PRIMARY}`} className={link}>{PHONE_PRIMARY_LABEL}</a></li>
              <li><a href={`tel:${PHONE_SECONDARY}`} className={link}>{PHONE_SECONDARY_LABEL}</a></li>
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
      </div>
    </footer>
  );
}
