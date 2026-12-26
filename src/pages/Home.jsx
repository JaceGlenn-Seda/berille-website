import { useEffect } from "react";
import HomeHero from "@/components/home/HomeHero";
import AccountPaths from "@/components/home/AccountPaths";
import HomeSteps from "@/components/home/HomeSteps";
import FeaturedBooks from "@/components/home/FeaturedBooks";
import JoinBand from "@/components/account/JoinBand";
import { isReturning } from "@/lib/returning";
import { useAuth } from "@/lib/AuthContext";
import { useAccountPrompt } from "@/components/account/AccountPrompt";

// Account-first homepage: who we are, the three ways in, how it works, the shelf, and a way to join.
export default function Home() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const { openWelcome } = useAccountPrompt();
  useEffect(() => {
    if (isLoadingAuth || isAuthenticated) return undefined;
    let seen = false; try { seen = localStorage.getItem("berille_welcomed") === "1"; } catch {}
    if (seen || isReturning()) return undefined;
    const t = setTimeout(openWelcome, 1400);
    return () => clearTimeout(t);
  }, [isAuthenticated, isLoadingAuth, openWelcome]);

  return (
    <div className="bg-[#FAF7F2]">
      <HomeHero />
      <AccountPaths />
      <HomeSteps />
      <FeaturedBooks />
      <JoinBand />
    </div>
  );
}
