import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import BookCard from "@/components/store/BookCard";
import BookCover from "@/components/BookCover";
import { Image } from "@/components/ui/image";
import { useBooks } from "@/lib/useBooks";
import { CATEGORIES, IMG, kes } from "@/lib/brand";

const sel = "h-11 rounded-full border border-border bg-card px-4 text-sm outline-none focus:border-primary";

export default function Bookstore() {
  const [params] = useSearchParams();
  const { data: books = [], isLoading } = useBooks();
  const [q, setQ] = useState(params.get("q") || "");
  const [cat, setCat] = useState(params.get("cat") || "All");
  const [format, setFormat] = useState("any");
  const [price, setPrice] = useState("any");
  const [sort, setSort] = useState("featured");

  const list = useMemo(() => {
    let l = books.filter((b) => {
      const t = (b.title + b.author).toLowerCase();
      if (q && !t.includes(q.toLowerCase())) return false;
      if (cat !== "All" && b.category !== cat) return false;
      if (format === "hardcover" && !b.price_hardcover) return false;
      if (format === "online" && !b.readable_online) return false;
      if (price === "u1000" && b.price_paperback >= 1000) return false;
      if (price === "1000-1500" && (b.price_paperback < 1000 || b.price_paperback > 1500)) return false;
      if (price === "o1500" && b.price_paperback <= 1500) return false;
      return true;
    });
    if (sort === "low") l = [...l].sort((a, b) => a.price_paperback - b.price_paperback);
    if (sort === "high") l = [...l].sort((a, b) => b.price_paperback - a.price_paperback);
    if (sort === "rating") l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  }, [books, q, cat, format, price, sort]);

  const curated = books.filter((b) => b.featured).slice(0, 3);

  return (
    <div>
      <section className="relative h-[60vh] min-h-[420px] grid place-items-center text-center text-white overflow-hidden">
        <Image src={IMG.shop} alt="Berille bookstore shelves under warm afternoon light" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#001a33]/65" />
        <div className="relative px-6">
          <h1 className="text-5xl lg:text-8xl font-semibold leading-[0.95]">The Berille Bookstore</h1>
          <p className="mt-4 text-white/85">Kenyan stories in print and online.</p>
          <a href="#grid" className="inline-block mt-8 px-8 py-3.5 rounded-full bg-white text-primary font-medium">Shop Best Sellers</a>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-12">
        <div className="rounded-[2rem] bg-primary text-primary-foreground px-7 py-9 lg:px-12 lg:py-11 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-3xl lg:text-4xl font-semibold leading-tight">Your book could be here. Publish with Berille.</h2>
            <p className="mt-2 text-sm text-white/75 max-w-lg">Editing, cover design, ISBN, print and online sales — one team from manuscript to shelf.</p>
          </div>
          <Link to="/publish" className="px-7 py-3.5 rounded-full bg-accent text-accent-foreground text-sm font-medium">Start publishing</Link>
        </div>
      </section>

      <div className="border-b border-border bg-card mt-12">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10 py-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Bookstore" className={`${sel} w-full pl-10`} />
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={sel} aria-label="Categories">
            <option>All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <section className="mx-auto max-w-[1400px] px-5 lg:px-10 py-20 space-y-20">
        {curated.map((b, i) => (
          <div key={b.id} className={`grid md:grid-cols-2 gap-10 items-center ${i % 2 ? "md:[&>div:first-child]:order-2" : ""}`}>
            <div className="bg-secondary rounded-[2rem] py-14 grid place-items-center"><BookCover book={b} className="w-48 sm:w-60" /></div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">{b.category}</div>
              <h2 className="mt-3 text-4xl lg:text-5xl text-primary font-semibold">{b.title}</h2>
              <p className="mt-4 text-muted-foreground max-w-md">{b.blurb}</p>
              {b.quote && <p className="mt-5 font-heading italic text-2xl text-primary/80">“{b.quote}” <span className="not-italic text-sm text-muted-foreground">— {b.author}</span></p>}
              <Link to={`/book/${b.slug}`} className="inline-block mt-6 underline underline-offset-4 text-primary font-medium">Buy the Book · {kes(b.price_paperback)}</Link>
            </div>
          </div>
        ))}
      </section>

      <section id="grid" className="mx-auto max-w-[1400px] px-5 lg:px-10 pb-24 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-10 mb-10">
          <h2 className="text-4xl text-primary font-semibold mr-auto">All Books <span className="text-base font-body text-muted-foreground">({list.length})</span></h2>
          <select value={format} onChange={(e) => setFormat(e.target.value)} className={sel}><option value="any">Any format</option><option value="hardcover">Hardcover available</option><option value="online">Read online</option></select>
          <select value={price} onChange={(e) => setPrice(e.target.value)} className={sel}><option value="any">Any price</option><option value="u1000">Under KES 1,000</option><option value="1000-1500">KES 1,000–1,500</option><option value="o1500">Over KES 1,500</option></select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={sel}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select>
        </div>
        <div className="flex flex-wrap gap-2 mb-10">
          {["All", ...CATEGORIES].map((c) => <button key={c} onClick={() => setCat(c)} className={`px-4 py-1.5 rounded-full text-sm border ${cat === c ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"}`}>{c}</button>)}
        </div>
        {isLoading ? <div className="py-20 text-center text-muted-foreground">Loading books…</div> : list.length === 0 ? <div className="py-20 text-center text-muted-foreground">No books match your filters.</div> : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-12">{list.map((b) => <BookCard key={b.id} book={b} />)}</div>
        )}
        <p className="mt-12 text-xs font-mono uppercase tracking-widest text-muted-foreground">Titles marked Demo are public-domain editions with original Berille covers.</p>
      </section>
    </div>
  );
}