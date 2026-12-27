import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isReturning } from "@/lib/returning";

// Photo by Tamarcus Brown on Unsplash. Computers load it from Unsplash at the size they need;
// phones get our own tall cut, with more of the trees above him for the words.
const SRC = "https://images.unsplash.com/photo-1473492201326-7c01dd2e596b?ixid=M3wxMTc2MTYzfDB8MXxzZWFyY2h8Mnx8YWZyaWNhbiUyMG1hbiUyMHJlYWRpbmclMjBib29rfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA&ixlib=rb-4.1.0&auto=format&fit=max&q=75";
const REF = "utm_source=jace_studio&utm_medium=referral";

export default function HomeHero() {
  const { isAuthenticated } = useAuth();
  const [to, label] = isAuthenticated ? ["/account", "Go to my account"] : isReturning() ? ["/login", "Log in to your account"] : ["/register", "Create your free account"];
  return (
    <section className="relative isolate overflow-hidden bg-[#001f3f] text-white text-center">
      <picture>
        <source media="(min-width:1024px)" sizes="70vw" srcSet={[1080, 1600, 2400].map((w) => `${SRC}&w=${w} ${w}w`).join(", ")} />
        <img src="/photos/home-hero-tall.webp" alt="A man smiling as he reads a book outdoors" className="absolute -z-10 inset-0 w-full h-full object-cover object-bottom lg:left-auto lg:w-[65%] lg:object-[0%_20%] lg:[mask-image:linear-gradient(90deg,transparent,#000_52%)]" />
      </picture>
      <div className="absolute inset-0 -z-10 hidden lg:block bg-gradient-to-r lg:from-[#001f3f] lg:from-35% lg:via-[#001f3f]/55 lg:via-60% lg:to-transparent lg:to-[82%]" />
      <div className="mx-auto max-w-4xl px-6 h-[218vw] max-h-[980px] pt-14 lg:h-auto lg:max-h-none lg:min-h-[88vh] lg:py-20 flex flex-col items-center lg:justify-center">
        <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/75">Berille Publishers</div>
        <h1 className="mt-5 lg:mt-6 font-heading italic font-semibold text-[#D3AE63] text-[clamp(2.8rem,7vw,6.4rem)] leading-[0.95] [text-shadow:0_2px_20px_rgba(0,20,45,0.55)]">Discipleship Through Literature</h1>
        <p className="mt-6 lg:mt-7 text-[17px] md:text-xl text-white/90 max-w-xl lg:[text-shadow:0_1px_14px_rgba(0,20,45,0.7)]">Read, publish and print with Berille, all from one free account. Pay with M-Pesa or card.</p>
        <div className="mt-8 lg:mt-10 flex flex-wrap gap-3 lg:gap-4 justify-center">
          <Link to={to} className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2 hover:bg-[#d4b36f] transition-colors">{label} <ArrowRight className="w-4 h-4" /></Link>
          <Link to="/bookstore" className="px-8 py-3.5 rounded-full border border-white/70 text-white font-medium hover:bg-white/10 transition-colors lg:bg-[#001f3f]/45">Browse the bookstore</Link>
        </div>
      </div>
      <p className="absolute right-4 bottom-3 text-[10.5px] text-white/85 [text-shadow:0_1px_4px_rgba(0,15,35,0.9)]">Photo by <a className="hover:underline" href={`https://unsplash.com/@tamarcusbrown?${REF}`} target="_blank" rel="noreferrer">Tamarcus Brown</a> on <a className="hover:underline" href={`https://unsplash.com/?${REF}`} target="_blank" rel="noreferrer">Unsplash</a></p>
    </section>
  );
}
