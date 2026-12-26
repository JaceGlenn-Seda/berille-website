import StockPhoto from "@/components/StockPhoto";
import PageHeader from "@/components/PageHeader";
import JoinBand from "@/components/account/JoinBand";
import { ADDRESS } from "@/lib/brand";

const PROCESS = ["Initiating", "Planning", "Executing", "Monitoring", "Delivery"];

export default function About() {
  return (
    <div className="bg-[#FAF7F2]">
      <PageHeader kicker="About Berille" title="Discipleship Through Literature" text="A Nairobi publishing house helping authors, churches and organisations reach their readers." photo="about" />
      <section className="mx-auto max-w-[1200px] px-5 lg:px-10 py-20 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <h2 className="font-heading text-4xl lg:text-5xl text-primary font-semibold leading-[1.05]">We transform bold ideas into beautiful results.</h2>
          <p className="mt-6 text-lg text-foreground/70">Our purpose is to help authors, churches and organisations reach their audiences through quality printing, publishing and merchandise. Our greatest emphasis is on quality and affordability. At Berille, you really are in control of your own project and we are your partner. We help you achieve your goal just how you dream it.</p>
          <ol className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {PROCESS.map((p, i) => <li key={p} className="font-heading italic text-2xl text-primary"><span className="font-body not-italic text-xs text-[#A8833E] mr-1">{i + 1}</span>{p}</li>)}
          </ol>
          <p className="mt-8 text-sm text-foreground/60">Visit us at {ADDRESS}.</p>
        </div>
        <div className="relative mx-auto w-full max-w-[480px] aspect-square rounded-full overflow-hidden border border-primary/30 p-2">
          <StockPhoto name="aboutRound" sizes="480px" className="w-full h-full object-cover rounded-full" />
        </div>
      </section>
      <JoinBand />
    </div>
  );
}
