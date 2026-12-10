import { Upload, Printer, TrendingUp } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/brand";

const STEPS = [
  { i: Upload, t: "Upload", d: "Send us your manuscript and cover, or let Berille design the cover for you.", img: IMG.desk },
  { i: Printer, t: "We Print & Publish", d: "Quality printing in Nairobi, on demand, with an optional ISBN and online edition.", img: IMG.print },
  { i: TrendingUp, t: "You Sell & Earn", d: "Sell in our bookstore and read online. Earn on every copy sold, paid to M-Pesa.", img: IMG.shop },
];

export default function HowItWorks() {
  return (
    <section className="bg-secondary py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        <div className="max-w-2xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent-foreground/60 mb-4">From manuscript to marketplace</div>
          <h2 className="text-4xl lg:text-6xl text-primary font-semibold leading-[1.02]">How Does Berille Work?</h2>
        </div>
        <div className="mt-14 grid md:grid-cols-3 gap-8 lg:gap-10">
          {STEPS.map((s, n) => (
            <div key={s.t}>
              <div className="group relative overflow-hidden rounded-[1.75rem]">
                <Image src={s.img} alt={s.t} className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#001a33]/90 via-[#001a33]/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex items-start gap-3">
                  <span className="w-10 h-10 shrink-0 rounded-full bg-white/15 backdrop-blur grid place-items-center">
                    <s.i className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">0{n + 1}</div>
                    <h3 className="text-2xl font-semibold leading-tight">{s.t}</h3>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
