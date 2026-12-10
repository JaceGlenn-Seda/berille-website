// Branded HTML emails. Tables + inline styles so they render well in Gmail, Outlook and phones.
import { esc } from "./common.js";

const NAVY = "#003366", GOLD = "#C5A059", INK = "#1c2433", MUTED = "#6b7280", CREAM = "#FAF7F2", LINE = "#ece6da";
const SITE = "https://berillepublishers.com";
const WA = "https://wa.me/254119444111";
const money = (n) => "KES " + Number(n).toLocaleString("en-KE");

function layout({ preheader, title, body }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${CREAM};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:28px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid ${LINE};">
  <tr><td style="background:${NAVY};padding:28px 32px;">
    <img src="${SITE}/berille-logo-white.png" alt="Berille Publishers" height="34" style="display:block;height:34px;border:0;">
  </td></tr>
  <tr><td style="height:3px;background:${GOLD};line-height:3px;font-size:0;">&nbsp;</td></tr>
  <tr><td style="padding:34px 32px 8px;font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:15px;line-height:1.6;">${body}</td></tr>
  <tr><td style="padding:24px 32px 30px;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};"><tr><td style="padding-top:18px;font-size:12px;line-height:1.7;color:${MUTED};">
      <strong style="color:${NAVY};font-family:Georgia,serif;font-size:14px;">Berille Publishers</strong> &middot; Discipleship Through Literature<br>
      Speed Printers Building, 10 Kirinyaga Road, Nairobi<br>
      +254 119 444 111 &middot; +254 118 444 111 &middot; <a href="${SITE}" style="color:${NAVY};">berillepublishers.com</a>
    </td></tr></table>
  </td></tr>
</table>
</td></tr></table></body></html>`;
}

const button = (href, label, primary = true) =>
  `<a href="${href}" style="display:inline-block;padding:13px 22px;margin:4px 6px 4px 0;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;text-decoration:none;${
    primary ? `background:${NAVY};color:#ffffff;` : `background:#ffffff;color:${NAVY};border:1px solid ${NAVY};`
  }">${label}</a>`;

const heading = (kicker, text) =>
  `<div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">${kicker}</div>
   <h1 style="margin:8px 0 18px;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:30px;line-height:1.2;color:${NAVY};">${text}</h1>`;

function rows(lines) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 4px;font-size:14px;">${lines
    .map(([k, v, strong]) => `<tr>
      <td style="padding:10px 0;border-bottom:1px solid ${LINE};color:${MUTED};">${k}</td>
      <td align="right" style="padding:10px 0;border-bottom:1px solid ${LINE};color:${INK};${strong ? "font-weight:bold;" : ""}">${v}</td></tr>`)
    .join("")}</table>`;
}

export function quoteCustomerEmail(q) {
  const lines = [
    ["Service", esc(q.service)],
    ["Material", esc(q.material)],
    ...(q.service === "Paper printing" ? [["Printing", esc(q.sides)]] : []),
    ["Quantity", `${q.quantity.toLocaleString("en-KE")} ${q.service === "Paper printing" ? "sheets" : "pieces"}`],
    ["Price per unit", money(q.base)],
    ...(q.lamination ? [[`${esc(q.lamination)} film`, `+ ${money(q.lamAdd)} / unit`]] : []),
    ...(q.foil ? [[`${esc(q.foil)} foil`, `+ ${money(q.foilAdd)} / unit`]] : []),
  ];
  const body = `
    ${heading("Your print estimate", `Hello ${esc(q.name.split(" ")[0])}, here is your quote`)}
    <p style="margin:0 0 22px;">Thank you for choosing Berille. Here is the estimate for the job you built on our website.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NAVY};border-radius:14px;">
      <tr><td style="padding:22px 24px;font-family:Arial,Helvetica,sans-serif;">
        <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">Estimated total</div>
        <div style="margin-top:6px;font-family:Georgia,serif;font-size:36px;color:#ffffff;">${money(q.total)}</div>
        <div style="margin-top:4px;font-size:13px;color:#c9d3e0;">${money(q.unit)} per unit &times; ${q.quantity.toLocaleString("en-KE")}</div>
      </td></tr>
    </table>
    <h3 style="margin:28px 0 4px;font-family:Georgia,serif;font-weight:normal;font-size:19px;color:${NAVY};">Job details</h3>
    ${rows(lines)}
    <h3 style="margin:28px 0 8px;font-family:Georgia,serif;font-weight:normal;font-size:19px;color:${NAVY};">What happens next</h3>
    <p style="margin:0 0 6px;"><strong style="color:${GOLD};">1.</strong> Our team reviews your job and confirms the final price, usually within one working day.</p>
    <p style="margin:0 0 6px;"><strong style="color:${GOLD};">2.</strong> Send us your artwork or files by replying to this email or on WhatsApp.</p>
    <p style="margin:0 0 22px;"><strong style="color:${GOLD};">3.</strong> Once you approve, we print in Nairobi and let you know when it is ready.</p>
    ${button(WA, "Chat on WhatsApp")}${button(`${SITE}/print-prices`, "View price list", false)}
    <p style="margin:22px 0 0;font-size:12px;color:${MUTED};">This is an estimate based on our current rates. The final quote may change with artwork, size or finishing details.</p>`;
  return layout({ preheader: `Your estimate: ${money(q.total)}`, title: "Your Berille print quote", body });
}

export function quoteOfficeEmail(q) {
  const body = `
    ${heading("New quote request", `${esc(q.name)} &middot; ${money(q.total)}`)}
    ${rows([
      ["Name", esc(q.name)],
      ["Email", `<a href="mailto:${esc(q.email)}" style="color:${NAVY};">${esc(q.email)}</a>`],
      ["Phone", `<a href="tel:${esc(q.phone)}" style="color:${NAVY};">${esc(q.phone)}</a>`],
      ["Service", esc(q.service)],
      ["Material", esc(q.material)],
      ...(q.service === "Paper printing" ? [["Printing", esc(q.sides)]] : []),
      ["Quantity", q.quantity.toLocaleString("en-KE")],
      ["Film", q.lamination ? esc(q.lamination) : "None"],
      ["Foil", q.foil ? esc(q.foil) : "None"],
      ["Unit price", money(q.unit)],
      ["Estimated total", money(q.total), true],
    ])}
    <p style="margin:20px 0 0;">Reply to this email to answer ${esc(q.name.split(" ")[0])} directly.</p>`;
  return layout({ preheader: `${q.name} requested a ${q.service.toLowerCase()} quote`, title: "New quote request", body });
}

export function isbnCustomerEmail(r) {
  const body = `
    ${heading("ISBN registration", `Thank you, ${esc(r.name.split(" ")[0])}`)}
    <p style="margin:0 0 16px;">We have received your request for help registering an ISBN for <em style="color:${NAVY};">${esc(r.book_title)}</em>.</p>
    <p style="margin:0 0 22px;">A member of our team will contact you with the cost and the documents needed. An ISBN gives your book a unique identity so bookshops and libraries can list and order it.</p>
    ${button(WA, "Chat on WhatsApp")}${button(`${SITE}/publish`, "Publish with Berille", false)}`;
  return layout({ preheader: "We have your ISBN request", title: "Your ISBN request", body });
}

export function isbnOfficeEmail(r) {
  const body = `
    ${heading("New ISBN request", esc(r.book_title))}
    ${rows([
      ["Name", esc(r.name)],
      ["Email", `<a href="mailto:${esc(r.email)}" style="color:${NAVY};">${esc(r.email)}</a>`],
      ["Phone", r.phone ? `<a href="tel:${esc(r.phone)}" style="color:${NAVY};">${esc(r.phone)}</a>` : "Not given"],
      ["Book", esc(r.book_title)],
      ["Pages", r.pages || "Not given"],
    ])}
    ${r.description ? `<p style="margin:18px 0 0;color:${MUTED};">${esc(r.description).replace(/\n/g, "<br>")}</p>` : ""}`;
  return layout({ preheader: `${r.name} needs help with an ISBN`, title: "New ISBN request", body });
}

const fmtSpecs = (s = {}) =>
  [s.product, s.size && String(s.size).toUpperCase(), s.binding, s.pages && `${s.pages} pages`, s.ink, s.paper, s.finish && `${s.finish} film`]
    .filter(Boolean).map(esc).join(" · ");

export function submissionOfficeEmail(s, links) {
  const body = `
    ${heading("New manuscript submission", esc(s.title))}
    ${rows([
      ["Reference", `<strong>${esc(s.reference)}</strong>`],
      ["Author", esc(s.author_name)],
      ["Account email", `<a href="mailto:${esc(s.email)}" style="color:${NAVY};">${esc(s.email)}</a>`],
      ["Category", esc(s.category)],
      ["Format", fmtSpecs(s.specs) || "Not given"],
      ["Cover", s.cover_help ? "Wants Berille to design it" : s.cover_file ? "Uploaded" : "Not given"],
      ["ISBN help", s.isbn_requested ? "Yes" : "No"],
      ["Retail price", s.retail_price ? money(s.retail_price) : "Not set"],
    ])}
    ${s.description ? `<p style="margin:18px 0 0;color:${MUTED};">${esc(s.description).replace(/\n/g, "<br>")}</p>` : ""}
    <p style="margin:22px 0 10px;">Download the files (links work for 7 days; the files stay safe in storage after that):</p>
    ${links.manuscript ? button(links.manuscript, "Download manuscript") : ""}${links.cover ? button(links.cover, "Download cover", false) : ""}
    <p style="margin:16px 0 0;font-size:12px;color:${MUTED};">Files are kept privately in Supabase Storage → bucket <em>manuscripts</em>, in the author's folder.</p>`;
  return layout({ preheader: `${s.author_name} submitted ${s.title}`, title: "New manuscript", body });
}

export function submissionAuthorEmail(s) {
  const body = `
    ${heading("Manuscript received", `Thank you, ${esc(String(s.author_name).split(" ")[0])}`)}
    <p style="margin:0 0 16px;">We have received <em style="color:${NAVY};">${esc(s.title)}</em>. Your reference is <strong>${esc(s.reference)}</strong>.</p>
    <p style="margin:0 0 22px;">Our editorial team will review your manuscript and get back to you with next steps and a printing quote for your chosen format.</p>
    ${button(WA, "Chat on WhatsApp")}`;
  return layout({ preheader: "We have your manuscript", title: "Manuscript received", body });
}
