import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

// Calm, image-free hero: who Berille is, and one clear next step.
export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="relative overflow-hidden bg-primary text-white">
      <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)", backgroundSize: "28px 28px" }} aria-hidden="true" />
      <div className="relative mx-auto max-w-[1200px] px-5 lg:px-10 py-24 lg:py-32 text-center">
        <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/65">Berille Publishers · Nairobi</div>
        <h1 className="mt-6 font-heading italic font-semibold text-[#C9A55E] text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95]">Discipleship Through Literature</h1>
        <p className="mt-7 text-lg md:text-xl text-white/85 max-w-2xl mx-auto">Read, publish and print with Berille, all from one free account. Pay with M-Pesa or card.</p>
        <div className="mt-10 flex flex-wrap gap-3 justify-center">
          {isAuthenticated ? (
            <Link to="/account" className="h-13 px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f]">Go to my account <ArrowRight className="w-4 h-4" /></Link>
          ) : (
            <Link to="/register" className="h-13 px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f]">Create your free account <ArrowRight className="w-4 h-4" /></Link>
          )}
          <Link to="/bookstore" className="px-8 py-3.5 rounded-full border border-white/50 text-white font-medium hover:bg-white/10 transition-colors">Browse the bookstore</Link>
        </div>
      </div>
    </section>
  );
}
