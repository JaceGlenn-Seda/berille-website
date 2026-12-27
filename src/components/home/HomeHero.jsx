import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isReturning } from "@/lib/returning";

// Photo by Tamarcus Brown on Unsplash. Computers load it from Unsplash at the size they need;
// phones get our own tall cut, with his face in the middle.
const SRC = "https://images.unsplash.com/photo-1473492201326-7c01dd2e596b?ixid=M3wxMTc2MTYzfDB8MXxzZWFyY2h8Mnx8YWZyaWNhbiUyMG1hbiUyMHJlYWRpbmclMjBib29rfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA&ixlib=rb-4.1.0&auto=format&fit=max&q=75";
const REF = "utm_source=jace_studio&utm_medium=referral";

export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  const [to, label] = isAuthenticated ? ["/account", "Go to my account"] : isReturning() ? ["/login", "Log in to your account"] : ["/register", "Create your free account"];
  return (
    <section className="relative isolate overflow-hidden bg-[#001f3f] text-white text-center">
      <picture>
        <source media="(min-width:1024px)" sizes="100vw" srcSet={[1080, 1600, 2400].map((w) => `${SRC}&w=${w} ${w}w`).join(", ")} />
        <img src="/photos/home-hero-tall.webp" alt="A man smiling as he reads a book outdoors" className="absolute -z-10 inset-0 w-full h-full object-cover object-top lg:-top-[4vw] lg:h-[calc(100%+4vw)] lg:object-[100%_0%]" />
      </picture>
      {/* One even shade over the whole photo, so the words read. No gradient. */}
      <div className="absolute inset-0 -z-10 bg-[#001a33]/50" />
      <div className="mx-auto max-w-6xl px-6 min-h-[calc(100svh-64px)] lg:min-h-[calc(100vh-68px)] pt-[46svh] lg:pt-[27.4vw] pb-9 lg:pb-7 flex flex-col items-center justify-end lg:justify-center">
        <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/85">Berille Publishers</div>
        <h1 className="mt-3 lg:mt-2 font-heading italic font-semibold text-[#E8C47C] text-[clamp(2.7rem,5.2vw,6rem)] leading-[0.95]">Discipleship Through Literature</h1>
        <p className="mt-4 lg:mt-3 text-[17px] xl:text-xl text-white">Read, publish and print with Berille, all from one free account. Pay with M-Pesa or card.</p>
        <div className="mt-6 lg:mt-4 flex flex-wrap gap-3 lg:gap-4 justify-center">
          <Link to={to} className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f] transition-colors">{label} <ArrowRight className="w-4 h-4" /></Link>
          <Link to="/bookstore" className="px-8 py-3.5 rounded-full border border-white/80 text-white font-medium hover:bg-white/10 transition-colors">Browse the bookstore</Link>
        </div>
      </div>
      <p className="absolute right-4 bottom-3 text-[10.5px] text-white/85 [text-shadow:0_1px_4px_rgba(0,15,35,0.9)]">Photo by <a className="hover:underline" href={`https://unsplash.com/@tamarcusbrown?${REF}`} target="_blank" rel="noreferrer">Tamarcus Brown</a> on <a className="hover:underline" href={`https://unsplash.com/?${REF}`} target="_blank" rel="noreferrer">Unsplash</a></p>
    </section>
  );
}
