import { Check, BookOpen, Package, PenLine, Printer, BadgeCheck, ShoppingBag } from "lucide-react";
import { useBooks } from "@/lib/useBooks";
import BookCover from "@/components/BookCover";
import { Cta, Icon } from "./shared";

// 5 · Your account, shown: visitors see what they get. The panel is a labelled sample, not live data.
const SIDE = [[BookOpen, "My library", 1], [PenLine, "My books"], [Printer, "Print quotes"], [BadgeCheck, "ISBN"], [ShoppingBag, "Merch"], [Package, "Orders"]];
const Tile = ({ art, title, line, done }) => (
  <div className="flex items-center gap-4 bg-white p-4 lg:p-5">
    <Icon art={art} className="w-14 h-14 lg:w-16 lg:h-16 shrink-0" />
    <div><div className="font-medium text-primary">{title}</div><div className={`mt-0.5 text-sm flex items-center gap-1.5 ${done ? "text-[#1F7A3F]" : "text-foreground/60"}`}>{done && <Check className="w-4 h-4" />}{line}</div></div>
  </div>
);

export default function V5Account() {
  const { data: books = [] } = useBooks();
  const shelf = books.filter((b) => b.featured).slice(0, 5);
  return (
    <div className="bg-white">
      <section className="relative bg-primary text-white overflow-hidden">
        <div className="px-6 pt-16 lg:pt-24 pb-[210px] lg:pb-[300px] text-center">
          <h1 className="mx-auto font-heading italic font-semibold text-[#D9B56A] text-[clamp(2.9rem,7vw,6.2rem)] leading-[0.95] max-w-4xl">Discipleship Through Literature</h1>
          <p className="mt-6 text-lg lg:text-xl text-white/85 max-w-lg mx-auto">Your books, manuscripts, print jobs and orders, together in one free account.</p>
          <Cta dark centre className="mt-9" />
        </div>
      </section>
      <section className="px-4 lg:px-8 -mt-[160px] lg:-mt-[240px] relative" aria-label="A sample Berille account">
        <div aria-hidden="true" className="pointer-events-none select-none mx-auto max-w-[1080px] bg-[#F6F1E6] shadow-[0_50px_110px_-40px_rgba(0,25,60,0.6)] border border-[#e6dcc6] grid lg:grid-cols-[220px_1fr]">
          <div className="hidden lg:flex flex-col bg-white border-r border-[#ece3d0] py-7">
            <img src="/berille-logo-navy-sm.png" alt="" className="h-10 w-auto self-start ml-6 mb-7" />
            {SIDE.map(([I, t, on]) => <div key={t} className={`flex items-center gap-3 px-6 py-3 text-[15px] ${on ? "bg-[#EEF2F8] text-primary font-medium border-l-[3px] border-accent !pl-[21px]" : "text-foreground/70"}`}><I className="w-[18px] h-[18px]" />{t}</div>)}
          </div>
          <div className="p-5 lg:p-9">
            <div className="flex items-baseline justify-between gap-4"><div className="font-heading text-3xl lg:text-4xl font-semibold text-primary">Hello, Grace</div><span className="text-[13px] text-foreground/50">Sample account</span></div>
            <div className="mt-6 grid grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">{shelf.map((b, i) => <BookCover key={b.id} book={b} className={`!shadow-[0_12px_22px_-10px_rgba(0,20,50,0.5)] [&_.font-heading]:!text-[13px] lg:[&_.font-heading]:!text-[17px] ${i > 2 ? "hidden lg:flex" : ""}`} />)}</div>
            <div className="mt-6 grid sm:grid-cols-2 gap-3 lg:gap-4">
              <Tile art="write" title="Your manuscript" line="In review with our editors" />
              <Tile art="printer" title="Banner quote" line="Sent to your email" done />
              <Tile art="isbn" title="ISBN registration" line="With the national agency" />
              <Tile art="parcel" title="Notebook order" line="Ready to collect" done />
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1080px] px-6 py-24 lg:py-28 grid md:grid-cols-3 gap-12 lg:gap-16">
        {[["books", "For readers", "Buy in print or read online. Every book stays in your library."], ["write", "For authors", "Manuscript, ISBN, printing and sales, followed from one page."], ["printer", "For printing", "Quotes, merch and orders, with an email when they are ready."]].map(([a, t, d]) => (
          <div key={t}><Icon art={a} className="w-24 h-24" /><h2 className="mt-5 font-heading text-3xl font-semibold text-primary">{t}</h2><p className="mt-2 text-[17px] text-foreground/70">{d}</p></div>
        ))}
      </section>
      <section className="bg-[#EFD9A8] px-6 py-16 lg:py-20">
        <div className="mx-auto max-w-[1080px] flex flex-col lg:flex-row lg:items-center justify-between gap-8"><h2 className="font-heading text-4xl lg:text-5xl font-semibold text-primary leading-tight">Open yours today.</h2><Cta note={false} /></div>
      </section>
    </div>
  );
}
