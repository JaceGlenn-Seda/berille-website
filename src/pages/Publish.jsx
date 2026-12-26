import StockPhoto from "@/components/StockPhoto";
import { Ruler, FileText, Palette } from "lucide-react";
import PublishWizard from "@/components/publish/PublishWizard";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

const FORMATS = [["Print Books", "Novels, memoirs, non-fiction"], ["Children's", "Colourful hardcover picture books"], ["Educational", "Textbooks and revision guides"], ["Journals", "Coil-bound notebooks and planners"], ["Magazines", "Saddle-stitched, full colour"], ["Yearbooks", "Schools and institutions"]];
const FAQ = [["Do I need an ISBN?", "Only if you want to sell through the bookstore or retailers. Tick “assign me an ISBN” in the wizard and we'll handle it."], ["What file should I upload?", "A PDF of your interior is best. Word documents also work and our team will prepare them for print."], ["How long does it take?", "Review takes 2–3 working days. Printing and delivery usually follow within a week."]];

export default function Publish() {
  const { isAuthenticated } = useAuth();
  return (
    <div>
      <section className="relative h-[42vh] min-h-[320px] grid place-items-center text-center text-white overflow-hidden bg-primary">
        <video className="absolute inset-0 w-full h-full object-cover motion-reduce:hidden" src="/video/make-a-book.mp4" poster="/video/make-a-book.jpg" autoPlay muted loop playsInline aria-hidden="true" />
        <img src="/video/make-a-book.jpg" alt="" className="absolute inset-0 w-full h-full object-cover hidden motion-reduce:block" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#001a33]/55 via-[#003366]/40 to-[#001a33]/75" />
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
          {isAuthenticated ? (
            <div className="bg-card rounded-3xl border border-border p-6 lg:p-10"><PublishWizard /></div>
          ) : (
            <div className="relative overflow-hidden bg-primary text-white rounded-3xl p-8 lg:p-12 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
              <StockPhoto name="citizen" decorative sizes="1100px" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/85 to-primary/55" />
              <div className="relative">
                <div className="text-[11px] uppercase tracking-[0.25em] text-accent">Free author account</div>
                <h3 className="mt-3 font-heading text-4xl font-semibold leading-tight">Your book, your dashboard.</h3>
                <p className="mt-3 text-white/80">Create a free author account to submit your manuscript, follow it from review to print, and see your copies sold.</p>
              </div>
              <div className="relative flex flex-col gap-3">
                <Link to="/register?as=author&returnTo=%2Fpublish%23wizard" className="h-12 rounded-full bg-accent text-primary font-medium grid place-items-center">Create free author account</Link>
                <Link to="/login?returnTo=%2Fpublish%23wizard" className="h-12 rounded-full border border-white/40 font-medium grid place-items-center">I already have an account</Link>
              </div>
            </div>
          )}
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
