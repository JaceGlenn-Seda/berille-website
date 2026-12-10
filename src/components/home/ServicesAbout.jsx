import { IMG } from "@/lib/brand";

const SERVICES = [
  ["Publishing", "From manuscript to marketplace: editing, design, ISBN and distribution for lasting impact."],
  ["Printing", "Premium offset and digital printing of books, magazines, journals and corporate stationery."],
  ["Bookstore", "A home for Kenyan books: we list your title, sell it to readers and take payment by M-Pesa."],
  ["Merchandise", "Hoodies, bags, bottles, notebooks and pens marked with the Berille crest, for readers, churches and events."],
];
const PROCESS = ["Initiating", "Planning", "Executing", "Monitoring", "Delivery"];

export default function ServicesAbout() {
  return (
    <>
      <section id="about" className="mx-auto max-w-[1400px] px-5 lg:px-10 py-24 lg:py-32 grid lg:grid-cols-2 gap-14 items-center scroll-mt-28">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-4">About Berille</div>
          <h2 className="text-4xl lg:text-6xl text-primary font-semibold uppercase leading-[1.02]">We transform bold ideas into beautiful results</h2>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl">Our purpose is to help authors, churches and organisations reach their audiences through quality printing, publishing and merchandise. Our greatest emphasis is on quality and affordability. At Berille, you really are in control of your own project and we are your partner. We help you achieve your goal just how you dream it.</p>
          <ol className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {PROCESS.map((p, i) => <li key={p} className="font-heading italic text-2xl text-primary"><span className="font-mono not-italic text-xs text-accent-foreground/60 mr-1">{i + 1}</span>{p}</li>)}
          </ol>
        </div>
        <div className="relative mx-auto w-full max-w-[520px] aspect-square rounded-full overflow-hidden border border-primary/40 p-2">
          <img src="/merch/notebook-1.webp" alt="Berille notebooks with the engraved crest" className="w-full h-full object-cover rounded-full" />
        </div>
      </section>
      <section id="services" className="bg-secondary py-24 scroll-mt-28">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-3">Discover our services</div>
          <h2 className="text-4xl lg:text-6xl text-primary font-semibold">Our Services</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border">
            {SERVICES.map(([t, d]) => (
              <div key={t} className="bg-background p-8">
                <h3 className="text-3xl text-primary font-semibold">{t}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
