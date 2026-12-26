import { Link, Navigate, useSearchParams } from "react-router-dom";
import { LayoutDashboard, Users, ShoppingBag, PenLine, Printer, CalendarDays, Shirt, ShieldCheck, ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import Overview from "./Overview";
import { Customers, Orders, Submissions, PrintRequests, Events, MerchPrices, Team } from "./Sections";

const TABS = [
  ["overview", "Overview", LayoutDashboard, Overview],
  ["customers", "Customers", Users, Customers],
  ["orders", "Orders", ShoppingBag, Orders],
  ["submissions", "Manuscripts", PenLine, Submissions],
  ["print", "Print & ISBN", Printer, PrintRequests],
  ["events", "Events", CalendarDays, Events],
  ["merch", "Merch prices", Shirt, MerchPrices],
  ["team", "Team", ShieldCheck, Team],
];

// The Berille team's control room: customers, sales, orders, manuscripts, events and prices in one place.
export default function Admin() {
  const { user, isAuthenticated, isLoadingAuth } = useAuth();
  const [params, setParams] = useSearchParams();
  if (isLoadingAuth) return null;
  if (!isAuthenticated) return <Navigate to="/login?returnTo=%2Fadmin" replace />;
  if (user.role !== "admin") {
    return <div className="min-h-screen grid place-items-center bg-[#FAF7F2] p-6 text-center"><div><h1 className="font-heading text-4xl text-primary font-semibold">Team members only</h1><p className="mt-2 text-foreground/65">This dashboard is for the Berille team.</p><Link to="/account" className="mt-6 inline-block underline">Back to my account</Link></div></div>;
  }
  const tab = TABS.find((t) => t[0] === params.get("tab")) || TABS[0];
  const Section = tab[3];
  return (
    <div className="min-h-screen bg-[#F4F1EA] font-body lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-primary text-white lg:min-h-screen lg:sticky lg:top-0 lg:h-screen flex lg:flex-col">
        <div className="hidden lg:block px-6 py-6 border-b border-white/10">
          <img src="/berille-logo-white-sm.png" alt="Berille" className="h-8" />
          <div className="mt-2 text-[10px] uppercase tracking-[0.25em] text-accent">Team dashboard</div>
        </div>
        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-2 lg:p-3 gap-1 flex-1">
          {TABS.map(([id, label, I]) => (
            <button key={id} onClick={() => setParams({ tab: id })} className={`shrink-0 h-10 px-3 rounded-lg text-sm inline-flex items-center gap-3 text-left ${tab[0] === id ? "bg-white/12 text-white bg-white/10" : "text-white/65 hover:text-white hover:bg-white/5"}`}><I className="w-4 h-4" />{label}</button>
          ))}
        </nav>
        <Link to="/" className="hidden lg:flex items-center gap-2 px-6 py-5 text-sm text-white/60 hover:text-white border-t border-white/10"><ArrowLeft className="w-4 h-4" /> Back to the website</Link>
      </aside>
      <main className="p-5 lg:p-10 min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
          <div><div className="text-[11px] uppercase tracking-[0.25em] text-[#A8833E]">Berille Publishers</div><h1 className="font-heading text-4xl lg:text-5xl font-semibold text-primary">{tab[1]}</h1></div>
          <div className="text-sm text-foreground/55">Signed in as {user.full_name || user.email}</div>
        </div>
        <Section />
      </main>
    </div>
  );
}
