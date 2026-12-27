import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { IMG } from "@/lib/brand";
import StockPhoto from "@/components/StockPhoto";
import { Cta, Icon, SERVICES } from "@/components/landing/shared";

// The homepage: read, publish and print in photographs, the shelf of six services, then the invitation to join.
const CHAPTERS = [
  { photo: "reader", pos: "50% 80%", title: "Read", more: ["More about reading", "/reading"], text: "Buy Kenyan books in print, or open them in your browser. Your library stays with your account." },
  { photo: "citizen", title: "Publish", more: ["How publishing works", "/publishing"], text: "Send your manuscript and follow it from review to print. We register the ISBN and put it on the shelf." },
  { photo: "services", title: "Print", more: ["How printing works", "/printing"], text: "Price paper, stickers and banners in seconds, add Berille merch, and hear from us the moment it is ready." },
];

const MORE = {
  Read: ["Printed books by Kenyan authors", "Read online, page by page", "Your library stays in your account"],
  Publish: ["Send your manuscript from your account", "Follow it from review to print", "See your book on the Berille shelf"],
  Print: ["Paper, stickers and banners", "See the price before you order", "An email the moment it is ready"],
  Register: ["We apply for your ISBN", "Follow the request from your account", "Your book is ready to be sold"],
  Shop: ["Notebooks, bags and hoodies", "All with the Berille crest", "Ask for a price by email"],
  Track: ["Books, print jobs and merch", "Every order in one place", "Know when to come and collect"],
};
const TALL = ["lg:h-[330px]", "lg:h-[296px]", "lg:h-[348px]", "lg:h-[310px]", "lg:h-[336px]", "lg:h-[290px]"];
const Board = ({ className = "" }) => <div aria-hidden="true" className={`h-5 bg-gradient-to-b from-[#B98B4E] to-[#8C6230] shadow-[0_22px_30px_-14px_rgba(60,35,5,0.45)] ${className}`} />;

function Suite() {
  const [open, setOpen] = useState(null);
  const book = (s, i) => (
    <li key={s.name} className="flex items-end">
      <button type="button" data-book={s.name} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}
        className={`relative w-full h-[232px] ${TALL[i]} flex flex-col items-center px-3 pt-6 pb-5 text-center transition-transform duration-300 shadow-[14px_10px_26px_-10px_rgba(0,18,40,0.55)] ${open === i ? "-translate-y-5" : "hover:-translate-y-3"}`}
        style={{ background: `linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(0,0,0,.05) 4%, rgba(255,255,255,.16) 6%, rgba(0,0,0,.10) 9%, rgba(255,255,255,0) 14%), ${s.colour}`, color: s.ink }}>
        <span className="font-heading text-[1.7rem] lg:text-[2.1rem] font-semibold leading-none">{s.name}</span>
        <span className="mt-3 h-px w-10" style={{ background: s.ink, opacity: .5 }} />
        <Icon art={s.art} className="my-auto w-[84px] h-[84px] lg:w-[124px] lg:h-[124px] drop-shadow-[0_6px_10px_rgba(0,15,35,0.35)]" />
        <span className="text-[13px] lg:text-[14px] font-medium underline underline-offset-4 decoration-1">See what you get</span>
      </button>
    </li>
  );
  const detail = (cls) => open !== null && (
    <div className={`bg-[#FFFDF8] shadow-[0_24px_50px_-24px_rgba(0,18,40,0.45)] grid lg:grid-cols-[300px_1fr] ${cls}`}>
      <div className="flex items-center gap-4 lg:flex-col lg:justify-center px-6 py-5 lg:py-9" style={{ background: SERVICES[open].colour, color: SERVICES[open].ink }}>
        <Icon art={SERVICES[open].art} className="w-16 h-16 lg:w-28 lg:h-28" />
        <span className="font-heading text-4xl lg:text-5xl font-semibold leading-none">{SERVICES[open].name}</span>
      </div>
      <ul className="px-6 py-6 lg:px-12 lg:py-9 flex flex-col justify-center divide-y divide-[#003366]/10 text-left">
        {MORE[SERVICES[open].name].map((t) => <li key={t} className="py-3 lg:py-4 text-[17px] lg:text-xl text-primary">{t}</li>)}
      </ul>
    </div>
  );
  return (
    <section data-suite className="bg-[#F3E9D6] pt-20 pb-24 lg:pt-28 lg:pb-32">
      <div className="px-6 text-center">
        <h2 className="font-heading text-[2.7rem] lg:text-7xl font-semibold text-primary leading-[0.98]">Explore our suite of services</h2>
        <p className="mt-5 text-lg lg:text-2xl text-foreground/70"><span className="lg:hidden">Tap</span><span className="hidden lg:inline">Click</span> any book to see what you get.</p>
      </div>
      <div className="hidden lg:block mt-16">
        <ul className="mx-auto max-w-[1180px] px-8 grid grid-cols-6 gap-3 items-end">{SERVICES.map(book)}</ul>
        <Board />
        {detail("mx-auto mt-12 w-[1116px]")}
      </div>
      <div className="lg:hidden mt-12 space-y-10">
        {[0, 2, 4].map((k) => (
          <div key={k}><ul className="px-8 grid grid-cols-2 gap-4 items-end">{SERVICES.slice(k, k + 2).map((s, i) => book(s, k + i))}</ul><Board className="mx-3" />{open >= k && open < k + 2 && detail("mx-3 mt-6")}</div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="bg-white">
      <section className="relative isolate min-h-[82svh] lg:min-h-[88vh] flex items-center justify-center text-center text-white overflow-hidden bg-[#001a33]">
        <img src={IMG.hero} alt="Leather-bound book in a Nairobi library" className="absolute inset-0 -z-10 w-full h-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[#001a33]/45 lg:bg-transparent lg:bg-gradient-to-b lg:from-[#001a33]/80 lg:via-[#003366]/65 lg:to-[#001a33]/85" />
        <div className="px-6 py-24 max-w-4xl">
          <h1 className="font-heading italic font-semibold text-[#C9A55E] text-[clamp(3rem,8vw,6.5rem)] leading-[0.95] [text-shadow:0_2px_18px_rgba(0,15,35,0.6)] lg:[text-shadow:none]">Discipleship Through Literature</h1>
          <p className="mt-7 text-lg md:text-xl text-white/90 max-w-2xl mx-auto">Read, publish and print with Berille, all from one free account. Pay with M-Pesa or card.</p>
          <Cta dark centre className="mt-10" />
        </div>
      </section>
      {CHAPTERS.map((c, i) => (
        <section key={c.title} className="grid lg:grid-cols-2 items-stretch bg-white">
          <div className={`relative h-[62vw] lg:h-[620px] overflow-hidden bg-[#e9e4d8] ${i % 2 ? "lg:order-2" : ""}`}>
            <StockPhoto name={c.photo} sizes="(min-width:1024px) 50vw, 100vw" pos={c.pos} className="absolute inset-0 w-full h-full object-cover" />
          </div>
          <div className="flex flex-col justify-center px-6 lg:px-[7vw] py-12 lg:py-0">
            <h2 className="font-heading text-6xl lg:text-8xl font-semibold text-primary leading-none">{c.title}</h2>
            <p className="mt-5 lg:mt-7 text-lg lg:text-xl leading-relaxed text-foreground/70 max-w-md">{c.text}</p>
            <Link to={c.more[1]} className="group mt-6 self-start inline-flex items-center gap-2 text-lg font-medium text-primary underline underline-offset-[6px] decoration-[#C5A059] decoration-2">{c.more[0]} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>
        </section>
      ))}
      <Suite />
      <section className="relative isolate overflow-hidden bg-[#0d0b10] text-white">
        <picture>
          <source media="(min-width:1024px)" srcSet="/photos/wide-login.webp" />
          <img src="/photos/tall-begin.webp" alt="A smiling man in glasses holding an open book" loading="lazy" className="absolute inset-0 -z-10 w-full h-full object-cover object-bottom lg:object-[100%_38%]" />
        </picture>
        <div className="mx-auto max-w-[1240px] h-[186vw] max-h-[1100px] lg:h-[700px] px-6 lg:px-8 pt-16 lg:pt-0 flex flex-col justify-start lg:justify-center items-center lg:items-start text-center lg:text-left">
          <h2 className="font-heading italic text-5xl lg:text-[5.5rem] font-semibold leading-[1.02] text-[#E0BE77]">Begin your chapter.</h2>
          <Cta dark className="mt-8 lg:mt-10" />
        </div>
      </section>
    </div>
  );
}
