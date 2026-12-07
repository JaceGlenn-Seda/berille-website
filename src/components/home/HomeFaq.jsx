import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

const FAQ = [
  ["How much does it cost to print my book?", "Use the pricing calculator: choose size, pages, paper, binding and quantity and see the per-copy price in KES instantly. Bulk discounts start at 10 copies."],
  ["Do I keep the rights to my book?", "Yes. You always own your work. Berille prints and sells it on your behalf."],
  ["How do I get paid?", "You earn 80% of the profit on every sale (retail price minus print cost). Withdraw your balance to M-Pesa from your author dashboard."],
  ["Can readers read my book online?", "Yes. Opt in during publishing and readers can buy a 30-day (KES 250) or lifetime (KES 650) reading pass. Pages are watermarked and cannot be downloaded."],
  ["Can Berille design my cover?", "Absolutely. Upload your own or choose “Let Berille design it” in the publish wizard."],
  ["Where do I collect or how is it delivered?", "Collect free at Speed Printers Building, 10 Kirinyaga Road, or choose Nairobi courier (KES 300) or countrywide (KES 450)."],
];

export default function HomeFaq() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24">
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
