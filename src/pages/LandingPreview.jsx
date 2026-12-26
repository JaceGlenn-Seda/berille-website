import { Link, useParams, Navigate } from "react-router-dom";
import V1Classic from "@/components/landing/V1Classic";
import V2OneScreen from "@/components/landing/V2OneScreen";
import V3Shelf from "@/components/landing/V3Shelf";
import V4Chapters from "@/components/landing/V4Chapters";
import V5Account from "@/components/landing/V5Account";
import V6Mix from "@/components/landing/V6Mix";

// Preview only: landing pages to compare, at /home/1 … /home/6. Removed once one is chosen.
const V = [["Classic", V1Classic], ["One screen", V2OneScreen], ["The shelf", V3Shelf], ["Chapters", V4Chapters], ["Your account", V5Account], ["3 and 4 combined", V6Mix]];

export default function LandingPreview() {
  const n = Number(useParams().n);
  if (!V[n - 1]) return <Navigate to="/home/1" replace />;
  const Page = V[n - 1][1];
  return (
    <>
      <Page />
      <nav data-preview-bar aria-label="Compare designs" className="fixed z-50 bottom-4 left-4 flex bg-black text-white text-sm shadow-xl">
        {V.map(([t], i) => <Link key={t} to={`/home/${i + 1}`} title={t} className={`w-11 h-11 grid place-items-center ${n === i + 1 ? "bg-white text-black font-medium" : "hover:bg-white/20"}`}>{i + 1}</Link>)}
      </nav>
    </>
  );
}
