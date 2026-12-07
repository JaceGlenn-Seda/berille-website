import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BookCard from "@/components/store/BookCard";
import { useBooks } from "@/lib/useBooks";

export default function FeaturedBooks() {
  const { data: books = [] } = useBooks();
  const ref = useRef(null);
  const scroll = (d) => ref.current?.scrollBy({ left: d * 320, behavior: "smooth" });
  const list = books.filter((b) => b.featured);
  return (
    <section className="py-24 lg:py-28 bg-secondary/60">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-4xl lg:text-6xl text-primary font-semibold">Featured Books</h2>
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-3">Demo editions · public-domain classics</p>
          </div>
          <div className="hidden sm:flex gap-2">
            <button onClick={() => scroll(-1)} aria-label="Previous" className="w-11 h-11 rounded-full border border-primary/30 grid place-items-center hover:bg-primary hover:text-primary-foreground"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={() => scroll(1)} aria-label="Next" className="w-11 h-11 rounded-full border border-primary/30 grid place-items-center hover:bg-primary hover:text-primary-foreground"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
        <div ref={ref} className="flex gap-6 overflow-x-auto snap-x pb-6 -mx-1 px-1 [scrollbar-width:none]">
          {list.map((b) => <div key={b.id} className="snap-start shrink-0 w-[220px] sm:w-[260px]"><BookCard book={b} /></div>)}
        </div>
        <Link to="/bookstore" className="inline-block mt-6 text-primary underline underline-offset-4">Browse all books</Link>
      </div>
    </section>
  );
}
