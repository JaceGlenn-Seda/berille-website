import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

const T = [
  ["Berille made me a true partner, not just a client.", "Elanor Akinyi", "Book Author"],
  ["Their disciplined partnership was key.", "Mark Asuluda", "Brand Strategist"],
  ["Berille felt like an extension of our team.", "Sarah Nyamweya", "Auditor"],
];

export default function Testimonials() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % T.length), 6000); return () => clearInterval(t); }, []);
  return (
    <section id="testimonials" className="py-24 lg:py-32 text-center px-5 scroll-mt-28">
      <div className="flex justify-center mb-8"><Logo /></div>
      <blockquote key={i} className="font-heading text-3xl lg:text-5xl text-primary max-w-4xl mx-auto leading-tight animate-in fade-in duration-700">“{T[i][0]}”</blockquote>
      <div className="mt-6 text-sm"><span className="font-semibold">{T[i][1]}</span> — {T[i][2]}</div>
      <div className="mt-8 flex justify-center gap-2">
        {T.map((_, n) => <button key={n} onClick={() => setI(n)} aria-label={`Testimonial ${n + 1}`} className={`h-1.5 rounded-full transition-all ${n === i ? "w-8 bg-primary" : "w-4 bg-primary/25"}`} />)}
      </div>
      <p className="mt-6 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Sample testimonials · real stories from Berille authors coming soon</p>
    </section>
  );
}
