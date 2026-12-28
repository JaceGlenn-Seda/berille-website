// Berille DEEP security test: harder attacks than security-test.mjs.
// Forged and tampered sign-in tokens, replayed payments, team-only tricks, leaked secrets,
// sneaky uploads and database bypasses. Run: npm run security-test:deep (site running on :8787).
// Makes throwaway accounts, prints ✅/❌, saves security-results-deep.json, cleans up. Never prints keys.
import fs from "node:fs";
import crypto from "node:crypto";
import { orderCustomerEmail, orderOfficeEmail } from "../server/emails.js";

// --live attacks the real site (berillepublishers.com) using the keys in .dev.vars.live.
// The live site must be switched to the Paystack TEST key while this runs, so no real transactions are created.
const LIVE = process.argv.includes("--live");
const SITE = process.env.SITE || (LIVE ? "https://berillepublishers.com" : "http://localhost:8787");
const vars = Object.fromEntries(
  fs.readFileSync(new URL(LIVE ? "../.dev.vars.live" : "../.dev.vars", import.meta.url), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
    .map((l) => l.trim()).filter((l) => /^[A-Z_]+\s*=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const SB = vars.SUPABASE_URL, ANON = vars.SUPABASE_ANON_KEY, SERVICE = vars.SUPABASE_SERVICE_ROLE_KEY, PSK = vars.PAYSTACK_SECRET_KEY, RESEND = vars.RESEND_API_KEY;
const missing = Object.entries({ SUPABASE_URL: SB, SUPABASE_ANON_KEY: ANON, SUPABASE_SERVICE_ROLE_KEY: SERVICE, PAYSTACK_SECRET_KEY: PSK }).filter(([, v]) => !v).map(([k]) => k);
if (missing.length) { console.error(`Missing in .dev.vars: ${missing.join(", ")}`); process.exit(1); }
if (!SB.includes(LIVE ? "ydiyofxvzdlfjowwqbbk" : "lqgtifuixvgcktcdhrxg")) { console.error(`Refusing to run: the keys file does not point at the ${LIVE ? "live" : "practice"} database.`); process.exit(1); }
if (!PSK.startsWith("sk_test_")) { console.error("Refusing to run: use the Paystack TEST secret key."); process.exit(1); }
if (LIVE) console.log("⚠️  LIVE mode: make sure the live site's Cloudflare PAYSTACK_SECRET_KEY is the TEST key right now, and switch it back to the live key afterwards.");

const results = [];
const record = (area, test, pass, detail = "") => {
  results.push({ area, test, pass, detail });
  console.log(`${pass ? "✅" : "❌"} ${area.padEnd(9)} ${test}${pass ? "" : `  →  ${detail}`}`);
};
const api = async (name, body, token, init = {}) => {
  const res = await fetch(`${SITE}/api/${name}`, {
    method: init.method || "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) },
    body: init.raw ?? (init.method === "GET" || init.method === "OPTIONS" ? undefined : JSON.stringify(body ?? {})),
  });
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch { /* not json */ }
  return { status: res.status, data, text, headers: res.headers };
};
const admin = (path, init = {}) => fetch(`${SB}${path}`, { ...init, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const as = (token, path, init = {}) => fetch(`${SB}${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token || ANON}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const jsonOf = async (res) => { try { return await res.json(); } catch { return null; } };
const rows = async (path) => (await jsonOf(await admin(`/rest/v1/${path}`))) || [];
const blocked = (res, data) => res.status >= 400 || (Array.isArray(data) && data.length === 0);

const b64u = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
const forge = (payload, alg = "HS256", key = crypto.randomBytes(32)) => {
  const head = b64u({ alg, typ: "JWT" }), body = b64u(payload);
  if (alg === "none") return `${head}.${body}.`;
  return `${head}.${body}.${crypto.createHmac("sha256", key).update(`${head}.${body}`).digest("base64url")}`;
};
const signed = (raw) => crypto.createHmac("sha512", PSK).update(raw).digest("hex");

const stamp = Date.now(), PASSWORD = crypto.randomBytes(18).toString("base64url") + "aA1!";
const users = {};
async function makeUser(key, meta = {}) {
  const email = `deep-${key}-${stamp}@berille-test.dev`;
  const u = await jsonOf(await admin("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `Deep Test ${key.toUpperCase()}`, ...meta } }) }));
  if (!u?.id) throw new Error(`Could not create test user: ${JSON.stringify(u).slice(0, 160)}`);
  const t = await jsonOf(await fetch(`${SB}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: PASSWORD }) }));
  users[key] = { id: u.id, email, token: t?.access_token };
  return users[key];
}

async function main() {
  console.log(`\nBerille DEEP security test · ${new Date().toLocaleString("en-GB")} · ${SITE}\n`);
  if (!(await fetch(SITE).catch(() => null))) { console.error("The site isn't running. Start it with: npm run pay-test"); process.exit(1); }
  const A = await makeUser("a"), B = await makeUser("b"), D = await makeUser("d");
  await admin(`/rest/v1/profiles?id=eq.${D.id}`, { method: "PATCH", body: JSON.stringify({ role: "admin" }) });
  const [book] = await rows("books?status=eq.live&readable_online=eq.true&price_paperback=gt.0&select=id,slug,title,price_paperback&limit=1");
  const [draft] = await rows("books?status=neq.live&select=id,title&limit=1");
  const [notOnline] = await rows("books?status=eq.live&readable_online=eq.false&select=id,title&limit=1");
  const [noHard] = await rows("books?status=eq.live&price_hardcover=is.null&price_paperback=gt.0&select=id,title&limit=1");
  const [paidOnline] = (await rows("orders?status=eq.paid&select=id,reference,items&order=created_date.desc&limit=20")).filter((o) => (o.items || []).every((i) => i.kind === "online"));
  const line = (extra = {}) => ({ kind: "print", bookId: book.id, title: book.title, format: "Paperback", qty: 1, ...extra });
  const buyer = { name: "Deep Test", phone: "0712345678", delivery: "collect" };
  const myOrders = async (u) => (await rows(`orders?created_by_id=eq.${u.id}&select=id`)).length;
  const order = async (ref) => (await rows(`orders?reference=eq.${ref}&select=*`))[0];
  const exp = Math.floor(Date.now() / 1000) + 3600;

  // ---- 1. Forged and tampered sign-in tokens ----
  let r = await api("checkoutInit", { items: [line()], ...buyer }, forge({ sub: A.id, role: "authenticated", aud: "authenticated", email: A.email, exp }));
  record("Tokens", "A token signed with a guessed secret is refused by the server", r.status === 401, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line()], ...buyer }, forge({ sub: A.id, role: "authenticated", aud: "authenticated", exp }, "none"));
  record("Tokens", "An unsigned 'alg: none' token is refused", r.status === 401, `got ${r.status}`);
  const [h, , s] = A.token.split(".");
  const swapped = `${h}.${b64u({ ...JSON.parse(Buffer.from(A.token.split(".")[1], "base64url")), sub: B.id })}.${s}`;
  r = await api("checkoutVerify", { reference: "BRL-000000-AAAAAA" }, swapped);
  record("Tokens", "Editing a real token to become another user is refused", r.status === 401, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line()], ...buyer }, ANON);
  record("Tokens", "The public site key can't be used as a sign-in", r.status === 401, `got ${r.status}`);
  let x = await as(forge({ role: "service_role", exp }), "/rest/v1/profiles?select=email");
  record("Tokens", "A forged 'service_role' master token is refused by the database", x.status === 401 || x.status === 403, `got ${x.status}`);
  x = await as(forge({ sub: A.id, role: "authenticated", aud: "authenticated", exp }), "/rest/v1/orders?select=id");
  record("Tokens", "A forged customer token is refused by the database", x.status === 401 || x.status === 403, `got ${x.status}`);
  const expired = forge({ sub: A.id, role: "authenticated", aud: "authenticated", exp: 1000 });
  r = await api("checkoutInit", { items: [line()], ...buyer }, expired);
  record("Tokens", "An expired token is refused", r.status === 401, `got ${r.status}`);
  const C = await makeUser("c");
  await admin(`/auth/v1/admin/users/${C.id}`, { method: "DELETE" }); delete users.c;
  r = await api("checkoutInit", { items: [line()], ...buyer }, C.token);
  record("Tokens", "A deleted account's old token stops working", r.status === 401, `got ${r.status}`);
  const M = await makeUser("m", { role: "admin", account_type: "admin" });
  const [mp] = await rows(`profiles?id=eq.${M.id}&select=role,account_type`);
  record("Tokens", "Signing up with 'admin' hidden in the details gives a normal account", mp?.role !== "admin" && mp?.account_type !== "admin", `role ${mp?.role}, type ${mp?.account_type}`);
  x = await as(A.token, "/auth/v1/admin/users");
  record("Tokens", "A customer can't reach the account admin system", x.status === 401 || x.status === 403, `got ${x.status}`);
  x = await fetch(`${SB}/rest/v1/books?select=id`, { headers: {} });
  record("Tokens", "The database refuses requests with no key at all", x.status === 401, `got ${x.status}`);

  // ---- 2. Checkout tricks ----
  const before = await myOrders(A);
  r = await api("checkoutInit", { items: [line(), line({ bookId: "nope" })], ...buyer }, A.token);
  record("Checkout", "A cart with one bad item is refused whole (no half order)", r.status === 400 && (await myOrders(A)) === before, `status ${r.status}`);
  r = await api("checkoutInit", { items: [line({ qty: 2.9 })], ...buyer }, A.token);
  let o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "Decimal quantities are rounded down, never up for free", Number(o?.amount) === Number(book.price_paperback) * 2, `amount ${o?.amount}`);
  r = await api("checkoutInit", { items: [line({ qty: "50abc" })], ...buyer }, A.token);
  o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "Text in the quantity can't break the bill", o?.items?.[0]?.qty === 50 && Number(o.amount) === Number(book.price_paperback) * 50, `qty ${o?.items?.[0]?.qty}`);
  r = await api("checkoutInit", { items: [line({ format: "Paperback'; drop table orders;--" })], ...buyer }, A.token);
  o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "Database commands hidden in the format are treated as plain text", r.status === 200 && o?.items?.[0]?.format === "Paperback", `status ${r.status}`);
  r = await api("checkoutInit", null, A.token, { raw: JSON.stringify({ items: [line()], ...buyer }).replace(/}$/, ',"__proto__":{"isAdmin":true,"amount":1},"constructor":{"prototype":{"amount":1}}}') });
  o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "'Prototype pollution' tricks don't change the price", Number(o?.amount) === Number(book.price_paperback), `amount ${o?.amount}`);
  r = await api("checkoutInit", null, A.token, { raw: "this is not json {{{" });
  record("Checkout", "Garbage instead of an order is refused cleanly (no crash)", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", null, A.token, { raw: JSON.stringify({ items: Array.from({ length: 31 }, () => line({ title: "x".repeat(30000) })), ...buyer }) });
  record("Checkout", "A 1 MB flood of data is refused without crashing", r.status === 400 || r.status === 413, `got ${r.status}`);
  r = await api("checkoutInit", { items: [{ kind: "online", bookId: book.id, passType: "30_day" }], ...buyer, delivery: "deliver", address: "" }, A.token);
  o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "Read-online orders can't be turned into deliveries", r.status === 200 && o?.delivery_method === "collect", `status ${r.status}, ${o?.delivery_method}`);
  r = await api("checkoutInit", { items: [{ kind: "online", bookId: book.id, passType: "lifetime", qty: 10, price: 1 }], ...buyer }, A.token);
  o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "Reading passes: quantity forced to 1, price set by the server", o?.items?.[0]?.qty === 1 && Number(o.amount) === Number(o.items[0].price) && Number(o.amount) > 1, `qty ${o?.items?.[0]?.qty}, amount ${o?.amount}`);
  if (draft) { r = await api("checkoutInit", { items: [line({ bookId: draft.id })], ...buyer }, A.token); record("Checkout", "Unpublished (draft) books can't be bought", r.status === 400, `got ${r.status}`); }
  if (notOnline) { r = await api("checkoutInit", { items: [{ kind: "online", bookId: notOnline.id, passType: "lifetime" }], ...buyer }, A.token); record("Checkout", "Books not offered online can't be bought as reading passes", r.status === 400, `got ${r.status}`); }
  if (noHard) { r = await api("checkoutInit", { items: [line({ bookId: noHard.id, format: "Hardcover" })], ...buyer }, A.token); record("Checkout", "A hardcover that doesn't exist can't be bought", r.status === 400, `got ${r.status}`); }
  r = await api("checkoutInit", { items: [line()], ...buyer, phone: "call me maybe" }, A.token);
  record("Checkout", "Paperback orders need a real phone number", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line()], ...buyer, delivery: "deliver", address: "x" }, A.token);
  record("Checkout", "Deliveries need a real address", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line()], ...buyer, name: "Deep\u0000Test\u202E" }, A.token);
  o = r.data?.reference && await order(r.data.reference);
  record("Checkout", "Hidden control characters in names are stripped, no crash", r.status === 200 && o?.buyer_name === "DeepTest", `status ${r.status}, name ${JSON.stringify(o?.buyer_name)}`);
  r = await api("checkoutInit", { items: [line()], ...buyer, name: "Wanjirũ 📚 عائشة" }, A.token);
  record("Checkout", "Real names with accents, emoji and Arabic still work (allowed)", r.status === 200, `got ${r.status}`);

  // ---- 3. Payment replays and fake messages ----
  r = await api("checkoutVerify", { reference: "BRL-991231-ABCDEF" }, A.token);
  record("Payments", "Checking an order number that doesn't exist gives nothing away", r.status === 404, `got ${r.status}`);
  if (paidOnline) {
    r = await api("checkoutVerify", { reference: paidOnline.reference }, A.token);
    record("Payments", "A customer can't read a real paid order that isn't theirs", r.status === 404 && !r.text.includes(paidOnline.items[0]?.title || "§"), `got ${r.status}`);
    const passesBefore = (await rows(`reading_licences?order_id=eq.${paidOnline.id}&select=id`)).length;
    const replay = JSON.stringify({ event: "charge.success", data: { reference: paidOnline.reference, status: "success", currency: "KES", amount: 100 } });
    r = await api("paystackWebhook", null, null, { raw: replay, headers: { "x-paystack-signature": signed(replay) } });
    r = await api("paystackWebhook", null, null, { raw: replay, headers: { "x-paystack-signature": signed(replay) } });
    const passesAfter = (await rows(`reading_licences?order_id=eq.${paidOnline.id}&select=id`)).length;
    record("Payments", "Replaying a real 'paid' message twice creates no extra reading passes", r.status === 200 && passesAfter === passesBefore, `passes ${passesBefore} → ${passesAfter}`);
  }
  const other = JSON.stringify({ event: "refund.processed", data: { reference: "BRL-991231-ABCDEF" } });
  r = await api("paystackWebhook", null, null, { raw: other, headers: { "x-paystack-signature": signed(other) } });
  record("Payments", "Other Paystack message types are safely ignored", r.status === 200, `got ${r.status}`);
  r = await api("paystackWebhook", null, null, { raw: "not json", headers: { "x-paystack-signature": signed("not json") } });
  record("Payments", "A signed message with garbage inside is refused cleanly", r.status === 400, `got ${r.status}`);
  const pending = (await rows(`orders?created_by_id=eq.${A.id}&status=eq.pending&select=reference&limit=1`))[0];
  if (pending) {
    const forged = JSON.stringify({ event: "charge.success", data: { reference: pending.reference, status: "success", currency: "KES", amount: 99999999 } });
    await api("paystackWebhook", null, null, { raw: forged, headers: { "x-paystack-signature": signed(forged) } });
    record("Payments", "A signed fake 'paid' message with a huge amount still can't mark an order paid", (await order(pending.reference))?.status !== "paid", "order became paid");
  }

  // ---- 4. Team-only tricks (with a real team account) ----
  const mine = (await rows(`orders?created_by_id=eq.${A.id}&select=id&limit=1`))[0];
  r = await api("orderStatus", { id: mine?.id, fulfilment_status: "refunded" }, D.token);
  record("Team", "Even the team can't set made-up stages", r.status === 400, `got ${r.status}`);
  r = await api("orderStatus", { id: mine?.id, fulfilment_status: "ready", notify: true }, D.token);
  record("Team", "Unpaid orders can't be marked ready", r.status === 400, `got ${r.status}`);
  if (paidOnline) { r = await api("orderStatus", { id: paidOnline.id, fulfilment_status: "ready", notify: false }, D.token); record("Team", "Read-online orders can't be given collection stages", r.status === 400, `got ${r.status}`); }
  r = await api("orderStatus", { id: "abc' or '1'='1", fulfilment_status: "processing" }, D.token);
  record("Team", "Database injection in the order ID is neutralised", r.status === 404 || r.status === 400, `got ${r.status}`);
  record("Team", "Error messages don't reveal database details", !/database error|postgres|pgrst|stack/i.test(r.text), r.text.slice(0, 80));
  await admin(`/rest/v1/profiles?id=eq.${D.id}`, { method: "PATCH", body: JSON.stringify({ role: "user" }) });
  r = await api("orderStatus", { id: mine?.id, fulfilment_status: "processing" }, D.token);
  record("Team", "Removing someone from the team takes effect at once (same sign-in)", r.status === 403, `got ${r.status}`);

  // ---- 5. Going around the website, straight to the database ----
  x = await as(A.token, `/rest/v1/profiles?id=eq.${A.id}`, { method: "PATCH", body: JSON.stringify({ email: "boss@berillepublishers.com" }) });
  const [ap] = await rows(`profiles?id=eq.${A.id}&select=email`);
  record("Database", "A customer can't change the email on their profile record", ap?.email === A.email, `email ${ap?.email}`);
  x = await as(A.token, `/rest/v1/profiles?id=eq.${A.id}`, { method: "PATCH", body: JSON.stringify({ id: B.id }) });
  record("Database", "A customer can't swap their profile ID to take over another", x.status >= 400 || (await rows(`profiles?id=eq.${A.id}&select=id`)).length === 1, `status ${x.status}`);
  x = await as(A.token, `/rest/v1/orders?or=(created_by_id.neq.${A.id},status.eq.paid)&select=created_by_id`);
  let d = await jsonOf(x);
  record("Database", "Filter tricks can't widen what a customer sees", Array.isArray(d) && d.every((row) => row.created_by_id === A.id), `${d?.length} rows`);
  x = await as(A.token, "/rest/v1/orders?select=reference,profiles(email)");
  d = await jsonOf(x);
  record("Database", "Joining tables can't leak other customers' emails", !Array.isArray(d) || d.every((row) => !row.profiles || row.profiles.email === A.email), JSON.stringify(d).slice(0, 80));
  x = await as(A.token, "/rest/v1/rpc/is_admin", { method: "POST", body: "{}" });
  d = await jsonOf(x);
  record("Database", "A customer is not an admin according to the database", d === false || x.status >= 400, `got ${JSON.stringify(d)}`);
  x = await as(A.token, "/rest/v1/books?status=neq.live&select=id");
  d = await jsonOf(x);
  record("Database", "A customer can't see unpublished books", Array.isArray(d) && d.length === 0, `${d?.length} rows`);
  for (const [table, body] of [["books", { title: "Hack", slug: `hack-${stamp}`, status: "live", price_paperback: 1 }], ["events", { title: "Hack event" }], ["merch_products", { id: `hack-${stamp}`, price: 1 }], ["print_rates", { category: "x", item: "x", option: "x", price_kes: 1 }]]) {
    x = await as(A.token, `/rest/v1/${table}`, { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(body) });
    record("Database", `A customer can't add new ${table.replace("_", " ")}`, x.status >= 400, `status ${x.status}`);
  }
  x = await as(A.token, "/rest/v1/submissions", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ reference: `BER-D${String(stamp).slice(-5)}`, title: "Hack", created_by_id: A.id, status: "approved" }) });
  record("Database", "Authors can't submit a manuscript already marked approved", x.status >= 400, `status ${x.status}`);
  x = await as(A.token, "/rest/v1/submissions", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ reference: `BER-E${String(stamp).slice(-5)}`, title: "Fine", created_by_id: A.id, status: "submitted" }) });
  d = await jsonOf(x);
  record("Database", "Authors can submit their own manuscript normally (allowed)", x.status < 300 && d?.[0]?.status === "submitted", `status ${x.status}`);
  if (d?.[0]?.id) {
    x = await as(A.token, `/rest/v1/submissions?id=eq.${d[0].id}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "live" }) });
    const [sNow] = await rows(`submissions?id=eq.${d[0].id}&select=status`);
    record("Database", "Authors can't approve their own manuscript afterwards", sNow?.status === "submitted", `status ${sNow?.status}`);
  }
  x = await as(null, "/rest/v1/quote_requests", { method: "POST", body: JSON.stringify({ name: "t", email: "t@t.co", phone: "0700", service: "x", material: "x", quantity: 1, total_kes: -5, status: "approved" }) });
  record("Database", "Visitors can't plant fake approved quotes with made-up totals", x.status >= 400, `status ${x.status}`);
  x = await as(null, "/rest/v1/subscribers", { method: "POST", body: JSON.stringify({ email: "<script>alert(1)</script>" }) });
  record("Database", "Visitors can't plant junk in the newsletter list", x.status >= 400, `status ${x.status}`);
  x = await as(A.token, LIVE ? `/rest/v1/reading_licences?created_by_id=eq.${B.id}` : "/rest/v1/reading_licences?licence_id=neq.zzz", { method: "DELETE", headers: { Prefer: "return=representation" } });
  d = await jsonOf(x);
  record("Database", "A customer can't delete reading passes", blocked(x, d), `status ${x.status}`);
  x = await as(A.token, "/graphql/v1", { method: "POST", body: JSON.stringify({ query: "{ ordersCollection { edges { node { reference created_by_id } } } }" }) });
  d = await jsonOf(x);
  const gEdges = d?.data?.ordersCollection?.edges || [];
  record("Database", "The GraphQL back door can't show other customers' orders", gEdges.every((e) => e.node.created_by_id === A.id), `${gEdges.length} rows`);

  // ---- 6. Sneaky uploads ----
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const up = (who, bucket, path, body, type, method = "POST") => fetch(`${SB}/storage/v1/object/${bucket}/${path}`, { method, headers: { apikey: ANON, Authorization: `Bearer ${who.token}`, "Content-Type": type, "x-upsert": "true" }, body });
  const list = async (bucket, folder) => (await jsonOf(await admin(`/storage/v1/object/list/${bucket}`, { method: "POST", body: JSON.stringify({ prefix: `${folder}/`, limit: 100 }) }))) || [];
  await up(A, "avatars", `${A.id}/../${B.id}/hack.png`, png, "image/png");
  record("Uploads", "Folder-escape tricks (../) can't put files in someone else's folder", (await list("avatars", B.id)).length === 0, "file landed in B's folder");
  x = await up(A, "avatars", `${A.id}/evil.svg`, '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>', "image/svg+xml");
  record("Uploads", "SVG pictures with hidden scripts are refused", x.status >= 400, `status ${x.status}`);
  x = await up(B, "avatars", `${B.id}/me.png`, png, "image/png");
  const bHas = x.status < 300;
  x = await up(A, "avatars", `${B.id}/me.png`, Buffer.from("hacked"), "image/png", "PUT");
  record("Uploads", "A customer can't overwrite someone else's picture", x.status >= 400, `status ${x.status}`);
  x = await fetch(`${SB}/storage/v1/object/avatars`, { method: "DELETE", headers: { apikey: ANON, Authorization: `Bearer ${A.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [`${B.id}/me.png`] }) });
  record("Uploads", "A customer can't delete someone else's picture", bHas && (await list("avatars", B.id)).some((f) => f.name === "me.png"), "B's picture is gone");
  x = await up(A, "manuscripts", `${B.id}/stolen.pdf`, Buffer.from("%PDF-1.4"), "application/pdf");
  record("Uploads", "A customer can't drop files into another author's manuscript folder", x.status >= 400, `status ${x.status}`);
  x = await up(A, "covers", `hack-${stamp}.png`, png, "image/png");
  record("Uploads", "Customers can't upload book covers", x.status >= 400, `status ${x.status}`);

  // ---- 7. Secrets and source code leaks ----
  const home = await (await fetch(SITE)).text();
  const scripts = [...home.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  let bundle = "";
  for (const src of scripts) bundle += await (await fetch(SITE + src)).text();
  for (const src of [...bundle.matchAll(/"(\/?assets\/[A-Za-z0-9_-]+\.js)"/g)].map((m) => "/" + m[1].replace(/^\//, "")).slice(0, 40)) bundle += await (await fetch(SITE + src)).text().catch(() => "");
  const secrets = [SERVICE, PSK, RESEND].filter(Boolean);
  record("Secrets", "The website code sent to browsers contains no secret keys", bundle.length > 1000 && secrets.every((k) => !bundle.includes(k)), "a secret key was found in the site code");
  record("Secrets", "No Paystack secret key of any kind is in the website code", !/sk_(test|live)_[A-Za-z0-9]{10,}/.test(bundle), "sk_ key found");
  record("Secrets", "No server code (payments, admin access) is in the website code", !bundle.includes("adminDb") && !bundle.includes("SUPABASE_SERVICE_ROLE_KEY"), "server code found");
  for (const path of ["/.dev.vars", "/.env", "/.git/config", "/wrangler.jsonc", "/server/checkout.js", "/package.json", "/scripts/security-test.mjs"]) {
    const t = await (await fetch(SITE + path)).text();
    record("Secrets", `Private file ${path} isn't served`, secrets.every((k) => !t.includes(k)) && !t.includes("adminDb") && !t.includes("[remote") && !t.includes("\"devDependencies\"") && !t.includes("PAYSTACK"), "contents exposed");
  }
  const firstJs = scripts[0];
  const map = firstJs ? await fetch(`${SITE}${firstJs}.map`) : null;
  const mapText = map ? await map.text() : "";
  record("Secrets", "Original source code maps aren't published", !mapText.includes("\"sources\""), "source map served");

  // ---- 8. Browser protections ----
  const page = await fetch(SITE);
  record("Browser", "HTTPS-only is enforced for a year (HSTS)", /max-age=\d{7,}/.test(page.headers.get("strict-transport-security") || ""), "missing");
  record("Browser", "Camera, microphone and location are switched off for the site", /camera=\(\)/.test(page.headers.get("permissions-policy") || ""), "missing");
  r = await api("subscribe", { email: "bad" }, null, { headers: { Origin: "https://evil.example" } });
  const acao = r.headers.get("access-control-allow-origin");
  record("Browser", "Other websites can't call Berille's server from a visitor's browser (CORS)", !acao || (acao !== "*" && !acao.includes("evil")), `allow-origin ${acao}`);
  r = await api("checkoutInit", null, null, { method: "OPTIONS", headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "POST" } });
  record("Browser", "Cross-site 'pre-flight' requests are not approved", !(r.headers.get("access-control-allow-origin") || "").includes("evil") && r.headers.get("access-control-allow-origin") !== "*", `status ${r.status}`);

  // ---- 9. Emails can't be used to attack the team ----
  const evil = { reference: "BRL-261228-ABC123", amount: 100, buyer_name: "<script>alert('x')</script>", buyer_email: "a@b.co", buyer_phone: "<img src=x onerror=alert(1)>", delivery_method: "deliver", delivery_address: "<a href='javascript:alert(1)'>click</a>", paystack_channel: "<b>x</b>", items: [{ kind: "print", title: "<iframe src=evil>", author: "</td><script>", format: "Paperback", qty: 1, price: 100, cover_colour: "red;background:url(javascript:alert(1))" }] };
  const html = orderOfficeEmail(evil) + orderCustomerEmail(evil);
  record("Emails", "Text a customer types can't inject scripts into team emails", !/<script|<img[^>]*onerror|<iframe|href=["']?javascript:|<\/td><script/i.test(html), "unescaped HTML found");
  record("Emails", "Fake cover colours can't inject styles", !html.includes("url(javascript"), "style injection found");
}

async function cleanup() {
  for (const u of Object.values(users)) {
    for (const [bucket, files] of [["avatars", ["me.png", "evil.svg", "hack.png"]], ["manuscripts", ["stolen.pdf"]]])
      await fetch(`${SB}/storage/v1/object/${bucket}`, { method: "DELETE", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: files.map((f) => `${u.id}/${f}`) }) }).catch(() => {});
    await admin(`/rest/v1/submissions?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/rest/v1/reading_licences?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/rest/v1/orders?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/auth/v1/admin/users/${u.id}`, { method: "DELETE" }).catch(() => {});
  }
  await fetch(`${SB}/storage/v1/object/covers`, { method: "DELETE", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [`hack-${stamp}.png`] }) }).catch(() => {});
  await admin(`/rest/v1/books?slug=eq.hack-${stamp}`, { method: "DELETE" }).catch(() => {});
  await admin(`/rest/v1/merch_products?id=eq.hack-${stamp}`, { method: "DELETE" }).catch(() => {});
}

try { await main(); }
catch (e) { console.error(`\nThe test stopped early: ${e.message}`); }
finally {
  await cleanup();
  const passed = results.filter((r) => r.pass).length;
  fs.writeFileSync(new URL(`../security-results-deep${LIVE ? "-live" : ""}.json`, import.meta.url), JSON.stringify({ target: LIVE ? "live" : "practice", ran_at: new Date().toISOString(), site: SITE, passed, total: results.length, results }, null, 2));
  console.log(`\n${passed === results.length ? "🛡️" : "⚠️"}  ${passed} of ${results.length} passed · test accounts removed · saved to security-results-deep.json\n`);
}
