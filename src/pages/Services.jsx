import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import JoinBand from "@/components/account/JoinBand";

const SERVICES = [
  ["write", "Publishing", "From manuscript to marketplace: editing, design, ISBN and distribution for lasting impact.", "/publish", "Start a submission"],
  ["printer", "Printing", "Quality offset and digital printing of books, magazines, journals, stickers, banners and corporate stationery.", "/pricing", "Price a print job"],
  ["isbn", "ISBN registration", "We register your ISBN with the National Library of Kenya so your book can be sold anywhere.", "/isbn-registration", "Request an ISBN"],
  ["books", "Bookstore & online reading", "A home for Kenyan books: we list your title, sell it in print and let readers read online.", "/bookstore", "Visit the bookstore"],
  ["merch", "Merchandise", "Hoodies, bags, bottles, notebooks and pens marked with the Berille crest.", "/merch", "Shop merch"],
];

export default function Services() {
  return (
    <div className="bg-[#FAF7F2]">
      <PageHeader kicker="Our services" title="Everything your book needs, under one roof." photo="services" />
      <section className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {SERVICES.map(([art, t, d, to, cta]) => (
          <div key={t} className="bg-white p-8 flex flex-col border border-[#ece6da]">
            <span className="w-28 h-28 rounded-full bg-[#F6EFDF] grid place-items-center"><img src={`/icons/${art}.webp`} alt="" loading="lazy" className="w-[88px] h-[88px] object-contain" /></span>
            <h2 className="mt-6 text-2xl font-medium text-primary">{t}</h2>
            <p className="mt-3 text-[15px] text-foreground/70 leading-relaxed flex-1">{d}</p>
            <Link to={to} className="mt-6 text-sm font-medium text-primary inline-flex items-center gap-2 hover:gap-3 transition-all">{cta} <ArrowRight className="w-4 h-4" /></Link>
          </div>
        ))}
      </section>
      <JoinBand />
    </div>
  );
}
