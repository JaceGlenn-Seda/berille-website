import StockPhoto, { PhotoCredit } from "@/components/StockPhoto";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { isReturning } from "@/lib/returning";
import { useAuth } from "@/lib/AuthContext";

// Full-width hero on a real photo: who Berille is, and one clear next step.
export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="relative overflow-hidden bg-[#001f3f] text-white">
      <StockPhoto name="homeHero" eager className="absolute top-0 right-0 h-[56%] lg:h-full w-full lg:w-[70%] object-cover [mask-image:linear-gradient(180deg,#000_45%,transparent)] lg:[mask-image:linear-gradient(90deg,transparent,#000_38%)]" />
      <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#001f3f] via-[#001f3f]/45 to-transparent" />
      <div className="relative mx-auto max-w-[1200px] px-5 lg:px-10 min-h-[88vh] lg:min-h-[78vh] pt-[40vh] pb-16 lg:py-24 flex flex-col justify-end lg:justify-center">
        <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/70">Berille Publishers · Nairobi</div>
        <h1 className="mt-6 font-heading italic font-semibold text-[#C9A55E] text-[clamp(3rem,7.5vw,6.5rem)] leading-[0.95] max-w-3xl">Discipleship Through Literature</h1>
        <p className="mt-7 text-lg md:text-xl text-white/85 max-w-xl">Read, publish and print with Berille, all from one free account. Pay with M-Pesa or card.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          {isAuthenticated ? (
            <Link to="/account" className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f]">Go to my account <ArrowRight className="w-4 h-4" /></Link>
          ) : (
            <Link to={isReturning() ? "/login" : "/register"} className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f]">{isReturning() ? "Log in to your account" : "Create your free account"} <ArrowRight className="w-4 h-4" /></Link>
          )}
          <Link to="/bookstore" className="px-8 py-3.5 rounded-full border border-white/50 text-white font-medium hover:bg-white/10 transition-colors">Browse the bookstore</Link>
        </div>
      </div>
      <PhotoCredit name="homeHero" className="absolute right-4 bottom-3 z-10" />
    </section>
  );
}
