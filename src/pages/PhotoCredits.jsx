import { PHOTOS, photographerUrl, photoUrl, UNSPLASH_URL } from "@/lib/photos";
import StockPhoto from "@/components/StockPhoto";

export default function PhotoCredits() {
  const a = "text-primary font-medium underline underline-offset-2";
  return (
    <section className="bg-[#FAF7F2] min-h-[60vh]">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-10 py-16 lg:py-20">
        <h1 className="font-heading text-5xl font-semibold text-primary">Photo credits</h1>
        <p className="mt-4 text-foreground/70">Product photos are by Berille. The photos below are from <a href={UNSPLASH_URL} target="_blank" rel="noreferrer" className={a}>Unsplash</a>, with thanks to the photographers.</p>
        <ul className="mt-10 grid gap-6 grid-cols-2 lg:grid-cols-4">
          {Object.entries(PHOTOS).map(([k, x]) => (
            <li key={k}>
              <a href={photoUrl(x)} target="_blank" rel="noreferrer" className="block aspect-[3/2] overflow-hidden rounded-lg bg-[#eeece8]"><StockPhoto name={k} sizes="(min-width:1024px) 280px, 50vw" className="w-full h-full object-cover" /></a>
              <p className="mt-2 text-sm text-foreground/70">Photo by <a href={photographerUrl(x)} target="_blank" rel="noreferrer" className={a}>{x.by}</a></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
