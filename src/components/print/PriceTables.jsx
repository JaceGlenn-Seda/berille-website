import { byCategory, itemsOf, rateFor } from "@/lib/printRates";
import { kes } from "@/lib/brand";

const price = (r) => (r && typeof r.price_kes === "number" ? kes(r.price_kes) : "Price on request");

function Table({ title, head, children, note }) {
  return (
    <div>
      <h3 className="font-heading text-2xl text-primary font-semibold mb-4">{title}</h3>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm min-w-[420px]">
          <thead className="bg-secondary text-left font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <tr>{head.map((h) => <th key={h} className="px-5 py-3 font-normal">{h}</th>)}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

const Row = ({ cells }) => (
  <tr className="border-t border-border/70">
    {cells.map((c, i) => <td key={i} className={`px-5 py-3 ${i === 0 ? "font-medium" : "text-muted-foreground"}`}>{c}</td>)}
  </tr>
);

export default function PriceTables({ rows }) {
  const paper = itemsOf(rows, "Paper printing");
  const stickers = itemsOf(rows, "Stickers");
  const banners = itemsOf(rows, "Banners");
  const lamination = byCategory(rows, "Lamination");
  const foil = byCategory(rows, "Foil");

  return (
    <div className="space-y-14">
      <Table title="Paper printing" head={["Paper", "Single-sided (per sheet)", "Double-sided (per sheet)"]}>
        {paper.map((item) => (
          <Row key={item} cells={[item, price(rateFor(rows, "Paper printing", item, "Single-sided")), price(rateFor(rows, "Paper printing", item, "Double-sided"))]} />
        ))}
      </Table>

      <div className="grid gap-10 md:grid-cols-2">
        <Table title="Stickers" head={["Finish", "Price"]}>
          {stickers.map((item) => <Row key={item} cells={[item, price(rateFor(rows, "Stickers", item))]} />)}
        </Table>
        <Table title="Banners" head={["Material", "Price"]}>
          {banners.map((item) => <Row key={item} cells={[item, price(rateFor(rows, "Banners", item))]} />)}
        </Table>
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <Table title="Lamination film (add-on)" head={["Finish", "Price per unit"]}>
          {lamination.map((r) => <Row key={r.id} cells={[r.item, price(r)]} />)}
        </Table>
        <Table title="Foil (add-on)" head={["Foil", "Price per unit"]}>
          {foil.map((r) => <Row key={r.id} cells={[r.item, price(r)]} />)}
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">Prices per unit. Final quote confirmed by our team.</p>
    </div>
  );
}
