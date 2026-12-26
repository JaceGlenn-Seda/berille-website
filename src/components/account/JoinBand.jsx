import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

// Inline "Create free account" band for the bottom of public pages. Hidden once signed in.
export default function JoinBand({ title = "Your Berille account is free.", text = "Keep your books, manuscripts and orders in one place, and pay with M-Pesa or card." }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return null;
  return (
    <section className="mx-auto max-w-[1200px] px-5 lg:px-10 py-16">
      <div className="rounded-2xl bg-white border border-[#ece6da] p-8 lg:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_60px_-36px_rgba(0,30,60,0.35)]">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl lg:text-4xl font-semibold text-primary">{title}</h2>
          <p className="mt-2 text-foreground/70">{text}</p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link to="/login" className="h-12 px-6 rounded-full border border-primary/30 text-primary font-medium inline-flex items-center">Log in</Link>
          <Link to="/register" className="h-12 px-7 rounded-full bg-primary text-white font-medium inline-flex items-center whitespace-nowrap">Create free account</Link>
        </div>
      </div>
    </section>
  );
}
