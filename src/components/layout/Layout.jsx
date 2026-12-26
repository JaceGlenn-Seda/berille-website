import { Outlet, Navigate, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { WHATSAPP } from "@/lib/brand";
import { useAuth } from "@/lib/AuthContext";

export default function Layout() {
  const { user, isAuthenticated } = useAuth();
  const { pathname, search } = useLocation();
  // Signed in but haven't told us who they are yet (e.g. first Google sign-in): finish the welcome step first.
  if (isAuthenticated && user && !user.onboarded) {
    return <Navigate to={`/welcome?returnTo=${encodeURIComponent(pathname + search)}`} replace />;
  }
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-30 w-14 h-14 rounded-full bg-[#25D366] text-white grid place-items-center shadow-xl hover:scale-105 transition-transform"><WhatsAppIcon variant="white" className="w-8 h-8" /></a>
    </div>
  );
}
