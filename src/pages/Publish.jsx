import { Ruler, FileText, Palette } from "lucide-react";
import PublishWizard from "@/components/publish/PublishWizard";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { IMG } from "@/lib/brand";

const FORMATS = [["Print Books", "Novels, memoirs, non-fiction"], ["Children's", "Colourful hardcover picture books"], ["Educational", "Textbooks and revision guides"], ["Journals", "Coil-bound notebooks and planners"], ["Magazines", "Saddle-stitched, full colour"], ["Yearbooks", "Schools and institutions"]];
const FAQ = [["Do I need an ISBN?", "Only if you want to sell through the bookstore or retailers. Tick “assign me an ISBN” in the wizard and we'll handle it."], ["What file should I upload?", "A PDF of your interior is best. Word documents also work and our team will prepare them for print."], ["How long does it take?", "Review takes 2–3 working days. Printing and delivery usually follow within a week."]];

export default function Publish() {
  return (
    <div>
      <section className="relative h-[55vh] min-h-[380px] grid place-items-center text-center text-white overflow-hidden">
        <img src={IMG.print} alt="Printing press" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#001a33]/70" />
        <h1 className="relative text-6xl lg:text-8xl font-semibold">Make a Book</h1>
      </section>
      <section className="mx-auto max-w-[1100px] px-5 py-20 grid md:grid-cols-3 gap-8">
        {[[Ruler, "Choose Size & Binding", "Pick the format that fits your story."], [FileText, "Create Interior PDF", "Upload your manuscript as PDF or Word."], [Palette, "Design Your Cover", "Upload yours or let Berille design it."]].map(([I, t, d], n) => (
          <div key={t}><I className="w-8 h-8 text-primary" /><h3 className="mt-4 text-2xl text-primary font-semibold">{n + 1}. {t}</h3><p className="text-muted-foreground mt-1">{d}</p></div>
        ))}
      </section>
      <section id="wizard" className="bg-secondary/60 py-20">
        <div className="mx-auto max-w-[1100px] px-5">
          <h2 className="text-4xl lg:text-5xl text-primary font-semibold mb-10">Publish your book</h2>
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
