import { Cta, Icon, SERVICES } from "./shared";

// 3 · The shelf: the six services are six Berille books standing on a shelf.
function Book({ s, i }) {
  const tall = ["lg:h-[330px]", "lg:h-[296px]", "lg:h-[348px]", "lg:h-[310px]", "lg:h-[336px]", "lg:h-[290px]"][i];
  return (
    <li className="group flex items-end">
      <div className={`relative w-full h-[232px] ${tall} flex flex-col items-center px-3 pt-6 pb-5 text-center transition-transform duration-300 lg:group-hover:-translate-y-3 shadow-[14px_10px_26px_-10px_rgba(0,18,40,0.55)]`}
        style={{ background: `linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(0,0,0,.05) 4%, rgba(255,255,255,.16) 6%, rgba(0,0,0,.10) 9%, rgba(255,255,255,0) 14%), ${s.colour}`, color: s.ink }}>
        <h3 className="font-heading text-[1.7rem] lg:text-[2.1rem] font-semibold leading-none">{s.name}</h3>
        <span className="mt-3 h-px w-10" style={{ background: s.ink, opacity: .5 }} />
        <Icon art={s.art} className="my-auto w-[78px] h-[78px] lg:w-[112px] lg:h-[112px] drop-shadow-[0_6px_10px_rgba(0,15,35,0.35)]" />
        <p className="text-[12.5px] lg:text-[13.5px] leading-snug opacity-90">{s.text}</p>
      </div>
    </li>
  );
}
const Board = ({ className = "" }) => <div aria-hidden="true" className={`h-5 bg-gradient-to-b from-[#B98B4E] to-[#8C6230] shadow-[0_22px_30px_-14px_rgba(60,35,5,0.45)] ${className}`} />;

export default function V3Shelf() {
  return (
    <div className="bg-[#F3E9D6]">
      <section className="mx-auto max-w-[1240px] px-5 lg:px-8 pt-16 lg:pt-20 text-center">
        <h1 className="font-heading italic font-semibold text-primary text-[clamp(2.9rem,7vw,6rem)] leading-[0.95]">Discipleship Through Literature</h1>
        <p className="mt-6 text-lg lg:text-xl text-foreground/75">Everything on this shelf opens with one free account.</p>
        <Cta centre className="mt-8" />
      </section>
      <section className="mt-14 lg:mt-12 pb-24 lg:pb-28" aria-label="What you can do with a Berille account">
        <div className="hidden lg:block">
          <ul className="mx-auto max-w-[1180px] px-8 grid grid-cols-6 gap-3 items-end">{SERVICES.map((s, i) => <Book key={s.name} s={s} i={i} />)}</ul>
          <Board />
        </div>
        <div className="lg:hidden space-y-10">
          {[0, 2, 4].map((k) => (
            <div key={k}><ul className="px-8 grid grid-cols-2 gap-4 items-end">{SERVICES.slice(k, k + 2).map((s, i) => <Book key={s.name} s={s} i={k + i} />)}</ul><Board className="mx-3" /></div>
          ))}
        </div>
      </section>
    </div>
  );
}
