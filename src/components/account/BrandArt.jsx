// Collages for the sign-in pages and pop-ups: cut-outs of real Berille products on brand colours.
const SCENES = {
  reader: { bg: "#DDAE4F", disc: "#003366", floor: "#FBF5E8", items: [
    ["tote-2", "right-0 top-[4%] w-[54%]", 0], ["notebook-3", "left-[4%] bottom-[7%] w-[66%]", 1], ["bottle-1", "right-[5%] bottom-[7%] w-[20%]", 0]] },
  author: { bg: "#003366", disc: "#DDAE4F", floor: "#FBF5E8", items: [
    ["notebook-3", "left-[8%] top-[24%] w-[84%]", 1], ["bottle-2", "right-[5%] bottom-[7%] w-[37%]", 0]] },
  print: { bg: "#C9DAEE", disc: "#DDAE4F", floor: "#003366", items: [
    ["umbrella-1", "right-[3%] top-[6%] w-[48%]", 1], ["giftbag-1", "left-[7%] bottom-[8%] w-[74%]", 0], ["bottle-1", "right-[4%] bottom-[6%] w-[24%]", 0]] },
};

export default function BrandArt({ scene = "reader", className = "" }) {
  const s = SCENES[scene] || SCENES.reader;
  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`} style={{ background: s.bg }}>
      <div className="absolute left-1/2 top-[12%] w-[86%] aspect-square -translate-x-1/2 rounded-full" style={{ background: s.disc }} />
      <div className="absolute inset-x-0 bottom-0 h-[17%]" style={{ background: s.floor }} />
      {s.items.map(([src, pos, float]) => (
        <img key={src} src={`/art/${src}.webp`} alt="" className={`absolute drop-shadow-[0_22px_22px_rgba(0,20,45,0.35)] ${float ? "motion-safe:animate-[brandFloat_7s_ease-in-out_infinite]" : ""} ${pos}`} />
      ))}
    </div>
  );
}
