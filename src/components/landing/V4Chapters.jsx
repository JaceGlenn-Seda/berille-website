import StockPhoto from "@/components/StockPhoto";
import { Cta } from "./shared";

// 4 · Three chapters: a quiet opening page, then read, publish and print told in large photographs.
const CHAPTERS = [
  { photo: "reader", pos: "50% 80%", title: "Read", text: "Buy Kenyan books in print, or open them in your browser. Your library stays with your account.", tone: "bg-white" },
  { photo: "citizen", title: "Publish", text: "Send your manuscript and follow it from review to print. We register the ISBN and put it on the shelf.", tone: "bg-white" },
  { photo: "services", title: "Print", text: "Price paper, stickers and banners in seconds, add Berille merch, and hear from us the moment it is ready.", tone: "bg-white" },
];

export default function V4Chapters() {
  return (
    <div className="bg-white">
      <section className="px-6 pt-20 pb-20 lg:pt-32 lg:pb-32 text-center">
        <h1 className="mx-auto max-w-[1100px] font-heading font-semibold text-primary text-[clamp(3.1rem,9vw,8.4rem)] leading-[0.9] tracking-[-0.01em]">Discipleship Through Literature</h1>
        <p className="mt-8 text-lg lg:text-2xl text-foreground/70">One free account to read, publish and print.</p>
        <Cta centre className="mt-10" />
      </section>
      {CHAPTERS.map((c, i) => (
        <section key={c.title} className={`grid lg:grid-cols-2 items-stretch ${c.tone}`}>
          <div className={`relative h-[62vw] lg:h-[620px] overflow-hidden bg-[#e9e4d8] ${i % 2 ? "lg:order-2" : ""}`}>
            <StockPhoto name={c.photo} sizes="(min-width:1024px) 50vw, 100vw" pos={c.pos} className="absolute inset-0 w-full h-full object-cover" />
          </div>
          <div className="flex flex-col justify-center px-6 lg:px-[7vw] py-12 lg:py-0">
            <h2 className="font-heading text-6xl lg:text-8xl font-semibold text-primary leading-none">{c.title}</h2>
            <p className="mt-5 lg:mt-7 text-lg lg:text-xl leading-relaxed text-foreground/70 max-w-md">{c.text}</p>
          </div>
        </section>
      ))}
      <section className="bg-primary text-white px-6 py-24 lg:py-32 text-center">
        <h2 className="font-heading italic text-5xl lg:text-7xl font-semibold text-[#D9B56A]">Begin your chapter.</h2>
        <Cta dark centre className="mt-10" />
      </section>
    </div>
  );
}
