import PageHeader from "@/components/PageHeader";
import HomeFaq from "@/components/home/HomeFaq";
import JoinBand from "@/components/account/JoinBand";

export default function Faq() {
  return (
    <div className="bg-[#FAF7F2]">
      <PageHeader kicker="Help" title="Questions, answered." image="/merch/bookmark-1.webp" />
      <HomeFaq />
      <JoinBand />
    </div>
  );
}
