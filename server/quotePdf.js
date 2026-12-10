// Builds the PDF quotation attached to quote emails. Runs inside the Cloudflare Worker (pdf-lib is pure JS).
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const NAVY = rgb(0, 0.2, 0.4);
const GOLD = rgb(0.773, 0.627, 0.349);
const INK = rgb(0.11, 0.14, 0.2);
const MUTED = rgb(0.42, 0.45, 0.5);
const LINE = rgb(0.925, 0.902, 0.855);
const CREAM = rgb(0.98, 0.969, 0.949);
const money = (n) => "KES " + Number(n).toLocaleString("en-KE");

// Build the line items for a print quote.
export function quoteLines(q) {
  const unitLabel = q.service === "Paper printing" ? "sheets" : "pieces";
  const lines = [{
    item: `${q.service}: ${q.material}`,
    note: q.service === "Paper printing" ? q.sides : "",
    qty: q.quantity, rate: q.base, amount: q.base * q.quantity,
  }];
  if (q.lamination) lines.push({ item: `${q.lamination} film finish`, note: "Lamination add-on", qty: q.quantity, rate: q.lamAdd, amount: q.lamAdd * q.quantity });
  if (q.foil) lines.push({ item: `${q.foil} foil`, note: "Foil add-on", qty: q.quantity, rate: q.foilAdd, amount: q.foilAdd * q.quantity });
  return { lines, unitLabel };
}

export async function quotePdf(q, { logo } = {}) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Berille quotation ${q.ref}`);
  pdf.setAuthor("Berille Publishers");
  const page = pdf.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const M = 48;
  const text = (s, x, y, o = {}) => page.drawText(String(s), { x, y, size: o.size || 10, font: o.font || sans, color: o.color || INK });
  const right = (s, xr, y, o = {}) => { const f = o.font || sans, sz = o.size || 10; text(s, xr - f.widthOfTextAtSize(String(s), sz), y, o); };
  const spaced = (s, x, y, o = {}) => text(String(s).toUpperCase().split("").join(" "), x, y, { size: 7.5, font: bold, color: GOLD, ...o });

  // Header band
  page.drawRectangle({ x: 0, y: height - 120, width, height: 120, color: NAVY });
  page.drawRectangle({ x: 0, y: height - 123, width, height: 3, color: GOLD });
  if (logo) {
    const img = await pdf.embedPng(logo);
    const h = 40, w = (img.width / img.height) * h;
    page.drawImage(img, { x: M, y: height - 80, width: w, height: h });
  } else {
    text("Berille", M, height - 72, { size: 30, font: serif, color: rgb(1, 1, 1) });
  }
  right("QUOTATION", width - M, height - 58, { size: 22, font: serif, color: rgb(1, 1, 1) });
  right(q.ref, width - M, height - 76, { size: 10, color: rgb(0.85, 0.88, 0.93) });

  // Meta row
  let y = height - 170;
  spaced("Prepared for", M, y);
  spaced("Date", 330, y);
  spaced("Status", 450, y);
  y -= 18;
  text(q.name, M, y, { size: 13, font: serif });
  text(q.date, 330, y, { size: 11 });
  text("Estimate", 450, y, { size: 11 });
  y -= 15;
  text(q.email, M, y, { color: MUTED });
  y -= 13;
  text(q.phone, M, y, { color: MUTED });

  // Items table
  y -= 40;
  page.drawRectangle({ x: M, y: y - 8, width: width - 2 * M, height: 26, color: CREAM });
  spaced("Description", M + 12, y, { color: NAVY });
  right("QTY", 360, y, { size: 7.5, font: bold, color: NAVY });
  right("RATE", 445, y, { size: 7.5, font: bold, color: NAVY });
  right("AMOUNT", width - M - 12, y, { size: 7.5, font: bold, color: NAVY });
  y -= 30;
  const { lines, unitLabel } = quoteLines(q);
  for (const l of lines) {
    text(l.item, M + 12, y, { size: 11 });
    if (l.note) text(l.note, M + 12, y - 13, { size: 8.5, color: MUTED });
    right(`${l.qty.toLocaleString("en-KE")}`, 360, y, { size: 10.5 });
    right(money(l.rate), 445, y, { size: 10.5 });
    right(money(l.amount), width - M - 12, y, { size: 10.5 });
    y -= l.note ? 26 : 14;
    page.drawLine({ start: { x: M, y }, end: { x: width - M, y }, thickness: 0.6, color: LINE });
    y -= 22;
  }

  // Totals
  y += 2;
  right("Price per unit", 445, y, { color: MUTED });
  right(money(q.unit), width - M - 12, y);
  y -= 18;
  right(`Quantity (${unitLabel})`, 445, y, { color: MUTED });
  right(q.quantity.toLocaleString("en-KE"), width - M - 12, y);
  y -= 46;
  page.drawRectangle({ x: 300, y: y - 16, width: width - M - 300, height: 46, color: NAVY });
  text("ESTIMATED TOTAL", 316, y + 6, { size: 7.5, font: bold, color: GOLD });
  right(money(q.total), width - M - 16, y - 2, { size: 20, font: serif, color: rgb(1, 1, 1) });

  // Notes
  y -= 70;
  spaced("Next steps", M, y);
  const steps = [
    "1.  Our team reviews your job and confirms the final price, usually within one working day.",
    "2.  Send your artwork or files by replying to the email or on WhatsApp: +254 119 444 111.",
    "3.  Once you approve, we print in Nairobi and let you know when it is ready to collect.",
  ];
  y -= 18;
  for (const s of steps) { text(s, M, y, { size: 10 }); y -= 16; }
  y -= 10;
  text("This is an estimate based on our current rates. The final quote may change with artwork, size or finishing details.", M, y, { size: 8.5, color: MUTED });

  // Footer
  page.drawLine({ start: { x: M, y: 92 }, end: { x: width - M, y: 92 }, thickness: 0.6, color: LINE });
  text("Berille Publishers", M, 72, { size: 12, font: serif, color: NAVY });
  text("Discipleship Through Literature", M, 58, { size: 8.5, color: MUTED });
  right("Speed Printers Building, 10 Kirinyaga Road, Nairobi", width - M, 72, { size: 8.5, color: MUTED });
  right("+254 119 444 111  ·  +254 118 444 111  ·  berillepublishers.com", width - M, 58, { size: 8.5, color: MUTED });

  return pdf.save();
}
