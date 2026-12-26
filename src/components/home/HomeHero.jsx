import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { isReturning } from "@/lib/returning";
import { useAuth } from "@/lib/AuthContext";

// Full-width hero on a real Berille studio photo: who Berille is, and one clear next step.
export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="relative overflow-hidden bg-[#001a33] text-white">
      <img src="/merch/notebook-2.webp" alt="An open Berille notebook with the embossed crest" className="absolute inset-0 w-full h-full object-cover object-[70%_center] opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#001a33] via-[#001a33]/85 to-[#001a33]/10" />
      <div className="relative mx-auto max-w-[1200px] px-5 lg:px-10 min-h-[78vh] py-24 flex flex-col justify-center">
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
    </section>
  );
}
