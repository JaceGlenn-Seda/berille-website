import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/brand";

export default function PricingBanner() {
  return (
    <section className="relative overflow-hidden">
      <Image src={IMG.pricing} alt="Freshly printed hardcover books in a print studio" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#001a33]/96 via-[#00264a]/88 to-[#001a33]/45" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#001a33]/75 via-transparent to-[#001a33]/40" />

      <div className="relative mx-auto max-w-[1100px] px-5 pt-24 pb-28 lg:pt-32 lg:pb-36 text-white">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent">Print &amp; production · Nairobi</div>
        <h1 className="mt-5 text-5xl lg:text-7xl font-semibold leading-[0.98]">Pricing Calculator</h1>
        <p className="mt-5 text-lg text-white/85 max-w-xl">
          Choose your specifications and see the exact print cost in KES — paper, ink and binding included. Rates are editable by Berille admins.
        </p>
        <div className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70">
          {["Instant quote in KES", "Bulk discounts from 25 copies", "Printed in Nairobi"].map((x) => (
            <span key={x} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              {x}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
