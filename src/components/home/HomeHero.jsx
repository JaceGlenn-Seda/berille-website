import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { IMG } from "@/lib/brand";

export default function HomeHero() {
  return (
    <section className="relative min-h-[88vh] flex items-center justify-center text-center text-white overflow-hidden">
      <img src={IMG.hero} alt="Leather-bound book in a Nairobi library" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#001a33]/80 via-[#003366]/65 to-[#001a33]/85" />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className="relative px-6 py-24 max-w-4xl">
        <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/70 mb-6">Berille Publishers · Nairobi</div>
        <h1 className="font-heading italic font-semibold text-[#C9A55E] text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95]">Discipleship Through Literature</h1>
        <p className="mt-7 text-lg md:text-xl text-white/90 max-w-2xl mx-auto">Publish, print and sell your book in Kenya, or read it online. Pay with M-Pesa.</p>
        <div className="mt-10 flex flex-wrap gap-4 justify-center">
          <Link to="/publish" className="h-13 px-8 py-3.5 rounded-full bg-white text-primary font-medium hover:bg-accent transition-colors">Publish Your Book</Link>
          <Link to="/bookstore" className="px-8 py-3.5 rounded-full border border-white/70 text-white font-medium hover:bg-white/10 transition-colors">Shop the Bookstore</Link>
        </div>
      </motion.div>
    </section>
  );
}
