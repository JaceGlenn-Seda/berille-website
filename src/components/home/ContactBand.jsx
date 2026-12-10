import {
  PHONE_PRIMARY, PHONE_SECONDARY, PHONE_PRIMARY_LABEL, PHONE_SECONDARY_LABEL,
  EMAIL, WEBSITE, WEBSITE_LABEL, WHATSAPP, ADDRESS,
} from "@/lib/brand";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function ContactBand() {
  return (
    <section id="contact" className="bg-secondary py-24 scroll-mt-28">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-3">Our contact</div>
          <h2 className="text-4xl lg:text-6xl text-primary font-semibold leading-[1.02]">Let's Build Something Timeless</h2>
          <p className="mt-5 text-muted-foreground max-w-md">Whether you have a manuscript, a print job or just a spark, describe your ambitions and we're ready to bring them to life.</p>
          <div className="mt-8 font-heading text-2xl text-primary">Nairobi, Kenya<br />{ADDRESS}</div>
          <div className="mt-4 text-sm space-y-1.5">
            <div>
              Call: <a className="underline text-primary" href={`tel:${PHONE_PRIMARY}`}>{PHONE_PRIMARY_LABEL}</a>
              {" · "}
              <a className="underline text-primary" href={WHATSAPP} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
            <div>Email: <a className="underline text-primary" href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
            <div>Web: <a className="underline text-primary" href={WEBSITE} target="_blank" rel="noreferrer">{WEBSITE_LABEL}</a></div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#25D366] text-white text-sm font-medium hover:bg-[#1ebe5b]"><WhatsAppIcon variant="white" className="w-5 h-5" />Chat on WhatsApp</a>
            <a href={`mailto:${EMAIL}`} className="px-7 py-3 rounded-full border border-primary text-primary text-sm font-medium">Email us</a>
          </div>
        </div>
        <iframe title="Berille location" className="w-full h-[380px] rounded-2xl border border-border" src="https://www.openstreetmap.org/export/embed.html?bbox=36.8200%2C-1.2900%2C36.8350%2C-1.2800&layer=mapnik&marker=-1.2850%2C36.8275" />
      </div>
    </section>
  );
}
