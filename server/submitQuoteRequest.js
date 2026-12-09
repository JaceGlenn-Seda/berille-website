import { json, clean, isEmail, settings, db, sendMail } from "./common.js";
import { quoteCustomerEmail, quoteOfficeEmail } from "./emails.js";

const SERVICES = ["Paper printing", "Stickers", "Banners"];

export async function onRequestPost({ request, env }) {
  const cfg = settings(env);
  const body = await request.json().catch(() => ({}));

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

    await db(cfg, "quote_requests", {
      method: "POST",
      body: JSON.stringify({ name, email, phone, service, material, sides, quantity, lamination, foil, total_kes: total, status: "new" }),
    });

    const q = {
      name, email, phone, service, material, sides, quantity, lamination, foil,
      base: base.price_kes, lamAdd: addon("Lamination", lamination), foilAdd: addon("Foil", foil), unit, total,
    };
    await Promise.all([
      sendMail(cfg, { to: email, subject: `Your Berille print quote · KES ${total.toLocaleString("en-KE")}`, html: quoteCustomerEmail(q) }),
      sendMail(cfg, { to: cfg.office, replyTo: email, subject: `New quote request: ${name} · KES ${total.toLocaleString("en-KE")}`, html: quoteOfficeEmail(q) }),
    ]);

    return json({ ok: true, total_kes: total });
  } catch (e) {
    return json({ error: "Could not save your request. Please try again." }, 500);
  }
}
