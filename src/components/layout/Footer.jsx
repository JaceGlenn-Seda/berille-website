import { useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, MessageCircle, Phone, Mail, Globe, MapPin } from "lucide-react";
import Logo from "@/components/Logo";
import {
  PHONE_PRIMARY, PHONE_SECONDARY, PHONE_PRIMARY_LABEL, PHONE_SECONDARY_LABEL,
  EMAIL, WEBSITE, WEBSITE_LABEL, WHATSAPP, ADDRESS,
} from "@/lib/brand";
import { useToast } from "@/components/ui/use-toast";

const GROUPS = [
  ["Publish", [["Make a book", "/publish"], ["Pricing calculator", "/pricing"], ["Print price list", "/print-prices"], ["ISBN registration", "/isbn-registration"], ["Author dashboard", "/dashboard"]]],
  ["Read & Shop", [["Bookstore", "/bookstore"], ["Read online", "/read/salt-and-sunrise"], ["Cart", "/cart"]]],
  ["Berille", [["Services", "/#services"], ["About", "/#about"], ["Contact", "/contact"]]],
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();
  const sub = (e) => {
    e.preventDefault();
    toast({ title: "Thank you", description: "You're on the list for new releases and publishing tips." });
    setEmail("");
  };
  return (
    <footer className="bg-primary text-primary-foreground mt-0">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10 py-20 grid gap-14 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <h3 className="font-heading text-3xl lg:text-4xl leading-tight">Get new releases and publishing tips</h3>
          <form onSubmit={sub} className="mt-6 flex gap-2 max-w-md">
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className="flex-1 h-12 rounded-full bg-white/10 border border-white/25 px-5 text-sm placeholder:text-white/60 outline-none focus:border-accent" />
            <button className="h-12 px-6 rounded-full bg-accent text-accent-foreground text-sm font-medium">Subscribe</button>
          </form>
          <div className="mt-8 flex gap-3">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white/10"><Facebook className="w-4 h-4" /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white/10"><Twitter className="w-4 h-4" /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white/10"><Instagram className="w-4 h-4" /></a>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white/10"><MessageCircle className="w-4 h-4" /></a>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-10">
          {GROUPS.map(([t, links]) => (
            <div key={t}>
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-4">{t}</div>
              <ul className="space-y-3 text-sm">
                {links.map(([l, to]) => (
                  <li key={l}>{to.includes("#") ? <a href={to} className="opacity-85 hover:opacity-100">{l}</a> : <Link to={to} className="opacity-85 hover:opacity-100">{l}</Link>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10 py-10 grid gap-10 md:grid-cols-[auto_1fr] items-start">
          <Logo tone="light" />
          <div className="md:text-right space-y-2 text-sm">
            <div className="flex items-start gap-2 md:justify-end">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-accent" />
              <span className="opacity-85">{ADDRESS}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:justify-end">
              <a href={`tel:${PHONE_PRIMARY}`} className="inline-flex items-center gap-2 opacity-85 hover:opacity-100"><Phone className="w-4 h-4 text-accent" />{PHONE_PRIMARY_LABEL}</a>
              <a href={`tel:${PHONE_SECONDARY}`} className="inline-flex items-center gap-2 opacity-85 hover:opacity-100"><Phone className="w-4 h-4 text-accent" />{PHONE_SECONDARY_LABEL}</a>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:justify-end">
              <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 opacity-85 hover:opacity-100"><Mail className="w-4 h-4 text-accent" />{EMAIL}</a>
              <a href={WEBSITE} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 opacity-85 hover:opacity-100"><Globe className="w-4 h-4 text-accent" />{WEBSITE_LABEL}</a>
            </div>
            <div className="pt-2 md:flex md:justify-end">
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-accent-foreground text-xs font-medium">
                <MessageCircle className="w-4 h-4" />Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
        <div className="text-center text-xs opacity-60 pb-8">© {new Date().getFullYear()} Berille Publishers. All prices in KES.</div>
      </div>
    </footer>
  );
}