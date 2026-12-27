// Branded HTML emails. Tables + inline styles so they render well in Gmail, Outlook and phones.
import { esc } from "./common.js";
import { quoteLines } from "./quotePdf.js";

const NAVY = "#003366", GOLD = "#C5A059", INK = "#1c2433", MUTED = "#6b7280", CREAM = "#F6F2EA", LINE = "#ece6da";
const SITE = "https://berillepublishers.com";
const WA = "https://wa.me/254119444111";
const money = (n) => "KES " + Number(n).toLocaleString("en-KE");

function layout({ preheader, title, body, banner = "", team = false }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap" rel="stylesheet"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f1efea;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1efea;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;">
  ${banner ? `<tr><td style="line-height:0;font-size:0;">${banner}</td></tr>` : `<tr><td style="background:#ffffff;padding:26px 36px 22px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="middle"><a href="${SITE}"><img src="${SITE}/berille-logo-navy-sm.png" alt="Berille Publishers" height="44" style="display:block;height:44px;width:auto;border:0;"></a></td>
      <td valign="middle" align="right" style="padding-left:16px;"><img src="${SITE}/email/tagline.png" alt="Discipleship Through Literature" width="250" style="display:block;width:250px;max-width:100%;height:auto;border:0;"></td>
    </tr></table>
  </td></tr>`}
  <tr><td style="height:3px;background:${GOLD};line-height:3px;font-size:0;">&nbsp;</td></tr>
  <tr><td style="padding:44px 36px 12px;font-family:Arial,Helvetica,sans-serif;color:${INK};font-size:15px;line-height:1.65;">${body}</td></tr>
  <tr><td style="padding:28px 36px 36px;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};"><tr>
      <td style="padding-top:22px;font-size:12px;line-height:1.8;color:${MUTED};">
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:${NAVY};line-height:1;margin-bottom:8px;">Berille</div>
        Speed Printers Building, 10 Kirinyaga Road, Nairobi<br>
        +254 119 444 111 &middot; +254 118 444 111<br>
        <a href="${SITE}" style="color:${NAVY};text-decoration:none;">berillepublishers.com</a>
      </td>
    </tr></table>
  </td></tr>
</table>
<div style="max-width:620px;margin:14px auto 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#9a9a9a;text-align:center;">${team ? "Sent to the Berille team by berillepublishers.com." : "You received this email because you used a form on berillepublishers.com."}</div>
</td></tr></table></body></html>`;
}

const button = (href, label, primary = true) =>
  `<a href="${href}" style="display:inline-block;padding:15px 26px;margin:4px 8px 4px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;text-decoration:none;${
    primary ? `background:${NAVY};color:#ffffff;` : `background:#ffffff;color:${NAVY};border:1px solid ${NAVY};`
  }">${label}</a>`;

const heading = (kicker, text) =>
  `<div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">${kicker}</div>
   <h1 style="margin:12px 0 18px;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:34px;line-height:1.15;color:${NAVY};">${text}</h1>`;

function rows(lines) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 4px;font-size:14px;">${lines
    .map(([k, v, strong]) => `<tr>
      <td style="padding:11px 0;border-bottom:1px solid ${LINE};color:${MUTED};">${k}</td>
      <td align="right" style="padding:11px 0;border-bottom:1px solid ${LINE};color:${INK};${strong ? "font-weight:bold;" : ""}">${v}</td></tr>`)
    .join("")}</table>`;
}

const kicker = (t) => `<div style="margin:34px 0 10px;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">${t}</div>`;

// Itemised quote table, same layout as the PDF quotation.
function itemsTable(q) {
  const { lines, unitLabel } = quoteLines(q);
  const th = (t, align = "left") => `<td align="${align}" style="padding:10px 12px;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${NAVY};font-weight:bold;background:${CREAM};">${t}</td>`;
  const rowsHtml = lines.map((l) => `<tr>
      <td style="padding:14px 12px;border-bottom:1px solid ${LINE};font-size:14px;color:${INK};">${esc(l.item)}${l.note ? `<div style="font-size:12px;color:${MUTED};margin-top:2px;">${esc(l.note)}</div>` : ""}</td>
      <td align="right" style="padding:14px 12px;border-bottom:1px solid ${LINE};font-size:14px;color:${INK};white-space:nowrap;">${l.qty.toLocaleString("en-KE")}</td>
      <td align="right" style="padding:14px 12px;border-bottom:1px solid ${LINE};font-size:14px;color:${INK};white-space:nowrap;">${money(l.rate)}</td>
      <td align="right" style="padding:14px 12px;border-bottom:1px solid ${LINE};font-size:14px;color:${INK};white-space:nowrap;">${money(l.amount)}</td></tr>`).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;">
    <tr>${th("Description")}${th("Qty", "right")}${th("Rate", "right")}${th("Amount", "right")}</tr>${rowsHtml}
    <tr><td colspan="3" align="right" style="padding:14px 12px 4px;font-size:13px;color:${MUTED};">Price per unit</td><td align="right" style="padding:14px 12px 4px;font-size:14px;white-space:nowrap;">${money(q.unit)}</td></tr>
    <tr><td colspan="3" align="right" style="padding:4px 12px 14px;font-size:13px;color:${MUTED};">Quantity (${unitLabel})</td><td align="right" style="padding:4px 12px 14px;font-size:14px;">${q.quantity.toLocaleString("en-KE")}</td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NAVY};margin-top:4px;"><tr>
    <td style="padding:20px 22px;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">Estimated total</td>
    <td align="right" style="padding:20px 22px;font-family:Georgia,'Times New Roman',serif;font-size:30px;color:#ffffff;white-space:nowrap;">${money(q.total)}</td>
  </tr></table>`;
}

export function quoteCustomerEmail(q) {
  const body = `
    ${heading(`Quotation &middot; ${esc(q.ref)}`, `Hello ${esc(q.name.split(" ")[0])},<br>here is your print quote.`)}
    <p style="margin:0 0 6px;color:${MUTED};">Thank you for choosing Berille. Below is the estimate for the job you built on our website. A PDF copy is attached for your records.</p>
    ${kicker(`Your job &middot; ${esc(q.date)}`)}
    ${itemsTable(q)}
    ${kicker("What happens next")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
      ${[["01", "We confirm your price", "Our team reviews the job and confirms the final price, usually within one working day."],
         ["02", "Send your artwork", "Reply to this email or send your files on WhatsApp."],
         ["03", "We print in Nairobi", "Once you approve, we print and let you know when it is ready to collect."]]
        .map(([n, t, d]) => `<tr><td valign="top" style="padding:8px 16px 8px 0;font-family:Georgia,serif;font-size:22px;color:${GOLD};width:34px;">${n}</td>
          <td style="padding:8px 0;border-bottom:1px solid ${LINE};"><strong style="color:${NAVY};">${t}</strong><br><span style="color:${MUTED};">${d}</span></td></tr>`).join("")}
    </table>
    <div style="margin:30px 0 4px;">${button(WA, "Chat on WhatsApp")}${button(`${SITE}/pricing`, "Build another quote", false)}</div>
    <p style="margin:22px 0 0;font-size:12px;color:${MUTED};">This is an estimate based on our current rates. The final quote may change with artwork, size or finishing details.</p>`;
  return layout({ preheader: `Quotation ${q.ref}: ${money(q.total)}`, title: `Berille quotation ${q.ref}`, body });
}

export function quoteOfficeEmail(q) {
  const body = `
    ${heading(`New quote request &middot; ${esc(q.ref)}`, `${esc(q.name)} &middot; ${money(q.total)}`)}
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

export function subscriberEmail() {
  const body = `
    ${heading("You're on the list", "Welcome to Berille")}
    <p style="margin:0 0 16px;">Thank you for signing up. We'll send you new releases from the Berille Bookstore, publishing tips and news from our Nairobi shop.</p>
    <p style="margin:0 0 22px;color:${MUTED};">Have a manuscript ready? You can start your book on our website any time.</p>
    ${button(`${SITE}/bookstore`, "Browse the bookstore")}${button(`${SITE}/publish`, "Publish your book", false)}`;
  return layout({ preheader: "You're on the Berille list", title: "Welcome to Berille", body });
}

export function subscriberOfficeEmail(email) {
  const body = `
    ${heading("New newsletter subscriber", esc(email))}
    <p style="margin:0;">Someone signed up from the website footer. Add them to the newsletter list.</p>`;
  return layout({ preheader: `New subscriber: ${email}`, title: "New subscriber", body });
}

// ---- Orders (Phase 3) ----------------------------------------------------
const FULFIL = { pending: "Received", processing: "Being prepared", ready: "Ready for collection", collected: "Collected", delivered: "Delivered", cancelled: "Cancelled" };
const SERIF = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const CHANNEL = { mobile_money: "M-Pesa", card: "Card", bank: "Bank", bank_transfer: "Bank transfer", ussd: "USSD" };
const fmtDate = (d) => new Date(d || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });

// A small book cover: the real cover photo if the book has one, otherwise the same coloured cover the website draws.
function coverTile(i) {
  if (i.cover_image && /^https:\/\//.test(i.cover_image))
    return `<img src="${esc(i.cover_image)}" width="64" height="94" alt="" style="display:block;width:64px;height:94px;object-fit:cover;border:0;">`;
  const bg = /^#[0-9a-f]{3,8}$/i.test(i.cover_colour || "") ? i.cover_colour : NAVY;
  return `<table role="presentation" width="64" cellpadding="0" cellspacing="0" style="width:64px;height:94px;background:${bg};"><tr>
    <td valign="top" style="height:94px;padding:9px 7px;border-left:3px solid rgba(0,0,0,.25);">
      <div style="font-family:${SERIF};font-size:11px;line-height:1.15;color:#ffffff;">${esc(String(i.title || "").slice(0, 40))}</div>
      <div style="margin-top:6px;width:18px;height:1px;background:${GOLD};font-size:0;line-height:0;">&nbsp;</div>
    </td></tr></table>`;
}
function orderItems(o) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${(o.items || []).map((i) => `<tr>
    <td width="64" valign="top" style="padding:16px 18px 16px 0;border-bottom:1px solid ${LINE};">${coverTile(i)}</td>
    <td valign="top" style="padding:16px 0;border-bottom:1px solid ${LINE};font-family:Arial,Helvetica,sans-serif;">
      <div style="font-family:${SERIF};font-size:21px;line-height:1.2;color:${NAVY};">${esc(i.title)}</div>
      ${i.author ? `<div style="margin-top:3px;font-size:13px;color:${MUTED};">${esc(i.author)}</div>` : ""}
      <div style="margin-top:10px;font-size:10px;letter-spacing:2px;line-height:1.7;text-transform:uppercase;color:${GOLD};font-weight:bold;">${esc(i.kind === "online" ? (i.passType === "30_day" ? "Read online · 30 days" : "Read online") : i.format || "Print")} &nbsp;&middot;&nbsp; <span style="white-space:nowrap;">Qty ${i.qty}</span></div>
    </td>
    <td valign="top" align="right" style="padding:16px 0 16px 12px;border-bottom:1px solid ${LINE};font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${INK};white-space:nowrap;">${money(i.price * i.qty)}</td>
  </tr>`).join("")}</table>`;
}
const totalBand = (label, amount) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NAVY};margin-top:18px;"><tr>
  <td style="padding:20px 22px;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">${label}</td>
  <td align="right" style="padding:20px 22px;font-family:${SERIF};font-size:32px;color:#ffffff;white-space:nowrap;">${money(amount)}</td></tr></table>`;
// Order number on its own line (it's long), then the other facts side by side. Fits phones.
const fact = ([k, v]) => `<div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">${k}</div>
    <div style="margin-top:5px;font-size:14px;color:${INK};font-weight:bold;white-space:nowrap;">${v}</div>`;
const facts = ([head, ...rest]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};margin:6px 0 8px;font-family:Arial,Helvetica,sans-serif;">
  <tr><td colspan="${rest.length}" style="padding:16px 18px 0;">${fact(head)}</td></tr>
  <tr>${rest.map((f) => `<td valign="top" style="padding:14px 18px 16px;">${fact(f)}</td>`).join("")}</tr></table>`;
// Three-step "what happens next" line: done steps in gold, the rest in grey.
function steps(list, doneCount) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:4px;">${list.map(([t, d], k) => `<tr>
    <td width="34" valign="top" style="padding:0 0 18px;">
      <div style="width:26px;height:26px;line-height:26px;text-align:center;border-radius:13px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;${k < doneCount ? `background:${GOLD};color:#ffffff;` : `background:#ffffff;color:${MUTED};border:1px solid ${LINE};line-height:24px;width:24px;height:24px;`}">${k < doneCount ? "&#10003;" : k + 1}</div></td>
    <td valign="top" style="padding:3px 0 18px;font-family:Arial,Helvetica,sans-serif;">
      <div style="font-size:14px;color:${k < doneCount ? NAVY : INK};font-weight:bold;">${t}</div>
      <div style="margin-top:2px;font-size:13px;color:${MUTED};line-height:1.5;">${d}</div></td></tr>`).join("")}</table>`;
}
const collectCard = () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};margin-top:8px;"><tr>
  <td style="padding:18px 20px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${INK};line-height:1.6;">
    <div style="font-family:${SERIF};font-size:19px;color:${NAVY};margin-bottom:4px;">Where to collect</div>
    Berille Publishers, Speed Printers Building<br>10 Kirinyaga Road, Nairobi<br>
    <span style="color:${MUTED};">Bring your order number. Questions? Call +254 119 444 111.</span></td></tr></table>`;
// Linked so Gmail doesn't put a download button on it.
const banner = `<a href="${SITE}" style="display:block;line-height:0;"><img src="${SITE}/email/receipt-banner.jpg" width="620" alt="Berille Publishers · Discipleship Through Literature" style="display:block;width:100%;max-width:620px;height:auto;border:0;"></a>`;

export function orderCustomerEmail(o) {
  const items = o.items || [];
  const hasOnline = items.some((i) => i.kind === "online"), hasPhysical = items.some((i) => i.kind !== "online");
  const deliver = o.delivery_method === "deliver";
  const first = esc(String(o.buyer_name || "").split(" ")[0] || "reader");
  const next = hasPhysical
    ? steps([["Payment received", "Thank you. Your order is confirmed."], ["We prepare your books", "Our team picks and packs your order."], deliver ? ["On its way", "We'll call you to arrange delivery."] : ["Ready to collect", "We'll email you the moment it's ready at Kirinyaga Road."]], 1)
    : steps([["Payment received", "Thank you. Your order is confirmed."], ["Your reading pass is active", "Open your book any time from My library."]], 2);
  const body = `
    ${heading("Payment received &#10003;", `Thank you, ${first}`)}
    <p style="margin:0 0 20px;">Your order is confirmed and paid. ${hasOnline && !hasPhysical ? "Your book is ready to read now." : "Here's your receipt and what happens next."}</p>
    ${facts([["Order", esc(o.reference)], ["Date", fmtDate(o.paid_at)], ["Paid with", esc(CHANNEL[o.paystack_channel] || "Paystack")]])}
    ${kicker("Your books")}${orderItems(o)}
    ${hasPhysical ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;"><tr><td style="padding:14px 0 0;color:${MUTED};">${deliver ? "Delivery" : "Collection"}</td><td align="right" style="padding:14px 0 0;color:${INK};">${deliver ? "Fee confirmed by our team" : "Free, at Kirinyaga Road"}</td></tr></table>` : ""}
    ${totalBand("Total paid", o.amount)}
    ${kicker("What happens next")}${next}
    ${hasPhysical && !deliver ? collectCard() : ""}
    <div style="margin-top:28px;">${hasOnline ? button(`${SITE}/account?tab=library`, "Start reading") + button(`${SITE}/account?tab=orders`, "View my order", false) : button(`${SITE}/account?tab=orders`, "View my order") + button(WA, "Chat on WhatsApp", false)}</div>`;
  return layout({ preheader: `Order ${o.reference} confirmed · ${money(o.amount)} paid`, title: "Order confirmed", body, banner });
}
// Kenyan number → WhatsApp link (07.. / 01.. / +254..), or null.
const waLink = (phone) => {
  let d = String(phone || "").replace(/\D/g, "");
  if (/^0[17]\d{8}$/.test(d)) d = "254" + d.slice(1);
  return /^254[17]\d{8}$/.test(d) ? `https://wa.me/${d}` : null;
};
const fmtTime = (d) => new Date(d || Date.now()).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Nairobi" });

// For the Berille team: what was bought, who to contact, and what to do next.
export function orderOfficeEmail(o) {
  const items = o.items || [];
  const deliver = o.delivery_method === "deliver";
  const physical = items.filter((i) => i.kind !== "online");
  const online = items.filter((i) => i.kind === "online");
  const count = physical.reduce((n, i) => n + Number(i.qty || 0), 0);
  const wa = waLink(o.buyer_phone);
  const link = (href, text) => `<a href="${href}" style="color:${NAVY};text-decoration:underline;">${text}</a>`;
  const todo = physical.length
    ? steps([["Paid", `${money(o.amount)} received by ${esc(CHANNEL[o.paystack_channel] || "Paystack")} at ${fmtTime(o.paid_at)}.`],
        ["Pick and pack", `${count} ${count === 1 ? "copy" : "copies"} (list below). Mark the order <strong>Being prepared</strong> in the dashboard.`],
        deliver ? ["Arrange delivery", "Call the customer to agree the delivery fee and time, then mark it <strong>Delivered</strong>."]
                : ["Mark it ready", "Mark it <strong>Ready</strong> in the dashboard. The customer gets the \"ready to collect\" email automatically."]], 1)
    : steps([["Paid", `${money(o.amount)} received by ${esc(CHANNEL[o.paystack_channel] || "Paystack")} at ${fmtTime(o.paid_at)}.`],
        ["Nothing to do", "The reading pass was given automatically. The customer can read now."]], 2);
  const body = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="top">
        <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${GOLD};font-weight:bold;">New paid order</div>
        <div style="margin-top:10px;font-family:${SERIF};font-size:40px;line-height:1;color:${NAVY};">${money(o.amount)}</div>
        <div style="margin-top:8px;font-size:13px;color:${MUTED};">${esc(o.reference)} &middot; ${fmtTime(o.paid_at)}</div>
      </td>
      <td valign="top" align="right">
        <div style="display:inline-block;padding:8px 12px;font-size:10px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;white-space:nowrap;${physical.length ? (deliver ? `background:#FDF1E3;color:#9A5B13;` : `background:#E9F2EC;color:#1E6B3A;`) : `background:${CREAM};color:${NAVY};`}">${physical.length ? (deliver ? "To deliver" : "To collect") : "Read online"}</div>
      </td></tr></table>
    ${kicker("Customer")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};font-family:Arial,Helvetica,sans-serif;"><tr><td style="padding:18px 20px;font-size:14px;line-height:1.7;color:${INK};">
      <div style="font-family:${SERIF};font-size:22px;color:${NAVY};line-height:1.2;margin-bottom:4px;">${esc(o.buyer_name || "Customer")}</div>
      ${o.buyer_phone ? `${link(`tel:${esc(String(o.buyer_phone).replace(/\s/g, ""))}`, esc(o.buyer_phone))}${wa ? ` &nbsp;&middot;&nbsp; ${link(wa, "WhatsApp")}` : ""}<br>` : ""}
      ${o.buyer_email ? `${link(`mailto:${esc(o.buyer_email)}`, esc(o.buyer_email))}<br>` : ""}
      ${deliver && o.delivery_address ? `<div style="margin-top:8px;"><span style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">Deliver to</span><br>${esc(o.delivery_address)}</div>` : ""}
    </td></tr></table>
    ${kicker("What to do")}${todo}
    ${kicker(physical.length ? `Pick list &middot; ${count} ${count === 1 ? "copy" : "copies"}` : "Items")}${orderItems({ ...o, items: [...physical, ...online] })}
    ${totalBand("Total paid", o.amount)}
    <div style="margin-top:26px;">${button(`${SITE}/admin?tab=orders`, "Open in dashboard")}${wa ? button(wa, "WhatsApp customer", false) : o.buyer_email ? button(`mailto:${esc(o.buyer_email)}`, "Email customer", false) : ""}</div>
    <p style="margin:22px 0 0;font-size:12px;color:${MUTED};">Paystack has confirmed this payment. You can also see it in the Paystack dashboard under Transactions, reference ${esc(o.reference)}.</p>`;
  return layout({ preheader: `${money(o.amount)} from ${o.buyer_name || o.buyer_email || "a customer"} · ${physical.length ? (deliver ? "to deliver" : "to collect") : "read online"}`, title: "New paid order", body, team: true, banner });
}
export function orderStatusEmail(o) {
  const status = FULFIL[o.fulfilment_status] || o.fulfilment_status;
  const ready = o.fulfilment_status === "ready", deliver = o.delivery_method === "deliver";
  const body = `
    ${heading("Order update", ready ? (deliver ? "Your order is on its way" : "Your order is ready") : esc(status))}
    <p style="margin:0 0 20px;">Order <strong>${esc(o.reference)}</strong>: ${esc(status)}.${ready && deliver ? " Our team will call you to arrange delivery." : ""}</p>
    ${ready && !deliver ? collectCard() : ""}
    ${kicker("Your books")}${orderItems(o)}
    <div style="margin-top:24px;">${button(`${SITE}/account?tab=orders`, "View my order")}${button(WA, "Chat on WhatsApp", false)}</div>`;
  return layout({ preheader: `Order ${o.reference}: ${status}`, title: "Order update", body, banner: ready ? banner : "" });
}

export function merchInterestCustomerEmail(r) {
  const body = `
    ${heading("Your request", `Thank you, ${esc(r.name.split(" ")[0])}`)}
    <p style="margin:0 0 16px;">We've saved your interest in the <strong style="color:${NAVY};">Berille ${esc(r.item)}</strong>.</p>
    ${rows([["Item", `Berille ${esc(r.item)}`], ["Quantity", r.quantity.toLocaleString("en-KE")], ...(r.note ? [["Size, colour or note", esc(r.note)]] : [])])}
    <p style="margin:20px 0 22px;">Our team will email you the price and availability. We'll also let you know when you can order and pay on our website.</p>
    ${button(`${SITE}/merch`, "Keep browsing")}`;
  return layout({ preheader: `We'll email you the price of the Berille ${r.item}`, title: "Your Berille merch request", body });
}

export function merchInterestOfficeEmail(r) {
  const body = `
    ${heading("New merch request", `Berille ${esc(r.item)} &times; ${r.quantity.toLocaleString("en-KE")}`)}
    ${rows([
      ["Name", esc(r.name)],
      ["Email", `<a href="mailto:${esc(r.email)}" style="color:${NAVY};">${esc(r.email)}</a>`],
      ["Phone", r.phone ? `<a href="tel:${esc(r.phone)}" style="color:${NAVY};">${esc(r.phone)}</a>` : "Not given"],
      ["Item", `Berille ${esc(r.item)}`],
      ["Quantity", r.quantity.toLocaleString("en-KE")],
      ["Size, colour or note", r.note ? esc(r.note) : "None"],
    ])}
    <p style="margin:20px 0 0;">Reply to this email with the price and availability. Your reply goes straight to ${esc(r.name.split(" ")[0])}.</p>`;
  return layout({ preheader: `${r.name} wants the price of a Berille ${r.item}`, title: "New merch request", body });
}
