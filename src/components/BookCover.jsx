import { Image } from "@/components/ui/image";

export default function BookCover({ book, className = "" }) {
  const bg = book.cover_colour || "#003366";
  if (book.cover_image) {
    return <Image src={book.cover_image} alt={book.title} className={`rounded-sm shadow-xl ${className}`} />;
  }
  return (
    <div
      className={`relative aspect-[2/3] rounded-sm shadow-[0_18px_40px_-12px_rgba(0,20,50,0.5)] overflow-hidden flex flex-col justify-between p-[8%] text-[#FCFAF7] ${className}`}
      style={{ background: bg }}
    >
      <div className="absolute inset-y-0 left-0 w-[5%] bg-black/20" />
      <div className="w-6 h-px bg-[#C5A059]" />
      <div>
        <div className="font-heading font-semibold leading-[1.05] text-[clamp(14px,2.2vw,26px)]">{book.title}</div>
        <div className="mt-2 h-px w-8 bg-[#C5A059]" />
      </div>
      <div className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-80">{book.author}</div>
    </div>
  );
}
