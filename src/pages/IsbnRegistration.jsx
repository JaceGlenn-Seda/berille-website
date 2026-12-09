import { Link } from "react-router-dom";
import { BookMarked, FileCheck2, BadgeCheck } from "lucide-react";
import IsbnForm from "@/components/isbn/IsbnForm";

const STEPS = [
  { icon: FileCheck2, title: "Send us your book details", text: "Title, page count and a short description are enough to start." },
  { icon: BookMarked, title: "We register with the national agency", text: "Berille handles the paperwork and fees with the ISBN agency in Nairobi." },
  { icon: BadgeCheck, title: "You get your ISBN", text: "We send you the number and how to place it on your copyright page and barcode." },
];

export default function IsbnRegistration() {
  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(197,160,89,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-[1100px] px-5 lg:px-10 py-16 lg:py-20 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-4">Services</div>
            <h1 className="text-5xl lg:text-7xl font-semibold leading-[0.95]">ISBN Registration</h1>
            <p className="mt-5 max-w-xl text-white/80">Every published book needs its own ISBN. Berille registers it for you with the national agency, so your book can be sold in shops, online and in libraries.</p>
            <a href="#isbn-form" className="inline-block mt-8 px-7 py-3.5 rounded-full bg-accent text-accent-foreground text-sm font-medium">Request my ISBN</a>
          </div>
          <div className="relative">
            <div className="absolute -inset-3 rounded-[28px] border border-accent/30 rotate-2" />
            {/* Photo: Giorgio Trovato on Unsplash (Unsplash License) */}
            <img src="https://images.unsplash.com/photo-1659999604440-bec7ace198d7?w=900&q=75&auto=format&fit=crop"
              alt="A hand resting on an open book" className="relative w-full h-72 lg:h-[380px] object-cover rounded-3xl shadow-2xl" />
            <div className="absolute -bottom-5 left-6 rounded-2xl bg-card text-foreground px-5 py-3 shadow-xl">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">ISBN</div>
              <div className="font-heading text-xl text-primary tracking-wider">978-9966-•••-••-•</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 lg:px-10 py-16 grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
        <div>
          <h2 className="text-3xl lg:text-4xl text-primary font-semibold">What we handle</h2>
          <div className="mt-8 space-y-7">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <span className="w-11 h-11 rounded-full bg-secondary grid place-items-center shrink-0"><Icon className="w-5 h-5 text-primary" /></span>
                <div>
                  <div className="font-heading text-xl text-primary">{title}</div>
                  <p className="text-sm text-muted-foreground mt-1">{text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            No ISBN registration happens on this website. Request help below and a member of our team will contact you with the cost and next steps.
          </p>
          <Link to="/publish" className="inline-block mt-6 underline underline-offset-4 text-primary font-medium">Start a book submission</Link>
        </div>
        <div id="isbn-form" className="scroll-mt-24"><IsbnForm /></div>
      </section>
    </div>
  );
}
