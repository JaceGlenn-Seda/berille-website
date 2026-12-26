import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Every step is a door into the site, not an explanation.
const STEPS = [
  ["books", "Read a book", "Browse the bookstore", "/bookstore"],
  ["write", "Publish your book", "Start a submission", "/publish"],
  ["printer", "Price a print job", "Open the calculator", "/pricing"],
  ["isbn", "Get an ISBN", "Register your book", "/isbn-registration"],
  ["merch", "Shop Berille", "See the merch", "/merch"],
  ["parcel", "Track your order", "Open my orders", "/account?tab=orders"],
];

export default function HomeSteps() {
  return (
    <section className="bg-primary text-white">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 lg:py-24">
        <h2 className="font-heading text-4xl lg:text-5xl font-semibold leading-tight">Simple from the first click.</h2>
        <div className="mt-12 grid gap-4 grid-cols-2 lg:grid-cols-3">
          {STEPS.map(([art, t, cta, to]) => (
            <Link key={t} to={to} className="group rounded-2xl bg-white/[0.07] border border-white/10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 hover:bg-white/[0.13] hover:border-accent transition-colors">
              <span className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 rounded-full bg-[#FBF5E8] grid place-items-center">
                <img src={`/icons/${art}.webp`} alt="" loading="lazy" className="w-16 h-16 sm:w-[92px] sm:h-[92px] object-contain transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105" />
              </span>
              <span>
                <span className="block text-lg sm:text-xl font-medium leading-snug">{t}</span>
                <span className="mt-1.5 text-sm text-accent inline-flex items-center gap-1.5">{cta} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
