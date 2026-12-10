import { Link } from "react-router-dom";
import { BookOpen, PenLine, Package, MessageCircle, ArrowRight } from "lucide-react";
import { WHATSAPP } from "@/lib/brand";

// Full-width, immersive "coming soon" page for reader and author accounts.
const FEATURES = [
  [BookOpen, "For readers", "Your library", "Every book you buy and every reading pass in one place, ready to open on any device."],
  [PenLine, "For authors", "Your author dashboard", "Follow your book from submission to print, and see your copies sold and earnings as they come in."],
  [Package, "For everyone", "Your orders", "Track print jobs, merch and book orders, and get notified the moment they are ready to collect."],
];
const STEPS = [
  ["01", "Sign up", "Create your account with your email."],
  ["02", "Pick your path", "Reader, author, or both."],
  ["03", "Everything in one place", "Books, orders and sales, together."],
  ["04", "Pay with M-Pesa", "Checkout the way you already pay."],
];

export default function AccountSoon() {
  return (
    <div className="font-body">
      {/* Hero: a calm, full-width photo of an open Berille notebook */}
      <section className="relative overflow-hidden bg-[#001a33] text-white">
        <img src="/merch/notebook-2.webp" alt="An open Berille notebook" className="absolute inset-0 w-full h-full object-cover object-[70%_center] opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#001a33] via-[#001a33]/85 to-[#001a33]/10" />
        <div className="relative mx-auto max-w-[1200px] px-5 lg:px-10 min-h-[62vh] py-20 flex flex-col justify-center">
          {/* Loading-bar "Coming soon" in Berille gold */}
          <div className="self-start mb-2" role="status" aria-label="Coming soon">
            <div className="relative flex items-center h-14 sm:h-16 w-[300px] sm:w-[380px] rounded-full border-[3px] border-accent p-[5px]">
              <div className="loadbar-fill h-full rounded-full bg-accent flex items-center justify-center overflow-hidden">
                <span className="font-body font-semibold uppercase tracking-[0.08em] text-primary text-lg sm:text-xl whitespace-nowrap px-4">Coming</span>
              </div>
              <span className="ml-3 font-body font-semibold uppercase tracking-[0.08em] text-accent text-lg sm:text-xl whitespace-nowrap">
                Soon<span className="loadbar-dot">.</span><span className="loadbar-dot [animation-delay:0.2s]">.</span><span className="loadbar-dot [animation-delay:0.4s]">.</span>
              </span>
            </div>
          </div>
          <h1 className="mt-6 font-heading text-5xl lg:text-7xl font-semibold leading-[1] max-w-2xl">A new chapter is being written.</h1>
          <p className="mt-6 text-lg text-white/75 leading-relaxed max-w-xl">Berille accounts are on their way: your books, your orders and your book sales, all in one place.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/bookstore" className="h-12 px-7 rounded-full bg-accent text-accent-foreground font-medium inline-flex items-center gap-2">Browse the bookstore <ArrowRight className="w-4 h-4" /></Link>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="h-12 px-6 rounded-full border border-white/30 font-medium inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" /> WhatsApp us</a>
          </div>
        </div>
      </section>

      {/* What's coming */}
      <section className="bg-[#EEF2F8]">
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 lg:py-24">
          <div className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#A8833E]">What's coming</div>
          <h2 className="mt-3 font-heading text-4xl lg:text-5xl font-semibold text-primary max-w-3xl leading-tight">One account for reading, publishing and ordering with Berille.</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {FEATURES.map(([I, k, t, d]) => (
              <div key={t} className="relative bg-white p-8 shadow-[0_20px_50px_-30px_rgba(0,30,60,0.45)]">
                <span className="absolute top-0 right-0 w-10 h-10 bg-accent" style={{ clipPath: "polygon(0 0,100% 0,100% 100%)" }} />
                <I className="w-8 h-8 text-primary" />
                <div className="mt-8 text-[11px] uppercase tracking-[0.2em] text-foreground/50">{k}</div>
                <h3 className="mt-2 text-2xl font-medium text-primary">{t}</h3>
                <p className="mt-3 text-[15px] text-foreground/70 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it will work */}
      <section className="bg-primary text-white">
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 lg:py-24 grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-heading text-4xl lg:text-5xl font-semibold leading-tight">Simple from the first click.</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            {STEPS.map(([n, t, d]) => (
              <div key={n}>
                <div className="w-10 h-10 bg-accent text-primary grid place-items-center font-medium">{n}</div>
                <h3 className="mt-4 text-xl font-medium">{t}</h3>
                <p className="mt-1 text-white/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#FAF7F2]">
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-3xl lg:text-4xl font-semibold text-primary">Want to know the moment it launches?</h2>
            <p className="mt-2 text-foreground/70">Message us on WhatsApp and we'll tell you as soon as accounts go live.</p>
          </div>
          <a href={`${WHATSAPP}?text=${encodeURIComponent("Hello Berille, please let me know when accounts launch.")}`} target="_blank" rel="noreferrer" className="h-14 px-8 rounded-full bg-primary text-white font-medium inline-flex items-center gap-2 self-start md:self-auto"><MessageCircle className="w-4 h-4" /> Notify me</a>
        </div>
      </section>
    </div>
  );
}
