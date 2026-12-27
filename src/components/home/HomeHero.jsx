import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isReturning } from "@/lib/returning";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { IMG } from "@/lib/brand";

export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="relative min-h-[88vh] flex items-center justify-center text-center text-white overflow-hidden">
      <img src={IMG.hero} alt="Leather-bound book in a Nairobi library" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[#001a33]/45 lg:bg-transparent lg:bg-gradient-to-b lg:from-[#001a33]/80 lg:via-[#003366]/65 lg:to-[#001a33]/85" />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className="relative px-6 py-24 max-w-4xl">
        <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/70 mb-6">Berille Publishers</div>
        <h1 className="font-heading italic font-semibold text-[#C9A55E] text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] [text-shadow:0_2px_18px_rgba(0,15,35,0.6)] lg:[text-shadow:none]">Discipleship Through Literature</h1>
        <p className="mt-7 text-lg md:text-xl text-white/90 max-w-2xl mx-auto">Read, publish and print with Berille, all from one free account. Pay with M-Pesa or card.</p>
        <div className="mt-10 flex flex-wrap gap-4 justify-center">
          {isAuthenticated ? (
            <Link to="/account" className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f] transition-colors">Go to my account <ArrowRight className="w-4 h-4" /></Link>
          ) : (
            <Link to={isReturning() ? "/login" : "/register"} className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f] transition-colors">{isReturning() ? "Log in to your account" : "Create your free account"} <ArrowRight className="w-4 h-4" /></Link>
          )}
          <Link to="/bookstore" className="px-8 py-3.5 rounded-full border border-white/70 text-white font-medium hover:bg-white/10 transition-colors">Browse the bookstore</Link>
        </div>
      </motion.div>
    </section>
  );
}
