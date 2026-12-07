import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const BERILLE_EMAIL = "berillepublisherslimited@gmail.com";
const SERVICES = ["Paper printing", "Stickers", "Banners"];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const service = String(body.service || "").trim();
    const material = String(body.material || "").trim().slice(0, 120);
    const sides = String(body.sides || "").trim().slice(0, 40);
    const quantity = Number(body.quantity);
    const lamination = String(body.lamination || "").trim().slice(0, 80);
    const foil = String(body.foil || "").trim().slice(0, 80);

    if (!name || !email || !phone) {
      return Response.json({ error: "Name, email and phone are required" }, { status: 400 });
    }
    if (!email.includes("@")) {
      return Response.json({ error: "A valid email is required" }, { status: 400 });
    }
    if (!SERVICES.includes(service) || !material) {
      return Response.json({ error: "Choose a service and material" }, { status: 400 });
    }
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 100000) {
      return Response.json({ error: "Quantity must be between 1 and 100,000" }, { status: 400 });
    }

    // Prices come from the rate table only — never from the browser.
    const { items } = await base44.entities.PrintRate.list({ limit: 500 });
    const find = (category, item, option) =>
      items.find((r) => r.category === category && r.item === item && (!option || r.option === option));

    const base = find(service, material, service === "Paper printing" ? sides : undefined);
    if (!base || typeof base.price_kes !== "number") {
      return Response.json({ error: "This material is priced on request — please contact us" }, { status: 400 });
    }
    const addon = (category, item) => {
      if (!item) return 0;
      const row = items.find((r) => r.category === category && r.item === item);
      return row && typeof row.price_kes === "number" ? row.price_kes : 0;
    };

    const unit = base.price_kes + addon("Lamination", lamination) + addon("Foil", foil);
    const total = unit * quantity;

    const record = await base44.entities.QuoteRequest.create({
      name, email, phone, service, material, sides, quantity, lamination, foil,
      total_kes: total, status: "new",
    });

    const summary = [
      service,
      material,
      service === "Paper printing" ? sides : "Per piece",
      `${quantity} units`,
      lamination ? `${lamination} lamination` : null,
      foil ? `${foil} foil` : null,
    ].filter(Boolean).join(" · ");

    const money = "KES " + total.toLocaleString("en-KE");

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: "Your Berille print quote",
        body: `<p>Hello ${name},</p>
<p>Thank you for your print request. Your estimate is <strong>${money}</strong> for:</p>
<p>${summary}</p>
<p>Prices per unit. Final quote confirmed by our team.</p>
<p>Berille Publishers<br/>+254 119 444 111 · berillepublisherslimited@gmail.com<br/>Speed Printers Building, 10 Kirinyaga Road, Nairobi</p>`,
      });
    } catch (e) {
      // The request is already saved; a failed customer copy must not block it.
    }

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: BERILLE_EMAIL,
        subject: `New quote request — ${name}`,
        body: `<p><strong>${name}</strong> requested a print quote.</p>
<p>${summary}</p>
<p>Estimate: <strong>${money}</strong></p>
<p>Email: ${email}<br/>Phone: ${phone}</p>`,
      });
    } catch (e) {
      // Best effort notification.
    }

    return Response.json({ ok: true, total_kes: total, id: record.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}