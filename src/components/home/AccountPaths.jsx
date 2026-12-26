import StockPhoto from "@/components/StockPhoto";
import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCOUNT_TYPES } from "@/lib/profiles";

const GO = { reader: ["/bookstore", "Browse books"], author: ["/publish", "Start a submission"], print: ["/pricing", "Price a print job"] };

// The heart of the homepage: one account, three kinds of customer, each with its own way in.
export default function AccountPaths() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="bg-[#EEF2F8]">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 lg:py-24">
        <div className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#A8833E]">One account</div>
        <h2 className="mt-3 font-heading text-4xl lg:text-5xl font-semibold text-primary max-w-3xl leading-tight">One account for reading, publishing and ordering with Berille.</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {ACCOUNT_TYPES.map((a) => (
            <div key={a.id} className="group relative bg-white flex flex-col shadow-[0_20px_50px_-30px_rgba(0,30,60,0.45)] overflow-hidden">
              <div className="relative h-52 overflow-hidden bg-[#eeece8]">
                <StockPhoto name={a.id} sizes="(min-width:768px) 400px, 100vw" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/45 to-primary/5" />
                <span className="absolute top-0 right-0 w-10 h-10 bg-accent" style={{ clipPath: "polygon(0 0,100% 0,100% 100%)" }} />
              </div>
              <span className="relative z-10 -mt-16 ml-7 w-32 h-32 rounded-full bg-[#FBF5E8] ring-[6px] ring-white grid place-items-center">
                <img src={a.art} alt="" loading="lazy" className="w-[104px] h-[104px] object-contain transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-2" />
              </span>
              <div className="p-8 pt-5 flex flex-col flex-1">
              <div className=" text-[11px] uppercase tracking-[0.2em] text-foreground/50">For {a.label.toLowerCase()}s</div>
              <h3 className="mt-2 text-2xl font-medium text-primary">{a.title}</h3>
              <p className="mt-3 text-[15px] text-foreground/70 leading-relaxed">{a.desc}</p>
              <ul className="mt-5 space-y-2 text-[14px] text-foreground/75 flex-1">
                {a.perks.map((p) => <li key={p} className="flex gap-2"><Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />{p}</li>)}
              </ul>
              {isAuthenticated ? (
                <Link to={GO[a.id][0]} className="mt-7 h-11 px-5 self-start rounded-full border border-primary text-primary text-sm font-medium inline-flex items-center gap-2 hover:bg-primary hover:text-white transition-colors">{GO[a.id][1]} <ArrowRight className="w-4 h-4" /></Link>
              ) : (
                <Link to={`/register?as=${a.id}`} className="mt-7 h-11 px-5 self-start rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-primary/90">Join as {a.id === "author" ? "an author" : a.id === "print" ? "a print client" : "a reader"} <ArrowRight className="w-4 h-4" /></Link>
              )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
