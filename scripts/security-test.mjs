// Berille security test: attacks the local site (npm run pay-test) the way a hacker would.
// Run: npm run security-test   (needs the site running on http://localhost:8787 and .dev.vars filled in)
// It creates two throwaway accounts, runs every attack, prints ✅/❌, saves security-results.json, then cleans up.
// It never prints your keys.
import fs from "node:fs";
import crypto from "node:crypto";

// --live attacks the real site (berillepublishers.com) using the keys in .dev.vars.live.
// The live site must be switched to the Paystack TEST key while this runs, so no real transactions are created.
const LIVE = process.argv.includes("--live");
const SITE = process.env.SITE || (LIVE ? "https://berillepublishers.com" : "http://localhost:8787");
const vars = Object.fromEntries(
  fs.readFileSync(new URL(LIVE ? "../.dev.vars.live" : "../.dev.vars", import.meta.url), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
    .map((l) => l.trim()).filter((l) => /^[A-Z_]+\s*=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const SB = vars.SUPABASE_URL, ANON = vars.SUPABASE_ANON_KEY, SERVICE = vars.SUPABASE_SERVICE_ROLE_KEY, PSK = vars.PAYSTACK_SECRET_KEY;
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
    body: init.raw ?? (init.method === "GET" ? undefined : JSON.stringify(body ?? {})),
  });
  let data = null; try { data = await res.json(); } catch { /* not json */ }
  return { status: res.status, data, headers: res.headers };
};
const admin = (path, init = {}) => fetch(`${SB}${path}`, { ...init, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const asUser = (token, path, init = {}) => fetch(`${SB}${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token || ANON}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const row = async (ref) => (await (await admin(`/rest/v1/orders?reference=eq.${ref}&select=*`)).json())[0];

const stamp = Date.now(), PASSWORD = crypto.randomBytes(18).toString("base64url") + "aA1!";
const users = {};
async function makeUser(key) {
  const email = `sec-${key}-${stamp}@berille-test.dev`;
  const r = await admin("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `Security Test ${key.toUpperCase()}` } }) });
  const u = await r.json(); if (!u.id) throw new Error(`Could not create test user: ${JSON.stringify(u).slice(0, 160)}`);
  const t = await (await fetch(`${SB}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: PASSWORD }) })).json();
  users[key] = { id: u.id, email, token: t.access_token };
}
const signed = (raw) => crypto.createHmac("sha512", PSK).update(raw).digest("hex");

async function main() {
  console.log(`\nBerille security test · ${new Date().toLocaleString("en-GB")} · ${SITE}\n`);
  const ping = await fetch(SITE).catch(() => null);
  if (!ping) { console.error(`The site isn't running. Start it with: npm run pay-test`); process.exit(1); }
  await makeUser("a"); await makeUser("b");
  const A = users.a, B = users.b;
  const [book] = await (await admin("/rest/v1/books?status=eq.live&readable_online=eq.true&price_paperback=gt.0&select=id,title,price_paperback&limit=1")).json();
  if (!book) throw new Error("No live book with a paperback price and read-online to test with");
  const line = (extra = {}) => ({ kind: "print", bookId: book.id, title: book.title, format: "Paperback", qty: 1, ...extra });
  const buyer = { name: "Security Test", phone: "0712345678", delivery: "collect" };

  // ---- Checkout ----
  let r = await api("checkoutInit", { items: [line()], ...buyer });
  record("Checkout", "Visitors can't start a checkout without signing in", r.status === 401, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line()], ...buyer }, "aaa.bbb.ccc");
  record("Checkout", "A fake sign-in token is refused", r.status === 401, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line({ price: 1, amount: 1 })], ...buyer, amount: 1 }, A.token);
  const refA = r.data?.reference; const oA = refA && await row(refA);
  record("Checkout", `Price tampering ignored: sent KES 1, charged the real KES ${book.price_paperback}`, r.status === 200 && Number(oA?.amount) === Number(book.price_paperback), `status ${r.status}, amount ${oA?.amount}`);
  record("Checkout", "New orders start unpaid", oA?.status === "pending", `status ${oA?.status}`);
  r = await api("checkoutInit", { items: [line({ qty: 999999 })], ...buyer }, A.token);
  const oQ = r.data?.reference && await row(r.data.reference);
  record("Checkout", "Huge quantities are capped at 50", r.status === 200 && oQ?.items?.[0]?.qty <= 50, `status ${r.status}, qty ${oQ?.items?.[0]?.qty}`);
  r = await api("checkoutInit", { items: [line({ qty: -5 })], ...buyer }, A.token);
  const oN = r.data?.reference && await row(r.data.reference);
  record("Checkout", "Negative quantities can't make a negative bill", r.status === 200 && Number(oN?.amount) > 0, `status ${r.status}, amount ${oN?.amount}`);
  r = await api("checkoutInit", { items: [line({ bookId: "does-not-exist" })], ...buyer }, A.token);
  record("Checkout", "Unknown or hidden books can't be bought", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [{ kind: "online", bookId: book.id, passType: "forever_free" }], ...buyer }, A.token);
  record("Checkout", "Made-up reading pass types are refused", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [{ kind: "merch", merchId: "free-hoodie" }], ...buyer }, A.token);
  record("Checkout", "Made-up merch items are refused", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [], ...buyer }, A.token);
  record("Checkout", "An empty cart is refused", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: Array.from({ length: 31 }, () => line()), ...buyer }, A.token);
  record("Checkout", "Oversized carts (31+ lines) are refused", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line({ bookId: "x') or 1=1--" })], ...buyer }, A.token);
  record("Checkout", "Database injection in the book ID is refused", r.status === 400, `got ${r.status}`);
  r = await api("checkoutInit", { items: [line()], ...buyer, name: "<script>alert(1)</script>".repeat(20) }, A.token);
  const oX = r.data?.reference && await row(r.data.reference);
  record("Checkout", "Very long names are cut to 120 characters", !oX || (oX.buyer_name || "").length <= 120, `length ${oX?.buyer_name?.length}`);

  // ---- Order check after paying ----
  r = await api("checkoutVerify", { reference: refA });
  record("Orders", "Checking an order needs sign-in", r.status === 401, `got ${r.status}`);
  r = await api("checkoutVerify", { reference: refA }, B.token);
  record("Orders", "A customer can't look up someone else's order", r.status === 404, `got ${r.status}`);
  r = await api("checkoutVerify", { reference: "BRL-' OR 1=1 --" }, A.token);
  record("Orders", "Malformed order numbers are refused", r.status === 400, `got ${r.status}`);
  r = await api("checkoutVerify", { reference: refA }, A.token);
  record("Orders", "An unpaid order stays unpaid when checked", r.status === 200 && r.data?.status !== "paid" && (await row(refA))?.status !== "paid", `status ${r.data?.status}`);

  // ---- Paystack messages (webhook) ----
  const fake = JSON.stringify({ event: "charge.success", data: { reference: refA, amount: Number(book.price_paperback) * 100, currency: "KES", status: "success" } });
  r = await api("paystackWebhook", null, null, { raw: fake });
  record("Payments", "A 'paid' message with no Paystack signature is refused", r.status === 401, `got ${r.status}`);
  r = await api("paystackWebhook", null, null, { raw: fake, headers: { "x-paystack-signature": "0".repeat(128) } });
  record("Payments", "A 'paid' message with a forged signature is refused", r.status === 401, `got ${r.status}`);
  r = await api("paystackWebhook", null, null, { raw: fake, headers: { "x-paystack-signature": signed(fake) } });
  const afterHook = await row(refA);
  record("Payments", "Even a correctly signed fake 'paid' message can't mark an unpaid order paid (re-checked with Paystack)", afterHook?.status !== "paid", `order status ${afterHook?.status}`);
  const passes = await (await admin(`/rest/v1/reading_licences?created_by_id=eq.${A.id}&select=id`)).json();
  record("Payments", "No free reading pass was created by the fake message", Array.isArray(passes) && passes.length === 0, `${passes?.length} passes`);

  // ---- Team-only actions ----
  r = await api("orderStatus", { id: oA?.id, fulfilment_status: "ready", notify: true });
  record("Team", "Visitors can't change order stages", r.status === 403, `got ${r.status}`);
  r = await api("orderStatus", { id: oA?.id, fulfilment_status: "ready", notify: true }, A.token);
  record("Team", "Customers can't change order stages", r.status === 403, `got ${r.status}`);

  // ---- Public forms ----
  r = await api("subscribe", { email: "not-an-email" });
  record("Forms", "Newsletter refuses invalid emails", r.status === 400, `got ${r.status}`);
  r = await api("subscribe", { email: "<img src=x onerror=alert(1)>@x.com" });
  record("Forms", "Newsletter refuses script-like emails", r.status === 400, `got ${r.status}`);
  r = await api("submitQuoteRequest", { name: "x" });
  record("Forms", "Print quote refuses missing details", r.status === 400, `got ${r.status}`);
  r = await api("submitQuoteRequest", { name: "x", email: "x@x.com", phone: "0700000000", service: "business_cards", material: "x", quantity: 1e9 });
  record("Forms", "Print quote refuses absurd quantities", r.status === 400, `got ${r.status}`);
  r = await api("submitIsbnRequest", { name: "x" });
  record("Forms", "ISBN request refuses missing details", r.status === 400, `got ${r.status}`);
  r = await api("merchInterest", { item_id: "free-hoodie", name: "x", email: "x@x.com" });
  record("Forms", "Merch interest refuses made-up items", r.status === 400, `got ${r.status}`);
  r = await api("notifySubmission", { reference: "BER-TEST1" });
  record("Forms", "Manuscript alerts need sign-in", r.status === 401, `got ${r.status}`);
  r = await api("doesNotExist", {});
  record("Forms", "Unknown server addresses return 'not found'", r.status === 404, `got ${r.status}`);
  r = await api("checkoutInit", null, null, { method: "GET" });
  record("Forms", "Server actions refuse GET requests", r.status === 405, `got ${r.status}`);

  // ---- Database, straight from a customer's browser (bypassing the website) ----
  let x = await asUser(A.token, `/rest/v1/orders?reference=eq.${refA}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "paid" }) });
  let xr = await x.json().catch(() => null);
  record("Database", "A customer can't mark their own order paid", (Array.isArray(xr) && xr.length === 0) || x.status >= 400, `status ${x.status}`);
  x = await asUser(A.token, "/rest/v1/reading_licences", { method: "POST", body: JSON.stringify({ book_id: book.id, book_slug: "x", pass_type: "lifetime", licence_id: "HACK", created_by_id: A.id }) });
  record("Database", "A customer can't give themselves a free reading pass", x.status >= 400, `status ${x.status}`);
  x = await asUser(A.token, `/rest/v1/profiles?id=eq.${A.id}`, { method: "PATCH", body: JSON.stringify({ role: "admin" }) });
  const roleNow = (await (await admin(`/rest/v1/profiles?id=eq.${A.id}&select=role`)).json())[0]?.role;
  record("Database", "A customer can't make themselves admin", roleNow !== "admin", `role ${roleNow}`);
  x = await asUser(A.token, "/rest/v1/rpc/admin_set_role", { method: "POST", body: JSON.stringify({ target: A.id, new_role: "admin" }) });
  record("Database", "A customer can't use the admin role tool", x.status >= 400, `status ${x.status}`);
  x = await asUser(B.token, `/rest/v1/orders?created_by_id=eq.${A.id}&select=id`);
  xr = await x.json().catch(() => []);
  record("Database", "A customer can't read another customer's orders", Array.isArray(xr) && xr.length === 0, `${xr?.length} rows`);
  x = await asUser(null, "/rest/v1/profiles?select=email");
  xr = await x.json().catch(() => []);
  record("Database", "A visitor can't list customer emails", Array.isArray(xr) ? xr.length === 0 : x.status >= 400, `${xr?.length} rows`);
  x = await asUser(null, "/rest/v1/subscribers?select=email");
  xr = await x.json().catch(() => []);
  record("Database", "A visitor can't read the newsletter list", Array.isArray(xr) ? xr.length === 0 : x.status >= 400, `${xr?.length} rows`);

  // ---- Profile picture uploads ----
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const up = (who, path, body, type) => fetch(`${SB}/storage/v1/object/avatars/${path}`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${who.token}`, "Content-Type": type, "x-upsert": "true" }, body });
  x = await up(A, `${B.id}/hack.png`, png, "image/png");
  record("Uploads", "A customer can't upload into someone else's picture folder", x.status >= 400, `status ${x.status}`);
  x = await up(A, `${A.id}/page.html`, "<script>alert(1)</script>", "text/html");
  record("Uploads", "Web pages and scripts can't be uploaded as pictures", x.status >= 400, `status ${x.status}`);
  x = await up(A, `${A.id}/big.png`, Buffer.alloc(2.5 * 1024 * 1024, 1), "image/png");
  record("Uploads", "Pictures over 2 MB are refused", x.status >= 400, `status ${x.status}`);
  x = await up(A, `${A.id}/ok.png`, png, "image/png");
  record("Uploads", "A customer can upload their own picture (allowed)", x.status < 300, `status ${x.status}`);

  // ---- Browser security headers ----
  const home = await fetch(SITE);
  const h = (k) => home.headers.get(k) || "";
  record("Headers", "Pages tell browsers not to guess file types", h("x-content-type-options") === "nosniff", "missing");
  record("Headers", "Pages can't be framed by other sites (clickjacking)", /sameorigin|deny/i.test(h("x-frame-options")), "missing");
  record("Headers", "Pages limit what links reveal (referrer policy)", !!h("referrer-policy"), "missing");
  r = await api("subscribe", { email: "bad" });
  record("Headers", "Server replies are never cached", (r.headers.get("cache-control") || "").includes("no-store"), "missing");
}

async function cleanup() {
  for (const u of Object.values(users)) {
    await fetch(`${SB}/storage/v1/object/avatars`, { method: "DELETE", headers: { apikey: ANON, Authorization: `Bearer ${u.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [`${u.id}/ok.png`, `${u.id}/page.html`, `${u.id}/big.png`] }) }).catch(() => {});
    await admin(`/rest/v1/reading_licences?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/rest/v1/orders?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/auth/v1/admin/users/${u.id}`, { method: "DELETE" }).catch(() => {});
  }
}

try { await main(); }
catch (e) { console.error(`\nThe test stopped early: ${e.message}`); }
finally {
  await cleanup();
  const passed = results.filter((r) => r.pass).length;
  fs.writeFileSync(new URL(`../security-results${LIVE ? "-live" : ""}.json`, import.meta.url), JSON.stringify({ target: LIVE ? "live" : "practice", ran_at: new Date().toISOString(), site: SITE, passed, total: results.length, results }, null, 2));
  console.log(`\n${passed === results.length ? "🛡️" : "⚠️"}  ${passed} of ${results.length} passed · test accounts removed · saved to security-results.json\n`);
}
