import PublishWizard from "@/components/publish/PublishWizard";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { PublishHero, UploadArt, SellArt, IconNairobi, IconMpesa, IconRights, IconIsbn, IconCover, IconBookstore } from "@/components/illustrations/Art";

const FORMATS = [["Print Books", "Novels, memoirs, non-fiction"], ["Children's", "Colourful hardcover picture books"], ["Educational", "Textbooks and revision guides"], ["Journals", "Coil-bound notebooks and planners"], ["Magazines", "Saddle-stitched, full colour"], ["Yearbooks", "Schools and institutions"]];
const FAQ = [["Do I need an ISBN?", "Only if you want to sell through the bookstore or retailers. Tick “assign me an ISBN” in the form and we'll handle it."], ["What file should I upload?", "A PDF of your interior is best. Word documents also work and our team will prepare them for print."], ["How long does it take?", "It depends on your book and the number of copies. Our team confirms the timeline together with your printing quote."]];

const SELL = [
  { v: "store", t: "Sell on the Berille Bookstore", d: "The fastest way to reach readers. Your book is listed on berillepublishers.com and readers pay with M-Pesa.", cls: "bg-white text-foreground ring-1 ring-border", sub: "text-muted-foreground" },
  { v: "events", t: "Sell at your events", d: "Order author copies and sell them at your launch, your church or your conference, wherever your readers gather.", cls: "bg-primary text-white", sub: "text-white/75" },
  { v: "online", t: "Read Online", d: "Readers open a free sample in their browser and turn the pages like a real book. Paid reading passes are coming soon.", cls: "bg-[#E6ECF4] text-foreground", sub: "text-foreground/70" },
];
const PERKS = [
  [IconNairobi, "Printed in Nairobi", "Made at our Kirinyaga Road shop, ready to collect in town."],
  [IconMpesa, "Pay with M-Pesa", "Readers buy your book the way they already pay for everything."],
  [IconRights, "Your rights stay yours", "You always own your work. We print and sell it on your behalf."],
  [IconIsbn, "ISBN help", "We register your ISBN so bookshops and libraries can list your book."],
  [IconCover, "Cover design", "Upload your own cover, or let the Berille team design it."],
  [IconBookstore, "One home for your book", "Printing, publishing and selling, all handled by one team."],
];
const STEPS = [
  ["Submit", "Upload your manuscript and cover with the form on this page."],
  ["Review", "Our editors read your book and send you a printing quote."],
  ["Print", "Once you approve, we print, trim and bind your books in Nairobi."],
  ["Collect", "Pick up at 10 Kirinyaga Road, or ask us to deliver."],
];
const Kicker = ({ children, light }) => <div className={`text-[11px] font-medium uppercase tracking-[0.25em] ${light ? "text-accent" : "text-[#A8833E]"}`}>{children}</div>;

export default function Publish() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-[#E6ECF4] pt-16 lg:pt-20 overflow-hidden">
        <div className="mx-auto max-w-[1100px] px-5 text-center">
          <Kicker>Publish with Berille</Kicker>
          <h1 className="mt-4 text-5xl lg:text-7xl font-semibold text-primary leading-[1]">Make a Book</h1>
          <p className="mt-5 text-lg text-foreground/70 max-w-xl mx-auto">From manuscript to bookshelf. Send us your book, and we edit, print and help you sell it, right here in Nairobi.</p>
          <a href="#wizard" className="inline-block mt-8 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-medium">Start your book</a>
        </div>
        <PublishHero className="mt-6 w-full max-w-[1200px] mx-auto block" />
      </section>

      {/* Ways to sell */}
      <section className="mx-auto max-w-[1300px] px-5 lg:px-10 py-20 lg:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <Kicker>Reach your readers</Kicker>
          <h2 className="mt-3 text-4xl lg:text-5xl text-primary font-semibold">Ways to sell your book</h2>
          <p className="mt-3 text-muted-foreground">Pick one or use them all. We help you choose what fits your readers and your goals.</p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {SELL.map((c) => (
            <div key={c.v} className={`rounded-[28px] overflow-hidden flex flex-col shadow-[0_20px_50px_-30px_rgba(0,30,60,0.5)] ${c.cls}`}>
              <div className="p-8 pb-0">
                <h3 className="font-body text-2xl font-medium">{c.t}</h3>
                <p className={`mt-3 text-[15px] leading-relaxed ${c.sub}`}>{c.d}</p>
              </div>
              <SellArt variant={c.v} className="mt-auto w-full" />
            </div>
          ))}
        </div>
      </section>

      {/* Perks */}
      <section className="bg-secondary/70 py-20 lg:py-24">
        <div className="mx-auto max-w-[1100px] px-5 grid gap-y-14 gap-x-10 sm:grid-cols-2 lg:grid-cols-3 text-center">
          {PERKS.map(([I, t, d]) => (
            <div key={t} className="flex flex-col items-center">
              <I />
              <h3 className="mt-5 font-body text-2xl font-medium text-primary">{t}</h3>
              <p className="mt-2 text-muted-foreground max-w-xs">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="bg-[#0b1f36] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="text-center"><Kicker light>How it works</Kicker><h2 className="mt-3 text-4xl lg:text-5xl font-semibold">From manuscript to bookshelf</h2></div>
          <div className="relative mt-14 grid gap-6 md:grid-cols-4">
            <div className="hidden md:block absolute left-[8%] right-[8%] top-[118px] border-t border-dashed border-white/30" />
            {STEPS.map(([t, d], i) => (
              <div key={t} className="relative flex flex-col items-center">
                <div className="w-14 h-14 rounded-xl bg-[#0b1f36] border border-white/40 grid place-items-center font-body font-medium text-2xl text-accent">{i + 1}</div>
                <div className="-mt-1 w-full rounded-2xl overflow-hidden border border-primary/60">
                  <div className="bg-primary px-5 pt-6 pb-8 text-center"><div className="font-heading text-3xl font-semibold">{t}</div></div>
                  <div className="px-5 py-6 text-center text-[15px] text-white/80 bg-[#0b1f36]">{d}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-10 mx-auto max-w-2xl text-center text-sm text-white/60 border border-white/15 rounded-xl px-5 py-3">Timelines depend on your book and the number of copies. We confirm them together with your printing quote.</p>
        </div>
      </section>

      {/* Wizard */}
      <section id="wizard" className="bg-secondary/60 py-20 scroll-mt-6">
        <div className="mx-auto max-w-[1100px] px-5">
          <div className="grid lg:grid-cols-[1fr_440px] gap-10 items-center mb-10">
            <div>
              <Kicker>Start here</Kicker>
              <h2 className="mt-3 text-4xl lg:text-5xl text-primary font-semibold">Publish your book</h2>
              <p className="mt-3 text-muted-foreground max-w-md">Tell us about your book, choose a format and upload your files. Our team takes it from there.</p>
            </div>
            <UploadArt className="w-full max-w-[440px]" />
          </div>
          <div className="bg-card rounded-3xl border border-border p-6 lg:p-10"><PublishWizard /></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 py-20">
        <h2 className="text-4xl text-primary font-semibold mb-8">Product formats</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{FORMATS.map(([t, d]) => <div key={t} className="p-6 rounded-2xl border border-border bg-card"><h3 className="text-2xl text-primary font-semibold">{t}</h3><p className="text-sm text-muted-foreground mt-1">{d}</p></div>)}</div>
        <h2 className="text-4xl text-primary font-semibold mt-20 mb-6">Book creation FAQs</h2>
        <Accordion type="single" collapsible>{FAQ.map(([q, a], i) => <AccordionItem key={i} value={`f${i}`}><AccordionTrigger className="font-heading text-xl text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>)}</Accordion>
      </section>
    </div>
  );
}
