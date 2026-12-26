import StockPhoto, { PhotoCredit } from "@/components/StockPhoto";
import { Link } from "react-router-dom";
import { BookMarked, FileCheck2, BadgeCheck } from "lucide-react";
import IsbnForm from "@/components/isbn/IsbnForm";
import { IMG } from "@/lib/brand";
import { Image } from "@/components/ui/image";

const STEPS = [
  { icon: FileCheck2, title: "Send us your book details", text: "Title, page count and a short description are enough to start." },
  { icon: BookMarked, title: "We register with the national agency", text: "Berille handles the paperwork and fees with the ISBN agency in Nairobi." },
  { icon: BadgeCheck, title: "You get your ISBN", text: "We send you the number and how to place it on your copyright page and barcode." },
];

export default function IsbnRegistration() {
  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <StockPhoto name="isbn" eager decorative className="absolute inset-y-0 right-0 h-full w-full lg:w-[68%] object-cover lg:[mask-image:linear-gradient(90deg,transparent,#000_38%)]" />
        <PhotoCredit name="isbn" className="absolute z-10 right-4 bottom-3" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/75 to-primary/15 lg:via-primary/45 lg:to-transparent" />
        <div className="relative mx-auto max-w-[1100px] px-5 lg:px-10 py-20 lg:py-24">
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-4">Services</div>
          <h1 className="text-5xl lg:text-7xl font-semibold leading-[0.95]">ISBN Registration</h1>
          <p className="mt-5 max-w-xl text-white/80">Every published book needs its own ISBN. Berille registers it for you with the national agency, so your book can be sold in shops, online and in libraries.</p>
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
        <IsbnForm />
      </section>
    </div>
  );
}
