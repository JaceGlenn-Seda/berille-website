import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BookCard from "@/components/store/BookCard";
import BookVideo from "@/components/publish/BookVideo";
import { PRINT_TYPES } from "@/components/pricing/PrintBuilder";
import { useBooks } from "@/lib/useBooks";

const Head = ({ title, text }) => (
  <div className="max-w-2xl">
    <h2 className="font-heading text-[2.6rem] lg:text-6xl font-semibold text-primary leading-[1]">{title}</h2>
    {text && <p className="mt-4 text-lg text-foreground/70">{text}</p>}
  </div>
);

// Read: the featured books, straight from the bookstore.
function Books() {
  const { data: books = [] } = useBooks();
  const ref = useRef(null);
  const list = books.filter((b) => b.featured);
  if (!list.length) return null;
  const arrow = "w-12 h-12 border border-primary/30 text-primary grid place-items-center hover:bg-primary hover:text-white transition-colors";
  const go = (d) => ref.current?.scrollBy({ left: d * 300, behavior: "smooth" });
  return (
    <>
      <div className="flex items-end justify-between gap-6">
        <Head title="Featured books" text="Open one and read a few pages. Books marked Demo are public-domain classics." />
        <div className="hidden sm:flex gap-2"><button onClick={() => go(-1)} aria-label="Previous books" className={arrow}><ChevronLeft className="w-5 h-5" /></button><button onClick={() => go(1)} aria-label="Next books" className={arrow}><ChevronRight className="w-5 h-5" /></button></div>
      </div>
      <div ref={ref} className="mt-12 flex gap-6 lg:gap-8 overflow-x-auto snap-x pb-4 [scrollbar-width:none]">
        {list.map((b) => <div key={b.id} className="snap-start shrink-0 w-[200px] lg:w-[236px]"><BookCard book={b} /></div>)}
      </div>
    </>
  );
}

// Publish: the notebook film beside the kinds of book we make.
const FORMATS = [["Print books", "Novels, memoirs, non-fiction"], ["Children's", "Colourful hardcover picture books"], ["Educational", "Textbooks and revision guides"], ["Journals", "Coil-bound notebooks and planners"], ["Magazines", "Saddle-stitched, full colour"], ["Yearbooks", "Schools and institutions"]];
const Formats = () => (
  <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
    <div className="relative aspect-square lg:aspect-[4/5] lg:max-h-[620px] w-full overflow-hidden bg-primary"><BookVideo square /></div>
    <div>
      <Head title="What will yours be?" />
      <ul className="mt-8 border-t border-primary/15">
        {FORMATS.map(([t, d]) => <li key={t} className="py-4 border-b border-primary/15 sm:flex sm:items-baseline sm:justify-between gap-6"><span className="block font-heading text-2xl lg:text-[1.7rem] font-semibold text-primary">{t}</span><span className="block text-foreground/65 sm:text-right">{d}</span></li>)}
      </ul>
    </div>
  </div>
);

// Print: what comes off the machines.
const PRINTS = [
  ...PRINT_TYPES.map((t) => ({ name: t.label, photo: t.photo, text: { paper: "Flyers, certificates, cards and stationery", stickers: "Labels, seals and packaging", banners: "Roll-ups, backdrops and signs" }[t.id] })),
  { name: "Books and magazines", photo: "/photos/isbn-800.webp", text: "Quoted for your size, pages and binding" },
];
const Prints = () => (
  <>
    <Head title="What we print" />
    <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-9 lg:gap-6">
      {PRINTS.map((p) => (
        <figure key={p.name}>
          <img src={p.photo} alt={p.name} loading="lazy" className="w-full aspect-[4/5] object-cover bg-[#e9e4d8]" />
          <figcaption className="mt-4"><span className="block font-heading text-[1.45rem] lg:text-[1.7rem] font-semibold text-primary leading-tight">{p.name}</span><span className="block mt-1 text-[15px] text-foreground/65">{p.text}</span></figcaption>
        </figure>
      ))}
    </div>
  </>
);

export default function Showcase({ name }) {
  return <section className="mx-auto max-w-[1240px] px-6 lg:px-8 py-20 lg:py-28">{name === "Read" ? <Books /> : name === "Publish" ? <Formats /> : <Prints />}</section>;
}
