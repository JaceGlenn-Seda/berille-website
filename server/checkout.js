import { json, clean, readBody, settings, sendMail, getUser, adminDb, isAdmin } from "./common.js";
import { orderCustomerEmail, orderOfficeEmail, orderStatusEmail } from "./emails.js";
import { MERCH } from "../src/lib/merch.js";
import { READ_PASS } from "../src/lib/brand.js";

// Payments with Paystack (M-Pesa and cards), all prices worked out here on the server.
// Flow: checkoutInit (signed-in buyer) → Paystack's secure page → paystackWebhook / checkoutVerify
// mark the order paid only after Paystack confirms the exact amount → reading passes unlock, emails go out.

const PASS = { "30_day": { price: READ_PASS.thirty, label: "Read online · 30 days" }, lifetime: { price: READ_PASS.lifetime, label: "Read online · lifetime" } };
const PAYSTACK = "https://api.paystack.co";
const now = () => new Date().toISOString();
const newRef = () => {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  const rnd = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `BRL-${String(d.getUTCFullYear()).slice(2)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${rnd}`;
};
const idList = (ids) => [...new Set(ids)].map((x) => `"${String(x).replace(/[^A-Za-z0-9_-]/g, "")}"`).join(",");

// Turn what the browser sent into priced order lines. Anything unknown, unpriced or unavailable is refused.
async function priceItems(cfg, raw) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 30) throw new Error("Your cart is empty");
  if (raw.some((i) => !i || typeof i !== "object" || Array.isArray(i))) throw new Error("Unknown item in cart");
  const bookIds = raw.filter((i) => i.kind === "print" || i.kind === "online").map((i) => i.bookId);
  const merchIds = raw.filter((i) => i.kind === "merch").map((i) => i.merchId);
  const books = bookIds.length ? await adminDb(cfg, `books?id=in.(${idList(bookIds)})&status=eq.live&select=id,slug,title,author,price_paperback,price_hardcover,readable_online`) : [];
  const merch = merchIds.length ? await adminDb(cfg, `merch_products?id=in.(${idList(merchIds)})&select=id,price,sizes,active`) : [];
  const lines = raw.map((i) => {
    const qty = Math.max(1, Math.min(50, parseInt(i.qty, 10) || 1));
    if (i.kind === "print") {
      const b = books.find((x) => x.id === i.bookId);
      const fmt = i.format === "Hardcover" ? "Hardcover" : "Paperback";
      const price = b && (fmt === "Hardcover" ? b.price_hardcover : b.price_paperback);
      if (!price) throw new Error(`${i.title || "A book"} is no longer available`);
      return { kind: "print", bookId: b.id, slug: b.slug, title: b.title, author: b.author, format: fmt, price: Number(price), qty };
    }
    if (i.kind === "online") {
      const b = books.find((x) => x.id === i.bookId);
      const pass = Object.hasOwn(PASS, String(i.passType)) ? PASS[i.passType] : null;
      if (!b || !b.readable_online || !pass) throw new Error(`${i.title || "A reading pass"} is not available`);
      return { kind: "online", bookId: b.id, slug: b.slug, title: b.title, author: b.author, format: pass.label, passType: i.passType, price: pass.price, qty: 1 };
    }
    if (i.kind === "merch") {
      const m = merch.find((x) => x.id === i.merchId), info = MERCH.find((x) => x.id === i.merchId);
      if (!m || !info || !m.active || m.price == null) throw new Error(`${info ? "Berille " + info.name : "A merch item"} is not available yet`);
      const size = m.sizes?.length ? (m.sizes.includes(i.size) ? i.size : null) : null;
      if (m.sizes?.length && !size) throw new Error(`Please choose a size for the Berille ${info.name}`);
      return { kind: "merch", merchId: m.id, title: `Berille ${info.name}`, format: size ? `Size ${size}` : info.kind, size, price: Number(m.price), qty };
    }
    throw new Error("Unknown item in cart");
  });
  return lines;
}

export async function onCheckoutInit({ request, env }) {
  const cfg = settings(env);
  const user = await getUser(cfg, request);
  if (!user) return json({ error: "Please sign in to check out" }, 401);
  if (!cfg.paystackKey || !cfg.serviceKey) return json({ error: "Online payments are being set up. Please try again soon." }, 503);
  const body = await readBody(request);
  let lines;
  try { lines = await priceItems(cfg, body.items); } catch (e) { return json({ error: e.message }, 400); }
  const physical = lines.some((l) => l.kind !== "online");
  const delivery = physical && body.delivery === "deliver" ? "deliver" : "collect";
  const name = clean(body.name, 120), phone = clean(body.phone, 30), address = delivery === "deliver" ? clean(body.address, 300) : "";
  if (!name) return json({ error: "Please add your name" }, 400);
  if (physical && !/^\+?[0-9 ]{9,16}$/.test(phone)) return json({ error: "Please add a phone number we can call about your order" }, 400);
  if (delivery === "deliver" && address.length < 6) return json({ error: "Please add a delivery address" }, 400);
  const amount = lines.reduce((s, l) => s + l.price * l.qty, 0);
  if (!Number.isFinite(amount) || amount <= 0) return json({ error: "Nothing to pay for" }, 400);

  const reference = newRef();
  const [order] = await adminDb(cfg, "orders", { method: "POST", body: JSON.stringify({
    reference, items: lines, amount, status: "pending", payment_method: "paystack", fulfilment_status: "pending",
    buyer_name: name, buyer_phone: phone, buyer_email: user.email, delivery_method: delivery, delivery_address: address || null,
    created_by_id: user.id, created_by: user.email,
  }) });

  const res = await fetch(`${PAYSTACK}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.paystackKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: user.email, amount: Math.round(amount * 100), currency: "KES", reference,
      callback_url: `${cfg.site}/checkout/complete`, channels: ["mobile_money", "card"],
      metadata: { order_id: order.id, cancel_action: `${cfg.site}/cart` },
    }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.status) {
    await adminDb(cfg, `orders?id=eq.${order.id}`, { method: "PATCH", body: JSON.stringify({ status: "failed", note: "Paystack did not start the payment" }) }).catch(() => null);
    return json({ error: "We couldn't start the payment. Please try again." }, 502);
  }
  return json({ url: out.data.authorization_url, reference });
}

// Mark an order paid exactly once, after checking Paystack's amount and currency.
// Add each book's cover and author so the emails can show them. Never blocks an email if it fails.
async function withCovers(cfg, o) {
  try {
    const ids = [...new Set((o.items || []).map((i) => i.bookId).filter((x) => /^[A-Za-z0-9-]+$/.test(x || "")))];
    if (!ids.length) return o;
    const books = await adminDb(cfg, `books?id=in.(${ids.join(",")})&select=id,author,cover_image,cover_colour`);
    const by = Object.fromEntries((books || []).map((b) => [b.id, b]));
    return { ...o, items: o.items.map((i) => ({ ...i, author: i.author || by[i.bookId]?.author, cover_image: by[i.bookId]?.cover_image, cover_colour: by[i.bookId]?.cover_colour })) };
  } catch { return o; }
}

async function finalize(cfg, reference, tx) {
  const [order] = await adminDb(cfg, `orders?reference=eq.${encodeURIComponent(reference)}&select=*`);
  if (!order) return null;
  if (tx.status !== "success" || tx.currency !== "KES" || Number(tx.amount) !== Math.round(Number(order.amount) * 100)) return order;
  const updated = await adminDb(cfg, `orders?reference=eq.${encodeURIComponent(reference)}&status=neq.paid`, {
    method: "PATCH", body: JSON.stringify({ status: "paid", paid_at: tx.paid_at || now(), paystack_channel: tx.channel || null, mpesa_receipt: String(tx.id || "") }),
  });
  if (!updated?.length) return { ...order, status: "paid" }; // already done by the webhook or an earlier check
  const o = updated[0];
  const passes = (o.items || []).filter((i) => i.kind === "online").map((i) => ({
    book_id: i.bookId, book_slug: i.slug, pass_type: i.passType,
    expires_at: i.passType === "30_day" ? new Date(Date.now() + 30 * 864e5).toISOString() : null,
    licence_id: `LIC-${o.reference}`, reader_name: o.buyer_name, reader_phone: o.buyer_phone,
    created_by_id: o.created_by_id, created_by: o.buyer_email, order_id: o.id,
  }));
  if (passes.length) await adminDb(cfg, "reading_licences", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(passes) });
  const e = await withCovers(cfg, o);
  await Promise.all([
    e.buyer_email && sendMail(cfg, { to: e.buyer_email, subject: `Order confirmed · ${e.reference}`, html: orderCustomerEmail(e) }),
    sendMail(cfg, { to: cfg.office, replyTo: e.buyer_email, subject: `New paid order: ${e.reference} (KES ${Number(e.amount).toLocaleString("en-KE")})`, html: orderOfficeEmail(e) }),
  ]);
  return o;
}

async function verifyWithPaystack(cfg, reference) {
  const res = await fetch(`${PAYSTACK}/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${cfg.paystackKey}` } });
  const out = await res.json().catch(() => ({}));
  return res.ok && out.status ? out.data : null;
}

// The page Paystack sends the buyer back to asks this to confirm the payment straight away.
export async function onCheckoutVerify({ request, env }) {
  const cfg = settings(env);
  const user = await getUser(cfg, request);
  if (!user) return json({ error: "Please sign in" }, 401);
  const body = await readBody(request);
  const reference = clean(body.reference, 40);
  if (!/^BRL-\d{6}-[A-F0-9]{6}$/.test(reference)) return json({ error: "Unknown order" }, 400);
  const [order] = await adminDb(cfg, `orders?reference=eq.${reference}&select=id,reference,status,amount,items,created_by_id,delivery_method,fulfilment_status`);
  if (!order || order.created_by_id !== user.id) return json({ error: "Unknown order" }, 404);
  let o = order;
  if (order.status !== "paid" && cfg.paystackKey) {
    const tx = await verifyWithPaystack(cfg, reference);
    if (tx) o = (await finalize(cfg, reference, tx)) || order;
  }
  return json({ reference: o.reference, status: o.status, amount: o.amount, items: o.items, delivery_method: o.delivery_method });
}

const toHex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
async function hmac512(key, text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}
const sameText = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

// Paystack calls this after every payment. Only requests signed with our secret key are accepted,
// and the transaction is re-checked with Paystack before anything is marked paid.
export async function onPaystackWebhook({ request, env }) {
  const cfg = settings(env);
  if (!cfg.paystackKey) return json({ error: "Not configured" }, 503);
  const raw = await request.text();
  const sig = request.headers.get("x-paystack-signature") || "";
  if (!sameText(await hmac512(cfg.paystackKey, raw), sig.toLowerCase())) return json({ error: "Bad signature" }, 401);
  let event; try { event = JSON.parse(raw); } catch { return json({ error: "Bad body" }, 400); }
  if (event?.event === "charge.success" && event.data?.reference) {
    const tx = await verifyWithPaystack(cfg, event.data.reference);
    if (tx) await finalize(cfg, event.data.reference, tx);
  }
  return json({ ok: true });
}

// Dashboard: the team moves an order along and the customer gets an email when it's ready.
const FULFIL = ["pending", "processing", "ready", "collected", "delivered", "cancelled"];
export async function onOrderStatus({ request, env }) {
  const cfg = settings(env);
  const user = await getUser(cfg, request);
  if (!(await isAdmin(cfg, user))) return json({ error: "Team members only" }, 403);
  const body = await readBody(request);
  const id = clean(body.id, 40).replace(/[^A-Za-z0-9]/g, "");
  const status = FULFIL.includes(body.fulfilment_status) ? body.fulfilment_status : null;
  if (!id || !status) return json({ error: "Bad request" }, 400);
  const notify = !!body.notify && ["ready", "delivered", "cancelled"].includes(status);
  const [cur] = await adminDb(cfg, `orders?id=eq.${id}&select=status,items`);
  if (!cur) return json({ error: "Order not found" }, 404);
  if (cur.status !== "paid") return json({ error: "Only paid orders can be moved" }, 400);
  if ((cur.items || []).every((i) => i.kind === "online")) return json({ error: "Read-online orders have nothing to prepare" }, 400);
  const [o] = await adminDb(cfg, `orders?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ fulfilment_status: status, ...(notify ? { customer_notified_at: now() } : {}) }) });
  if (!o) return json({ error: "Order not found" }, 404);
  if (notify && o.buyer_email) await sendMail(cfg, { to: o.buyer_email, subject: `Order ${o.reference}: ${status === "ready" ? "ready" : status}`, html: orderStatusEmail(await withCovers(cfg, o)) });
  return json({ ok: true, order: o });
}
