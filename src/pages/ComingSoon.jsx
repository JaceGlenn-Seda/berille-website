import { Link } from "react-router-dom";
import { Clock, MessageCircle } from "lucide-react";
import { WHATSAPP } from "@/lib/brand";

export default function ComingSoon({ title = "Coming soon", text = "We're putting the finishing touches on this part of the site.", image }) {
  return (
    <div className={`mx-auto px-5 text-center ${image ? "max-w-5xl py-12 lg:py-16" : "max-w-xl py-28"}`}>
      {image ? (
        <img src={image} alt="Coming soon. Stay tuned." width="1600" height="600" className="w-full h-auto rounded-3xl shadow-[0_30px_70px_-35px_rgba(0,30,60,0.7)]" />
      ) : (
        <div className="mx-auto w-14 h-14 rounded-full bg-accent/15 grid place-items-center"><Clock className="w-6 h-6 text-accent" /></div>
      )}
      {!image && <div className="mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">Coming soon</div>}
      <h1 className={`${image ? "mt-10" : "mt-3"} text-4xl lg:text-5xl font-semibold text-primary`}>{title}</h1>
      <p className="mt-4 text-muted-foreground max-w-xl mx-auto">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/bookstore" className="px-6 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium inline-flex items-center">Browse the bookstore</Link>
        <a href={WHATSAPP} target="_blank" rel="noreferrer" className="px-5 h-12 rounded-full border border-border text-sm font-medium inline-flex items-center gap-2"><MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp us</a>
      </div>
    </div>
  );
}
