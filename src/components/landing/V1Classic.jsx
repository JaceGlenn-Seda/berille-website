import { IMG } from "@/lib/brand";
import StockPhoto from "@/components/StockPhoto";
import { Cta, Icon, SERVICES } from "./shared";

// 1 · The classic: the approved centred hero, one calm row of services, one closing invitation.
export default function V1Classic() {
  return (
    <div className="bg-white">
      <section className="relative min-h-[88vh] flex items-center justify-center text-center text-white overflow-hidden bg-[#0a2c50]">
        <img src={IMG.hero} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#001a33]/45 lg:bg-transparent lg:bg-gradient-to-b lg:from-[#001a33]/80 lg:via-[#003366]/65 lg:to-[#001a33]/85" />
        <div className="relative px-6 py-24 max-w-4xl">
          <div className="text-[11px] font-medium uppercase tracking-[0.3em] text-white/70 mb-6">Berille Publishers</div>
          <h1 className="font-heading italic font-semibold text-[#C9A55E] text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] [text-shadow:0_2px_18px_rgba(0,15,35,0.6)] lg:[text-shadow:none]">Discipleship Through Literature</h1>
          <p className="mt-7 text-lg md:text-xl text-white/90 max-w-xl mx-auto">Read, publish and print with Berille, all from one free account.</p>
          <Cta dark centre className="mt-10" />
        </div>
      </section>
      <section className="mx-auto max-w-[1160px] px-6 py-24 lg:py-32">
        <h2 className="font-heading text-4xl lg:text-6xl font-semibold text-primary text-center leading-tight">One account. Everything Berille does.</h2>
        <ul className="mt-16 lg:mt-20 grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-14 lg:gap-y-20">
          {SERVICES.map((s) => (
            <li key={s.name} className="text-center">
              <Icon art={s.art} className="mx-auto w-28 h-28 lg:w-36 lg:h-36" />
              <h3 className="mt-5 font-heading text-2xl lg:text-3xl font-semibold text-primary">{s.name}</h3>
              <p className="mt-2 mx-auto max-w-[250px] text-[15px] lg:text-base text-foreground/65">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="relative overflow-hidden bg-primary lg:bg-[#0c1620] text-white">
        <picture><source media="(min-width:1024px)" srcSet="/photos/wide-login.webp" /><StockPhoto name="aboutRound" decorative className="relative block w-full h-[92vw] lg:absolute lg:inset-0 lg:h-full object-cover lg:!object-right" /></picture>
        <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#001f3f] via-[#001f3f]/60 to-transparent" />
        <div className="relative mx-auto max-w-[1160px] px-6 py-14 lg:py-36">
          <h2 className="font-heading text-4xl lg:text-6xl font-semibold leading-tight max-w-lg">Your next chapter starts here.</h2>
          <Cta dark className="mt-9" />
        </div>
      </section>
    </div>
  );
}
