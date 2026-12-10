import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { BookOpenCheck, ArrowRight, Check } from "lucide-react";
import PrintBuilder, { PRINT_TYPES } from "@/components/pricing/PrintBuilder";
import { WHATSAPP } from "@/lib/brand";

// Book printing has no published rate on Berille's price sheet, so it is quote-only.
const BOOK_PHOTO = "https://images.unsplash.com/photo-1686161238569-f32e92b6c363?w=640&h=420&q=70&auto=format&fit=crop";

export default function Pricing() {
  const [params, setParams] = useSearchParams();
  const fromUrl = PRINT_TYPES.find((t) => t.id === params.get("product"));
  const [product, setProduct] = useState((fromUrl || PRINT_TYPES[0]).id);

  useEffect(() => {
    if (fromUrl && fromUrl.id !== product) setProduct(fromUrl.id);
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const type = PRINT_TYPES.find((t) => t.id === product);
  const pick = (id) => { setProduct(id); setParams({ product: id }, { replace: true }); };

  return (
    <div className="pb-24">
      <section className="mx-auto max-w-[1240px] px-5 lg:px-10 pt-12 lg:pt-16">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
          <div className="max-w-2xl">
            <h1 className="text-5xl lg:text-[64px] font-semibold text-foreground leading-[1]">Pricing Calculator</h1>
            <p className="mt-5 text-[17px] text-foreground/80">Price paper printing, stickers and banners using our shop rates, add a film finish or foil, and we'll email you the full quote.</p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-secondary px-5 py-4 max-w-sm">
            <BookOpenCheck className="w-11 h-11 text-primary shrink-0" />
            <div className="text-sm leading-relaxed">
              <div>Just want the numbers? <Link to="/print-prices" className="text-primary underline underline-offset-2">See our print price list</Link></div>
              <div className="mt-1.5">Bulk orders or custom sizes? <a href={WHATSAPP} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">Contact us</a></div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-sm font-medium">Choose what to print</div>
        <div className="mt-4 grid gap-3 grid-cols-2 lg:grid-cols-4">
          {PRINT_TYPES.map((p) => (
            <button key={p.id} onClick={() => pick(p.id)}
              className={`group relative h-40 lg:h-44 rounded-2xl overflow-hidden text-left transition ${product === p.id ? "ring-[3px] ring-primary ring-offset-2 ring-offset-background" : "hover:-translate-y-0.5"}`}>
              {p.Art ? <p.Art /> : <img src={p.photo} alt={p.label} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/10 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <div className="font-semibold text-lg leading-tight">{p.label}</div>
                  <div className="text-[11px] text-white/75">Priced per {p.unit}</div>
                </div>
                {product === p.id && <span className="w-6 h-6 rounded-full bg-accent grid place-items-center"><Check className="w-3.5 h-3.5 text-primary" /></span>}
              </div>
            </button>
          ))}
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="group relative h-40 lg:h-44 rounded-2xl overflow-hidden text-left">
            <img src={BOOK_PHOTO} alt="Book printing" loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <div className="font-semibold text-lg leading-tight">Book Printing</div>
              <div className="text-[11px] text-white/80 inline-flex items-center gap-1">Quote on request <ArrowRight className="w-3 h-3" /></div>
            </div>
          </a>
        </div>
      </section>

      <PrintBuilder type={type} />
    </div>
  );
}
