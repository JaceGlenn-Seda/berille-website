import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

const FAQ = [
  ["How much does it cost to print my book?", "Book printing is quoted by our team for your exact size, pages, paper and binding. Start a submission or WhatsApp us and we'll send you a quote. For paper printing, stickers and banners, our pricing calculator shows the shop rates."],
  ["Do I keep the rights to my book?", "Yes. You always own your work. Berille prints and sells it on your behalf."],
  ["How do I get paid?", "You earn on every copy sold through Berille. We agree your share with you before your book goes on sale, and pay out to M-Pesa."],
  ["Can readers read my book online?", "Yes. Opt in during publishing and readers can read a free sample in their browser. Pages are watermarked and cannot be downloaded. Paid reading passes are coming soon."],
  ["Can Berille design my cover?", "Absolutely. Upload your own or choose “Let Berille design it” in the publish wizard."],
  ["Where do I collect or how is it delivered?", "Collect free at Speed Printers Building, 10 Kirinyaga Road, or ask for delivery and our team will confirm the fee with you."],
];

export default function HomeFaq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-24 scroll-mt-28">
      <h2 className="text-4xl lg:text-5xl text-primary font-semibold text-center mb-10">Frequently Asked Questions</h2>
      <Accordion type="single" collapsible>
        {FAQ.map(([q, a], i) => (
          <AccordionItem key={i} value={`q${i}`}>
            <AccordionTrigger className="text-left font-heading text-xl">{q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
