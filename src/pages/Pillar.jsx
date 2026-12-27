import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Cta } from "@/components/landing/shared";
import Showcase from "@/components/pillar/Showcase";
import { PILLARS, SITE, jsonLd } from "@/lib/pillars";

const Scene = ({ name, eager }) => (
  <picture>
    <source media="(min-width:1024px)" srcSet={`/photos/${name}.webp`} />
    <img src={`/photos/${name}-tall.webp`} alt="" loading={eager ? "eager" : "lazy"} className="absolute inset-0 -z-10 w-full h-full object-cover object-bottom lg:object-center" />
  </picture>
);

function useSeo(p) {
  useEffect(() => {
    const title = document.title, d = document.querySelector('meta[name="description"]'), was = d?.content;
    document.title = p.seoTitle; if (d) d.content = p.seoText;
    let c = document.querySelector('link[rel="canonical"]'); const own = !c, href = c?.href;
    if (own) { c = document.createElement("link"); c.rel = "canonical"; document.head.append(c); }
    c.href = SITE + p.path;
    let s = document.getElementById("page-ld"); if (!s) { s = document.createElement("script"); s.id = "page-ld"; s.type = "application/ld+json"; document.head.append(s); }
    s.textContent = JSON.stringify(jsonLd(p));
    return () => { document.title = title === p.seoTitle ? HOME_TITLE : title; if (d) d.content = was === p.seoText ? HOME_TEXT : was; if (own || href === SITE + p.path) c.remove(); s.remove(); };
  }, [p]);
}
const HOME_TITLE = "Berille Publishers | Discipleship Through Literature";
const HOME_TEXT = "Publish, print and sell your book in Kenya, or read online. Berille Publishers, Nairobi. Pay with M-Pesa.";

// One page each for reading, publishing and printing: the promise, the facts, the proof, the steps, the questions.
export default function Pillar({ id }) {
  const p = PILLARS[id];
  useSeo(p);
  const cta = { join: p.join, member: p.member };
  const right = p.band.side === "right";
  return (
    <div className="bg-white">
      <section className="relative isolate overflow-hidden text-white" style={{ background: p.ink }}>
        <Scene name={p.scene} eager />
        <div className="mx-auto max-w-[1240px] h-[182vw] max-h-[1050px] lg:h-[660px] px-6 lg:px-8 pt-14 lg:pt-0 lg:pb-16 flex flex-col lg:justify-center">
          <p className="text-[#E0BE77] font-heading italic text-2xl lg:text-3xl font-semibold">{p.name}</p>
          <h1 className="mt-3 max-w-[620px] font-heading text-[clamp(2.7rem,5.4vw,5rem)] font-semibold leading-[0.98]">{p.title}</h1>
          <p className="mt-5 max-w-[470px] text-[17px] lg:text-xl leading-relaxed text-white/85">{p.text}</p>
        </div>
      </section>

      <div data-facts className="relative z-20 px-4 -mt-14 lg:sticky lg:top-[84px] lg:-mt-16">
        <div className="mx-auto max-w-[1180px] bg-[#FBF5E8] shadow-[0_24px_50px_-24px_rgba(0,18,40,0.5)] px-6 py-6 lg:px-8 lg:py-5 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:flex lg:flex-1 lg:justify-between lg:gap-6">
            {p.facts.map(([k, v]) => <div key={k}><dt className="text-[13px] text-foreground/60">{k}</dt><dd className="mt-0.5 font-medium text-primary leading-snug">{v}</dd></div>)}
          </dl>
          <Cta note={false} {...cta} className="mt-6 lg:mt-0 shrink-0 [&>a]:w-full lg:[&>a]:w-auto lg:[&>a]:h-12 lg:[&>a]:px-6 lg:[&>a]:text-base" />
        </div>
      </div>

      <Showcase name={p.name} />

      <section className="relative isolate overflow-hidden text-white" style={{ background: p.band.ink }}>
        <Scene name={`${p.scene}-band`} />
        <div className="mx-auto max-w-[1240px] h-[178vw] max-h-[1000px] lg:h-[620px] px-6 lg:px-8 pt-14 lg:pt-0 flex flex-col lg:justify-center">
          <div className={`max-w-[560px] ${right ? "lg:ml-auto" : ""}`}>
            <h2 className={`font-heading text-[2.8rem] lg:text-[4.4rem] font-semibold leading-[1] text-[#E0BE77] ${right ? "italic" : ""}`}>{p.band.line}</h2>
            <p className="mt-6 text-[17px] lg:text-xl leading-relaxed text-white/85">{p.band.text}</p>
          </div>
        </div>
      </section>

      <section className="bg-[#F3E9D6]">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-20 items-start">
          <h2 className="font-heading text-[2.6rem] lg:text-6xl font-semibold text-primary leading-[1]">{p.stepsTitle}</h2>
          <Accordion type="single" collapsible defaultValue="s0" className="bg-[#FFFDF8] px-6 lg:px-9">
            {p.steps.map(([t, d, get], i) => (
              <AccordionItem key={t} value={`s${i}`} className="border-primary/15 last:border-0">
                <AccordionTrigger className="py-6 text-left font-heading text-2xl lg:text-[1.75rem] font-semibold text-primary hover:no-underline"><span className="flex gap-4"><span className="text-[#A67C2E]">{i + 1}</span>{t}</span></AccordionTrigger>
                <AccordionContent className="pb-7 lg:pl-8">
                  <p className="text-[17px] leading-relaxed text-foreground/75">{d}</p>
                  <div className="mt-5 bg-[#F3E9D6] px-5 py-4"><span className="block text-[13px] text-foreground/60">What you get</span><span className="block mt-0.5 text-[17px] font-medium text-primary">{get}</span></div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-20 items-start">
        <h2 className="font-heading text-[2.6rem] lg:text-6xl font-semibold text-primary leading-[1]">Good questions</h2>
        <Accordion type="single" collapsible className="border-t border-primary/15">
          {p.faq.map(([q, a], i) => (
            <AccordionItem key={q} value={`q${i}`} className="border-primary/15">
              <AccordionTrigger className="py-6 text-left text-lg lg:text-xl font-medium text-primary hover:no-underline">{q}</AccordionTrigger>
              <AccordionContent className="pb-6 text-[17px] leading-relaxed text-foreground/75">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="bg-primary text-white text-center px-6 py-20 lg:py-28 mb-6">
        <h2 className="font-heading italic text-5xl lg:text-7xl font-semibold text-[#E0BE77] leading-[1.02]">{p.close}</h2>
        <Cta dark centre {...cta} className="mt-9" />
        <Link to={p.more[1]} className="mt-6 inline-flex items-center gap-2 text-white/85 underline underline-offset-4 hover:text-white">{p.more[0]} <ArrowRight className="w-4 h-4" /></Link>
      </section>
    </div>
  );
}
