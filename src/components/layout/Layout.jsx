import { Outlet, Navigate, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import WhatsAppFab from "./WhatsAppFab";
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
      <WhatsAppFab />
    </div>
  );
}
