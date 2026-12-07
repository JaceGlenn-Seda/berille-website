import { useRef } from "react";
import { Link } from "react-router-dom";
import BookCover from "@/components/BookCover";
import { kes } from "@/lib/brand";

export default function BookCard({ book }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  };
  const leave = () => { ref.current.style.transform = ""; };
  return (
    <div className="group">
      <Link to={`/book/${book.slug}`} className="block relative">
        <div ref={ref} onMouseMove={move} onMouseLeave={leave} className="transition-transform duration-200 ease-out relative overflow-hidden rounded-sm">
          <BookCover book={book} className="w-full" />
          {book.demo && <span className="absolute top-2 left-2 bg-white/90 text-primary text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded-full">Demo</span>}
          {book.readable_online && <span className="absolute top-2 right-2 bg-accent text-accent-foreground text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded-full">Read online</span>}
          <div className="absolute inset-x-0 bottom-0 bg-primary/95 text-primary-foreground p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-xs">
            <div>{book.binding} · {book.pages} pp · {book.trim_size}</div>
            <div className="mt-1 underline">{book.readable_online ? "Read sample" : "View book"}</div>
          </div>
        </div>
      </Link>
      <div className="mt-4">
        <Link to={`/book/${book.slug}`} className="font-heading text-xl font-semibold text-primary leading-tight hover:underline">{book.title}</Link>
        <div className="text-sm text-muted-foreground">{book.author}</div>
        <div className="mt-1 font-heading text-lg">{kes(book.price_paperback)}</div>
      </div>
    </div>
  );
}
