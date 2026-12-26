// Page header for the company pages, on a real Berille photo.
export default function PageHeader({ kicker, title, text, image = "/merch/notebook-3.webp" }) {
  return (
    <section className="relative overflow-hidden bg-primary text-white">
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover object-right opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/30" />
      <div className="relative mx-auto max-w-[1200px] px-5 lg:px-10 py-16 lg:py-20">
        {kicker && <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-accent">{kicker}</div>}
        <h1 className="mt-4 font-heading text-5xl lg:text-6xl font-semibold leading-[1.02] max-w-3xl">{title}</h1>
        {text && <p className="mt-5 text-lg text-white/75 max-w-2xl">{text}</p>}
      </div>
    </section>
  );
}
