import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BookCover from "@/components/BookCover";
import BookCard from "@/components/store/BookCard";
import { useBooks } from "@/lib/useBooks";
import { useCart } from "@/lib/cart";
import { kes } from "@/lib/brand";
import { useToast } from "@/components/ui/use-toast";


const REVIEWS = [["Njeri K.", "Beautifully written and printed. I finished it in a weekend."], ["Samuel O.", "Proudly Kenyan. The paper quality is excellent."], ["Lilian A.", "The online edition is so smooth, like turning real pages."]];

export default function BookPage() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();
  const { toast } = useToast();
  const { data: all = [] } = useBooks();
  const { data: book, isLoading } = useQuery({
    queryKey: ["book", slug],
    queryFn: async () => (await base44.entities.Book.filter({ slug }, { limit: 1 })).items[0] || null,
  });
  const [fmt, setFmt] = useState("paperback");

  if (isLoading) return <div className="py-40 text-center text-muted-foreground">Loading…</div>;
  if (!book) return <div className="py-40 text-center"><h1 className="text-4xl text-primary">Book not found</h1><Link to="/bookstore" className="underline">Back to bookstore</Link></div>;

  const formats = [
    { id: "paperback", label: "Paperback", price: book.price_paperback, kind: "print" },
    book.price_hardcover && { id: "hardcover", label: "Hardcover", price: book.price_hardcover, kind: "print" },
  ].filter(Boolean);
  const cur = formats.find((f) => f.id === fmt);

  const item = () => ({ key: `${book.id}:${cur.id}`, bookId: book.id, slug: book.slug, title: book.title, author: book.author, colour: book.cover_colour, format: cur.label, kind: cur.kind, passType: cur.pass, price: cur.price, qty: 1 });
  const addCart = () => { add(item()); toast({ title: "Added to cart", description: `${book.title} · ${cur.label}` }); };
  const buyNow = () => { add(item()); nav("/cart"); };
  const related = all.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1300px] px-5 lg:px-10 py-14">
      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-14">
        <div className="bg-secondary rounded-[2rem] py-16 grid place-items-center"><BookCover book={book} className="w-56 sm:w-72" /></div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">{book.category}</div>
          <h1 className="mt-2 text-5xl lg:text-6xl text-primary font-semibold leading-[1.02]">{book.title}</h1>
          <div className="mt-2 text-lg">by {book.author}</div>
          {book.review_count > 0 && book.rating && (<div className="mt-3 flex items-center gap-1 text-accent"><Star className="w-4 h-4 fill-current" /><span className="text-foreground text-sm ml-1">{book.rating} · {book.review_count} reviews</span></div>)}
          <p className="mt-6 text-muted-foreground leading-relaxed">{book.blurb}</p>

          <div className="mt-8 grid sm:grid-cols-2 gap-3">
            {formats.map((f) => (
              <button key={f.id} onClick={() => setFmt(f.id)} className={`text-left p-4 rounded-xl border transition ${fmt === f.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/50"}`}>
                <div className="text-sm font-medium">{f.label}</div>
                <div className="font-heading text-2xl text-primary">{kes(f.price)}</div>
              </button>
            ))}
            {book.readable_online && (
              <div aria-disabled="true" title="Reading passes are coming soon" className="text-left p-4 rounded-xl border border-dashed border-border opacity-70 cursor-not-allowed">
                <div className="text-sm font-medium">Read Online pass</div>
                <div className="mt-1 inline-block rounded-full bg-accent/20 text-primary text-[10px] font-mono uppercase tracking-wider px-2 py-1">Coming soon</div>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {cur.kind === "print" ? (
              <>
                <button onClick={addCart} className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-medium">Add to Cart</button>
                <button onClick={buyNow} className="px-8 py-3.5 rounded-full bg-accent text-accent-foreground font-medium">Buy with M-Pesa</button>
              </>
            ) : (
              <button onClick={buyNow} className="px-8 py-3.5 rounded-full bg-accent text-accent-foreground font-medium">Buy & Read Now</button>
            )}
            {book.readable_online && <Link to={`/read/${book.slug}`} className="px-8 py-3.5 rounded-full border border-primary text-primary font-medium">Read a Free Sample</Link>}
          </div>

          <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-border py-6 text-sm">
            {[["Pages", book.pages], ["Size", book.trim_size], ["Binding", book.binding], ["ISBN", book.isbn]].map(([k, v]) => <div key={k}><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{k}</dt><dd className="mt-1">{v}</dd></div>)}
          </dl>
          <h3 className="mt-8 text-2xl text-primary font-semibold">About the author</h3>
          <p className="mt-2 text-muted-foreground">{book.author_bio}</p>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="text-3xl text-primary font-semibold mb-6">Reviews <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground ml-2">sample</span></h2>
        <div className="grid md:grid-cols-3 gap-6">{REVIEWS.map(([n, t]) => <div key={n} className="p-6 rounded-2xl bg-card border border-border"><p className="font-heading italic text-xl">“{t}”</p><div className="mt-3 text-sm text-muted-foreground">{n}</div></div>)}</div>
      </section>
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-3xl text-primary font-semibold mb-6">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{related.map((b) => <BookCard key={b.id} book={b} />)}</div>
        </section>
      )}
    </div>
  );
}