import { json, clean, readBody, isEmail, settings, adminDb, sendMail } from "./common.js";
import { merchInterestCustomerEmail, merchInterestOfficeEmail } from "./emails.js";
import { merchById } from "../src/lib/merch.js";

// "Email me the price" on a merch page, used until prices and online payment are live.
// Saved as a quote request (service "Merchandise", total 0 because no price is set yet) so no lead is lost.
export async function onRequestPost({ request, env }) {
  const cfg = settings(env);
  const body = await readBody(request);
  const product = merchById(clean(body.item_id, 40));
  const name = clean(body.name, 120), email = clean(body.email, 160), phone = clean(body.phone, 40), note = clean(body.note, 300);
  const quantity = Math.max(1, Math.min(999, Math.floor(Number(body.quantity)) || 1));
  if (!product) return json({ error: "Unknown item" }, 400);
  if (!name || !isEmail(email)) return json({ error: "Please add your name and a valid email" }, 400);

  const r = { item: product.name, name, email, phone, note, quantity };
  try {
    await adminDb(cfg, "quote_requests", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ name, email, phone, service: "Merchandise", material: `Berille ${product.name}${note ? ` (${note})` : ""}`, quantity, total_kes: 0, status: "new" }),
    });
  } catch {
    return json({ error: "Could not save your request. Please try again." }, 500);
  }
  await Promise.all([
    sendMail(cfg, { to: cfg.office, replyTo: email, subject: `Merch request: Berille ${product.name} × ${quantity}`, html: merchInterestOfficeEmail(r) }),
    sendMail(cfg, { to: email, subject: `Your Berille ${product.name} request`, html: merchInterestCustomerEmail(r) }),
  ]);
  return json({ ok: true });
}
