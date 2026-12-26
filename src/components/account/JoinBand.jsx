import StockPhoto from "@/components/StockPhoto";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

// Inline "Create free account" band for the bottom of public pages. Hidden once signed in.
export default function JoinBand({ title = "Your Berille account is free.", text = "Keep your books, manuscripts and orders in one place, and pay with M-Pesa or card." }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return null;
  return (
    <section className="mx-auto max-w-[1200px] px-5 lg:px-10 py-16">
      <div className="grid md:grid-cols-[1.15fr_1fr] overflow-hidden rounded-2xl bg-white border border-[#ece6da] shadow-[0_24px_60px_-36px_rgba(0,30,60,0.35)]">
        <div className="p-8 lg:p-12 flex flex-col justify-center order-2 md:order-1">
          <h2 className="font-heading text-3xl lg:text-5xl font-semibold text-primary leading-tight">{title}</h2>
          <p className="mt-3 max-w-[400px] text-foreground/70">{text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/register" className="h-12 px-7 rounded-full bg-primary text-white font-medium inline-flex items-center whitespace-nowrap">Create free account</Link>
            <Link to="/login" className="h-12 px-6 rounded-full border border-primary/30 text-primary font-medium inline-flex items-center">Log in</Link>
          </div>
        </div>
        <div className="relative min-h-[240px] md:min-h-[340px] order-1 md:order-2"><StockPhoto name="join" sizes="(min-width:768px) 550px, 100vw" className="absolute inset-0 w-full h-full object-cover" /></div>
      </div>
    </section>
  );
}
