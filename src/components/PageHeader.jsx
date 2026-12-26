import StockPhoto, { PhotoCredit } from "@/components/StockPhoto";
// Page header for the company pages, on a real photo.
export default function PageHeader({ kicker, title, text, photo }) {
  return (
    <section className="relative overflow-hidden bg-primary text-white">
      <StockPhoto name={photo} eager decorative className="absolute inset-y-0 right-0 h-full w-full lg:w-[68%] object-cover lg:[mask-image:linear-gradient(90deg,transparent,#000_38%)]" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/75 to-primary/15 lg:via-primary/45 lg:to-transparent" />
      <div className="relative mx-auto max-w-[1200px] px-5 lg:px-10 py-20 lg:py-28">
        {kicker && <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-accent">{kicker}</div>}
        <h1 className="mt-4 font-heading text-5xl lg:text-6xl font-semibold leading-[1.02] max-w-3xl">{title}</h1>
        {text && <p className="mt-5 text-lg text-white/80 max-w-xl">{text}</p>}
      </div>
      <PhotoCredit name={photo} />
    </section>
  );
}
