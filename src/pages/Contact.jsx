import { Phone, Mail, Globe, MapPin, Clock } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  PHONE_PRIMARY, PHONE_SECONDARY, PHONE_PRIMARY_LABEL, PHONE_SECONDARY_LABEL,
  EMAIL, WEBSITE, WEBSITE_LABEL, WHATSAPP, ADDRESS,
} from "@/lib/brand";

export default function Contact() {
  const cards = [
    { icon: Phone, title: "Call us", lines: [{ text: PHONE_PRIMARY_LABEL, href: `tel:${PHONE_PRIMARY}` }] },
    { icon: Mail, title: "Email", lines: [{ text: EMAIL, href: `mailto:${EMAIL}` }] },
    { icon: Globe, title: "Website", lines: [{ text: WEBSITE_LABEL, href: WEBSITE }] },
    { icon: MapPin, title: "Visit", lines: [{ text: ADDRESS }] },
  ];

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <img src="/merch/notebook-3.webp" alt="" aria-hidden="true" className="absolute inset-y-0 right-0 h-full w-full lg:w-[56%] object-cover object-[50%_48%] opacity-25 lg:opacity-100" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 lg:from-[44%] lg:via-primary/70 lg:via-[58%] to-primary/10" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-accent" />
        <div className="relative mx-auto max-w-[1100px] px-5 lg:px-10 py-20 lg:py-24">
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-4">Contact</div>
          <h1 className="text-5xl lg:text-7xl font-semibold leading-[0.95]">Talk to Berille</h1>
          <p className="mt-5 max-w-xl text-white/80">Publishing, printing, merchandise or a manuscript you'd like us to read: reach the team in Nairobi.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#25D366] text-white text-sm font-medium hover:bg-[#1ebe5b]"><WhatsAppIcon variant="white" className="w-5 h-5" />Chat on WhatsApp</a>
            <a href={`mailto:${EMAIL}`} className="px-7 py-3.5 rounded-full border border-white/60 text-sm font-medium">Email us</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 lg:px-10 py-16 grid sm:grid-cols-2 gap-6">
        {cards.map(({ icon: Icon, title, lines }) => (
          <div key={title} className="rounded-3xl border border-border bg-card p-7">
            <span className="w-11 h-11 rounded-full bg-secondary grid place-items-center"><Icon className="w-5 h-5 text-primary" /></span>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{title}</div>
            <div className="mt-2 space-y-1">
              {lines.map((l) => l.href
                ? <a key={l.text} href={l.href} className="block font-heading text-xl text-primary hover:underline break-words">{l.text}</a>
                : <div key={l.text} className="font-heading text-xl text-primary">{l.text}</div>)}
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-[1100px] px-5 lg:px-10 grid lg:grid-cols-[1fr_1.3fr] gap-10 items-start">
        <div>
          <h2 className="text-3xl text-primary font-semibold">Opening hours</h2>
          <div className="mt-4 flex items-start gap-3 text-sm text-muted-foreground">
            <Clock className="w-4 h-4 mt-0.5 text-accent" />
            <div>Monday – Friday, 8:00am – 5:30pm<br />Saturday, 9:00am – 1:00pm<br />Sunday, closed</div>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Walk in to see paper samples, bindings and cover finishes before you print.</p>
        </div>
        <iframe title="Berille location" className="w-full h-[360px] rounded-3xl border border-border" src="https://www.openstreetmap.org/export/embed.html?bbox=36.8200%2C-1.2900%2C36.8350%2C-1.2800&layer=mapnik&marker=-1.2850%2C36.8275" />
      </section>
    </div>
  );
}
