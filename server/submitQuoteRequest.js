import { json, clean, readBody, isEmail, settings, db, adminDb, sendMail, toBase64, getUser } from "./common.js";
import { quotePdf } from "./quotePdf.js";
import { quoteCustomerEmail, quoteOfficeEmail } from "./emails.js";

const SERVICES = ["Paper printing", "Stickers", "Banners"];

export async function onRequestPost({ request, env }) {
  const origin = new URL(request.url).origin;
  const cfg = settings(env);
  const body = await readBody(request);

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 40);
  const service = clean(body.service, 40);
  const material = clean(body.material, 120);
  const sides = clean(body.sides, 40);
  const quantity = Number(body.quantity);
  const lamination = clean(body.lamination, 80);
  const foil = clean(body.foil, 80);

  if (!name || !email || !phone) return json({ error: "Name, email and phone are required" }, 400);
  if (!isEmail(email)) return json({ error: "A valid email is required" }, 400);
  if (!SERVICES.includes(service) || !material) return json({ error: "Choose a service and material" }, 400);
  if (!Number.isFinite(quantity) || quantity < 1 || quantity > 100000) return json({ error: "Quantity must be between 1 and 100,000" }, 400);

  try {
    // Prices come from the rate table only, never from the browser.
    const rates = await db(cfg, "print_rates?select=category,item,option,price_kes", { headers: { Prefer: "" } });
    const find = (cat, item, opt) => rates.find((r) => r.category === cat && r.item === item && (!opt || r.option === opt));
    const base = find(service, material, service === "Paper printing" ? sides : undefined);
    if (!base || typeof base.price_kes !== "number") return json({ error: "This material is priced on request, please contact us" }, 400);
    const addon = (cat, item) => (item ? find(cat, item)?.price_kes || 0 : 0);
    const unit = base.price_kes + addon("Lamination", lamination) + addon("Foil", foil);
    const total = unit * quantity;

    // Signed in? Save it under that person, so it shows in their account. Only the server may save quotes.
    const user = await getUser(cfg, request).catch(() => null);
    await adminDb(cfg, "quote_requests", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ created_by_id: user?.id || null, created_by: user?.email || null, name, email, phone, service, material, sides, quantity, lamination, foil, total_kes: total, status: "new" }),
    });

    const now = new Date();
    const ref = "BQ-" + now.toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    const date = now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" });
    const q = {
      ref, date, name, email, phone, service, material, sides, quantity, lamination, foil,
      base: base.price_kes, lamAdd: addon("Lamination", lamination), foilAdd: addon("Foil", foil), unit, total,
    };

    // PDF quotation (attached to both emails). If it fails, the emails still go out without it.
    let attachments = [];
    try {
      let logo;
      if (env.ASSETS) {
        const r = await env.ASSETS.fetch(new Request(`${origin}/berille-logo-white-sm.png`));
        if (r.ok) logo = new Uint8Array(await r.arrayBuffer());
      }
      const bytes = await quotePdf(q, { logo });
      attachments = [{ filename: `Berille-Quotation-${ref}.pdf`, content: toBase64(bytes) }];
    } catch { /* send without the PDF */ }

    await Promise.all([
      sendMail(cfg, { to: email, subject: `Your Berille quotation ${ref} · KES ${total.toLocaleString("en-KE")}`, html: quoteCustomerEmail(q), attachments }),
      sendMail(cfg, { to: cfg.office, replyTo: email, subject: `New quote ${ref}: ${name} · KES ${total.toLocaleString("en-KE")}`, html: quoteOfficeEmail(q), attachments }),
    ]);

    return json({ ok: true, total_kes: total });
  } catch (e) {
    return json({ error: "Could not save your request. Please try again." }, 500);
  }
}
