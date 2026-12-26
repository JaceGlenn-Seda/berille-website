import StockPhoto from "@/components/StockPhoto";
import { Cta, Icon, SERVICES } from "./shared";

// 2 · One screen: the whole message without scrolling. Words left, a reader right, services along the bottom.
export default function V2OneScreen() {
  return (
    <div className="bg-[#FBF7EF]">
      <section className="lg:min-h-[calc(100vh-68px)] grid lg:grid-cols-[1.08fr_1fr] lg:grid-rows-[1fr_auto]">
        <div className="order-2 lg:order-1 flex flex-col justify-center px-6 lg:pl-[max(28px,6vw)] lg:pr-14 py-12 lg:py-14">
          <h1 className="font-heading font-semibold text-primary text-[clamp(3rem,6.1vw,6rem)] leading-[0.95]">Discipleship Through Literature</h1>
          <p className="mt-6 text-lg lg:text-xl text-foreground/75 max-w-md">Read, publish and print with Berille. One free account does it all.</p>
          <Cta className="mt-9" />
        </div>
        <div className="order-1 lg:order-2 relative h-[46vh] lg:h-auto overflow-hidden bg-[#101820]">
          <StockPhoto name="aboutRound" sizes="(min-width:1024px) 50vw, 100vw" eager className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <ul className="order-3 lg:col-span-2 bg-primary text-white grid grid-cols-3 lg:grid-cols-6">
          {SERVICES.map((s) => (
            <li key={s.name} className="flex flex-col lg:flex-row items-center justify-center gap-2 lg:gap-3 py-6 lg:py-5">
              <Icon art={s.art} className="w-14 h-14 lg:w-14 lg:h-14" /><span className="text-base lg:text-lg">{s.name}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
