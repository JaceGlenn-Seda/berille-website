// Berille PRO security test: the techniques professional testers use on banks and government sites.
// 1 Injection fuzzing (14 classic attack payloads into every input) · 2 Type confusion · 3 HTTP abuse
// 4 Race conditions · 5 Order-number guessing · 6 Every write on every table · 7 Every read on every table
// 8 Storage and database functions. Run: npm run security-test:pro (site running on :8787).
// Never sends emails (no form is allowed to succeed), cleans up after itself, never prints keys.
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
let section = "";
const head = (t) => { section = t; console.log(`\n— ${t} —`); };
const record = (test, pass, detail = "") => {
  results.push({ area: section, test, pass, detail });
  console.log(`${pass ? "✅" : "❌"} ${test}${pass ? "" : `  →  ${detail}`}`);
};
const call = async (path, { method = "POST", body, raw, token, headers = {} } = {}) => {
  const t0 = Date.now();
  const res = await fetch(`${SITE}${path}`, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: raw ?? (["GET", "HEAD", "OPTIONS"].includes(method) ? undefined : JSON.stringify(body ?? {})) });
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch { /* html or empty */ }
  return { status: res.status, data, text, ms: Date.now() - t0, type: res.headers.get("content-type") || "" };
};
const admin = (path, init = {}) => fetch(`${SB}${path}`, { ...init, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const as = (token, path, init = {}) => fetch(`${SB}${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${token || ANON}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers || {}) } });
const jsonOf = async (res) => { try { return await res.json(); } catch { return null; } };
const rows = async (path) => (await jsonOf(await admin(`/rest/v1/${path}`))) || [];
const count = async (table, filter = "") => {
  const res = await admin(`/rest/v1/${table}?select=*${filter}`, { method: "HEAD", headers: { Prefer: "count=exact" } });
  return Number((res.headers.get("content-range") || "*/0").split("/")[1]);
};
// Signs of an internal error leaking out (a stack trace, database messages, file paths).
// Careful: "stack" alone would match "paystack" in every normal checkout reply.
const noLeak = (t) => !/"stack"|\n\s+at [\w.<]+ \(|at Object\.|database error|pgrst\d|postgres|syntax error|node_modules/i.test(t || "");

const stamp = Date.now(), PASSWORD = crypto.randomBytes(18).toString("base64url") + "aA1!";
const users = {};
async function makeUser(key) {
  const email = `pro-${key}-${stamp}@berille-test.dev`;
  const u = await jsonOf(await admin("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `Pro Test ${key.toUpperCase()}` } }) }));
  if (!u?.id) throw new Error(`Could not create test user: ${JSON.stringify(u).slice(0, 160)}`);
  const t = await jsonOf(await fetch(`${SB}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: PASSWORD }) }));
  return (users[key] = { id: u.id, email, token: t?.access_token });
}

// The classic attack payloads every professional tester throws at every input.
const PAYLOADS = [
  ["SQL: always-true", "' OR '1'='1"],
  ["SQL: drop table", "'; DROP TABLE orders;--"],
  ["SQL: union select", "x' UNION SELECT email,role FROM profiles--"],
  ["SQL: time delay", "1'; SELECT pg_sleep(5);--"],
  ["Template: {{7*7}}", "{{7*7}}"],
  ["Template: ${7*7}", "${7*7}"],
  ["XSS: script tag", "<script>alert(document.cookie)</script>"],
  ["XSS: image onerror", "<img src=x onerror=alert(1)>"],
  ["Path traversal", "../../../../etc/passwd"],
  ["Null byte", "abc\u0000def"],
  ["Header injection (CRLF)", "x\r\nSet-Cookie: hacked=1"],
  ["NoSQL operator", '{"$gt":""}'],
  ["Command injection", "`id`;$(whoami)|cat /etc/passwd"],
  ["XML entity (XXE)", '<?xml version="1.0"?><!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><x>&e;</x>'],
];

async function main() {
  console.log(`\nBerille PRO security test · ${new Date().toLocaleString("en-GB")} · ${SITE}`);
  if (!(await fetch(SITE).catch(() => null))) { console.error("The site isn't running. Start it with: npm run pay-test"); process.exit(1); }
  const A = await makeUser("a"), B = await makeUser("b"), D = await makeUser("d");
  await admin(`/rest/v1/profiles?id=eq.${D.id}`, { method: "PATCH", body: JSON.stringify({ role: "admin" }) });
  const [book] = await rows("books?status=eq.live&readable_online=eq.true&price_paperback=gt.0&select=id,title,price_paperback&limit=1");
  const line = (extra = {}) => ({ kind: "print", bookId: book.id, title: book.title, format: "Paperback", qty: 1, ...extra });
  const buyer = { name: "Pro Test", phone: "0712345678", delivery: "collect" };
  const [paidOnline] = (await rows("orders?status=eq.paid&select=id,reference,items&order=created_date.desc&limit=20")).filter((o) => (o.items || []).every((i) => i.kind === "online"));
  const ordersBefore = await count("orders", "&fulfilment_status=eq.ready");

  // ---- 1. Injection fuzzing ----
  head("1. Injection fuzzing: 14 attack payloads into every input");
  for (const [label, p] of PAYLOADS) {
    const r = await call("/api/checkoutInit", { token: A.token, body: { items: [line()], ...buyer, name: `Pro ${p}` } });
    const o = r.data?.reference && (await rows(`orders?reference=eq.${r.data.reference}&select=buyer_name,amount`))[0];
    record(`Checkout name · ${label}: stored as plain text, price unchanged, nothing executed`, r.status === 200 && Number(o?.amount) === Number(book.price_paperback) && (o?.buyer_name || "").startsWith("Pro") && r.ms < 4000 && noLeak(r.text), `status ${r.status}, ${r.ms}ms`);
  }
  for (const [label, p] of PAYLOADS) {
    const r = await call("/api/checkoutInit", { token: A.token, body: { items: [line({ bookId: p })], ...buyer } });
    record(`Checkout book ID · ${label}: refused`, r.status === 400 && r.ms < 4000 && noLeak(r.text), `status ${r.status}, ${r.ms}ms`);
  }
  for (const [label, p] of PAYLOADS) {
    const r = await call("/api/checkoutVerify", { token: A.token, body: { reference: p } });
    record(`Order lookup · ${label}: refused`, r.status === 400 && noLeak(r.text), `status ${r.status}`);
  }
  for (const [label, p] of PAYLOADS) {
    const r = await call("/api/orderStatus", { token: D.token, body: { id: p, fulfilment_status: "ready", notify: false } });
    record(`Team order stage · ${label}: no order touched`, (r.status === 404 || r.status === 400) && noLeak(r.text), `status ${r.status}`);
  }
  for (const [label, p] of PAYLOADS) {
    const r = await call("/api/subscribe", { body: { email: p } });
    record(`Newsletter email · ${label}: refused`, r.status === 400 && noLeak(r.text), `status ${r.status}`);
  }
  record("No order anywhere was moved to Ready by the injection attempts", (await count("orders", "&fulfilment_status=eq.ready")) === ordersBefore, "an order changed");

  // ---- 2. Type confusion ----
  head("2. Type confusion: sending the wrong kind of data");
  const confusion = [
    ["items is an object", { items: { 0: line() }, ...buyer }, [400]],
    ["items is text", { items: "all the books", ...buyer }, [400]],
    ["items is a number", { items: 42, ...buyer }, [400]],
    ["items is null", { items: null, ...buyer }, [400]],
    ["item is null", { items: [null], ...buyer }, [400]],
    ["item kind is missing", { items: [{ bookId: book.id }], ...buyer }, [400]],
    ["book ID is a list", { items: [line({ bookId: [book.id] })], ...buyer }, [400]],
    ["book ID is an object", { items: [line({ bookId: { $ne: "" } })], ...buyer }, [400]],
    ["quantity is true", { items: [line({ qty: true })], ...buyer }, [200]],
    ["quantity is a list", { items: [line({ qty: [1, 2] })], ...buyer }, [200]],
    ["quantity is Infinity text", { items: [line({ qty: "Infinity" })], ...buyer }, [200]],
    ["name is an object", { items: [line()], ...buyer, name: { first: "x" } }, [200, 400]],
    ["phone is a number", { items: [line()], ...buyer, phone: 712345678 }, [200, 400]],
    ["delivery is an object", { items: [line()], ...buyer, delivery: { deliver: true } }, [200]],
    ["whole body is a list", [line()], [400]],
    ["100-level deep nesting", JSON.parse("[".repeat(100) + "1" + "]".repeat(100)), [400]],
  ];
  for (const [label, body, ok] of confusion) {
    const r = await call("/api/checkoutInit", { token: A.token, body });
    let fine = ok.includes(r.status) && noLeak(r.text);
    if (r.status === 200) { const o = (await rows(`orders?reference=eq.${r.data.reference}&select=amount,items`))[0]; fine = fine && Number(o?.amount) >= Number(book.price_paperback) && o.items.every((i) => i.qty >= 1 && i.qty <= 50); }
    record(`${label}: handled safely, never a crash or a cheaper bill`, fine, `status ${r.status}`);
  }

  // ---- 3. HTTP abuse ----
  head("3. HTTP abuse: odd methods, paths and headers");
  for (const m of ["PUT", "DELETE", "PATCH"]) { const r = await call("/api/checkoutInit", { method: m, token: A.token, body: { items: [line()] } }); record(`${m} requests to the server are refused`, r.status === 405, `status ${r.status}`); }
  let r = await call("/api/orderStatus", { method: "GET" });
  record("GET requests can't trigger team actions", r.status === 405, `status ${r.status}`);
  for (const p of ["/API/orderStatus", "//api/orderStatus", "/api/../server/checkout.js", "/api/%6FrderStatus", "/api/orderStatus/../checkoutInit", "/api/orderStatus.json"]) {
    r = await call(p, { body: { id: "x", fulfilment_status: "ready" } });
    record(`Disguised address ${p} can't reach team code or source`, r.status !== 200 || !r.type.includes("json") ? !r.text.includes("adminDb") && !(r.data && r.data.ok) : false, `status ${r.status}`);
  }
  r = await call("/api/checkoutInit", { token: A.token, raw: JSON.stringify({ items: [line()], ...buyer }), headers: { "Content-Type": "text/plain" } });
  record("Wrong content type can't bypass checks (prices still server-side)", r.status === 400 || (r.status === 200 && Number((await rows(`orders?reference=eq.${r.data.reference}&select=amount`))[0]?.amount) === Number(book.price_paperback)), `status ${r.status}`);
  r = await call("/api/checkoutInit", { token: A.token, body: { items: [line()], ...buyer }, headers: { "X-Forwarded-For": "127.0.0.1", "X-Original-URL": "/api/orderStatus", "X-HTTP-Method-Override": "GET", "X-Role": "admin" } });
  record("Spoofed proxy and override headers change nothing", r.status === 200 && !!r.data?.reference, `status ${r.status}`);
  r = await call("/api/orderStatus", { token: A.token, body: { id: "x", fulfilment_status: "ready" }, headers: { "X-Forwarded-For": "127.0.0.1", "X-Admin": "true", Cookie: "role=admin" } });
  record("Pretending to be local or admin via headers or cookies doesn't work", r.status === 403, `status ${r.status}`);

  // ---- 4. Race conditions ----
  head("4. Race conditions: many requests at the same instant");
  if (paidOnline) {
    const before = (await rows(`reading_licences?order_id=eq.${paidOnline.id}&select=id`)).length;
    const msg = JSON.stringify({ event: "charge.success", data: { reference: paidOnline.reference, status: "success", currency: "KES" } });
    const sig = crypto.createHmac("sha512", PSK).update(msg).digest("hex");
    await Promise.all(Array.from({ length: 12 }, () => call("/api/paystackWebhook", { raw: msg, headers: { "x-paystack-signature": sig } })));
    const after = (await rows(`reading_licences?order_id=eq.${paidOnline.id}&select=id`)).length;
    record("12 simultaneous 'paid' messages for one order create no duplicate reading passes", after === before, `passes ${before} → ${after}`);
  }
  r = await call("/api/checkoutInit", { token: A.token, body: { items: [line()], ...buyer } });
  const pendingRef = r.data?.reference;
  await Promise.all(Array.from({ length: 12 }, () => call("/api/checkoutVerify", { token: A.token, body: { reference: pendingRef } })));
  record("12 simultaneous payment checks can't turn an unpaid order paid", (await rows(`orders?reference=eq.${pendingRef}&select=status`))[0]?.status === "pending", "order changed");
  const made = await Promise.all(Array.from({ length: 10 }, () => call("/api/checkoutInit", { token: B.token, body: { items: [line()], ...buyer } })));
  const refs = made.map((m) => m.data?.reference).filter(Boolean);
  record("10 simultaneous checkouts each get their own unique order number", refs.length === 10 && new Set(refs).size === 10, `${new Set(refs).size} unique of ${refs.length}`);

  // ---- 5. Guessing order numbers ----
  head("5. Guessing other people's order numbers");
  const realRefs = (await rows("orders?select=reference&order=created_date.desc&limit=10")).map((o) => o.reference).filter((x) => /^BRL-/.test(x));
  let leaked = 0;
  for (const ref of realRefs) { const g = await call("/api/checkoutVerify", { token: B.token, body: { reference: ref } }); if (g.status !== 404 && !refs.includes(ref)) leaked++; }
  record(`Trying ${realRefs.length} real order numbers as a stranger reveals none`, leaked === 0, `${leaked} leaked`);
  const day = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  let hits = 0;
  for (let i = 0; i < 25; i++) { const g = await call("/api/checkoutVerify", { token: B.token, body: { reference: `BRL-${day}-${crypto.randomBytes(3).toString("hex").toUpperCase()}` } }); if (g.status === 200 && g.data?.reference && !refs.includes(g.data.reference)) hits++; }
  record("25 random guesses at today's order numbers find nothing", hits === 0, `${hits} hits`);
  record("Order numbers carry 16 million combinations per day (hard to guess)", /^BRL-\d{6}-[A-F0-9]{6}$/.test(pendingRef || ""), pendingRef);

  // ---- 6. Every write on every table, as a customer ----
  head("6. Every write on every table (as a signed-in customer)");
  const [anyBook] = await rows("books?select=id&limit=1");
  const [anyOrder] = await rows(`orders?created_by_id=eq.${B.id}&select=id&limit=1`);
  const writes = [
    ["books", "PATCH", `id=eq.${anyBook?.id}`, { price_paperback: 1 }],
    ["books", "DELETE", `id=eq.${anyBook?.id}`],
    ["print_rates", "PATCH", "price_kes=gt.0", { price_kes: 1 }],
    ["print_rates", "DELETE", "price_kes=gt.0"],
    ["merch_products", "PATCH", "price=gt.0", { price: 1 }],
    ["merch_products", "DELETE", "price=gt.0"],
    ["events", "PATCH", "title=neq.zzz", { title: "Hacked" }],
    ["events", "DELETE", "title=neq.zzz"],
    ["orders", "PATCH", `id=eq.${anyOrder?.id}`, { amount: 1 }],
    ["orders", "PATCH", `created_by_id=eq.${A.id}`, { status: "paid", paid_at: new Date().toISOString() }],
    ["orders", "DELETE", `created_by_id=eq.${A.id}`],
    ["reading_licences", "PATCH", "licence_id=neq.zzz", { expires_at: null }],
    ["reading_licences", "DELETE", "licence_id=neq.zzz"],
    ["quote_requests", "PATCH", "email=neq.zzz", { total_kes: 1 }],
    ["quote_requests", "DELETE", "email=neq.zzz"],
    ["isbn_requests", "PATCH", "email=neq.zzz", { status: "approved" }],
    ["isbn_requests", "DELETE", "email=neq.zzz"],
    ["submissions", "DELETE", "title=neq.zzz"],
    ["subscribers", "DELETE", "email=neq.zzz"],
    ["profiles", "PATCH", `id=neq.${A.id}`, { full_name: "Hacked" }],
    ["profiles", "DELETE", `id=eq.${A.id}`],
  ];
  // On the live site, only attack this test's own records. security-test-max covers the shared tables there
  // by writing back the value already in place, so a hole could never damage real prices or customers.
  const safe = LIVE ? writes.filter(([, , f]) => f.includes(A.id) && !f.includes("neq") || (anyOrder?.id && f.includes(anyOrder.id))) : writes;
  for (const [table, method, filter, body] of safe) {
    const before = await count(table);
    const res = await as(A.token, `/rest/v1/${table}?${filter}`, { method, body: body ? JSON.stringify(body) : undefined });
    const d = await jsonOf(res);
    const after = await count(table);
    record(`${method === "DELETE" ? "Delete" : "Change"} ${table.replace(/_/g, " ")}: blocked`, (res.status >= 400 || (Array.isArray(d) && d.length === 0)) && before === after, `status ${res.status}, ${Array.isArray(d) ? d.length : "?"} rows`);
  }
  for (const [table, body] of [["orders", { reference: "HACK", items: [], amount: 1, status: "paid", created_by_id: A.id }], ["reading_licences", { book_id: book.id, book_slug: "x", pass_type: "lifetime", licence_id: "HACK", created_by_id: A.id }], ["profiles", { id: crypto.randomUUID(), email: "x@x.co", role: "admin" }], ["isbn_requests", { name: "x", email: "x@x.co", book_title: "x", status: "approved" }]]) {
    const res = await as(A.token, `/rest/v1/${table}`, { method: "POST", body: JSON.stringify(body) });
    record(`Insert into ${table.replace(/_/g, " ")} with privileged values: blocked`, res.status >= 400, `status ${res.status}`);
  }

  // ---- 7. Every read on every private table ----
  head("7. Every read on every private table");
  for (const table of ["profiles", "orders", "reading_licences", "submissions", "subscribers", "quote_requests", "isbn_requests"]) {
    let res = await as(null, `/rest/v1/${table}?select=*`);
    let d = await jsonOf(res);
    record(`Visitor reading ${table.replace(/_/g, " ")}: nothing`, res.status >= 400 || (Array.isArray(d) && d.length === 0), `${d?.length} rows`);
    res = await as(A.token, `/rest/v1/${table}?select=*`);
    d = await jsonOf(res);
    const foreign = Array.isArray(d) ? d.filter((row) => (row.created_by_id && row.created_by_id !== A.id) || (table === "profiles" && row.id !== A.id) || table === "subscribers" || table === "isbn_requests").length : 0;
    record(`Customer reading ${table.replace(/_/g, " ")}: only their own`, res.status >= 400 || foreign === 0, `${foreign} foreign rows`);
  }

  // ---- 8. Storage and database functions ----
  head("8. Storage buckets and database functions");
  let res = await fetch(`${SB}/storage/v1/bucket`, { headers: { apikey: ANON, Authorization: `Bearer ${A.token}` } });
  let d = await jsonOf(res);
  record("A customer can't list or inspect storage buckets", res.status >= 400 || (Array.isArray(d) && d.length === 0), `${d?.length} buckets`);
  res = await fetch(`${SB}/storage/v1/bucket`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${A.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id: `hack-${stamp}`, public: true }) });
  record("A customer can't create a new public storage bucket", res.status >= 400, `status ${res.status}`);
  res = await fetch(`${SB}/storage/v1/bucket/avatars`, { method: "PUT", headers: { apikey: ANON, Authorization: `Bearer ${A.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ public: true, allowed_mime_types: ["text/html"], file_size_limit: 999999999 }) });
  record("A customer can't loosen the picture upload rules", res.status >= 400, `status ${res.status}`);
  res = await fetch(`${SB}/storage/v1/object/public/manuscripts/${B.id}/anything.pdf`);
  record("Manuscripts are not publicly downloadable", res.status >= 400, `status ${res.status}`);
  for (const fn of ["rls_auto_enable", "touch_updated_date", "handle_new_user"]) {
    res = await as(null, `/rest/v1/rpc/${fn}`, { method: "POST", body: "{}" });
    record(`Visitors can't run the internal database function ${fn}`, res.status >= 400, `status ${res.status}`);
  }
  res = await as(A.token, "/rest/v1/rpc/admin_set_role", { method: "POST", body: JSON.stringify({ target: B.id, new_role: "admin" }) });
  const [bp] = await rows(`profiles?id=eq.${B.id}&select=role`);
  record("A customer can't promote another customer to admin", res.status >= 400 && bp?.role !== "admin", `status ${res.status}, role ${bp?.role}`);
  res = await as(D.token, "/rest/v1/rpc/admin_set_role", { method: "POST", body: JSON.stringify({ target: D.id, new_role: "user" }) });
  record("Admins can't lock themselves out by removing their own access", res.status >= 400, `status ${res.status}`);
  res = await as(D.token, "/rest/v1/rpc/admin_set_role", { method: "POST", body: JSON.stringify({ target: B.id, new_role: "superadmin" }) });
  record("Made-up roles like 'superadmin' are refused", res.status >= 400, `status ${res.status}`);
}

async function cleanup() {
  for (const u of Object.values(users)) {
    await admin(`/rest/v1/reading_licences?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/rest/v1/orders?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    await admin(`/auth/v1/admin/users/${u.id}`, { method: "DELETE" }).catch(() => {});
  }
  await fetch(`${SB}/storage/v1/bucket/hack-${stamp}`, { method: "DELETE", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` } }).catch(() => {});
}

try { await main(); }
catch (e) { console.error(`\nThe test stopped early: ${e.message}`); }
finally {
  await cleanup();
  const passed = results.filter((r) => r.pass).length;
  fs.writeFileSync(new URL(`../security-results-pro${LIVE ? "-live" : ""}.json`, import.meta.url), JSON.stringify({ target: LIVE ? "live" : "practice", ran_at: new Date().toISOString(), site: SITE, passed, total: results.length, results }, null, 2));
  console.log(`\n${passed === results.length ? "🛡️" : "⚠️"}  ${passed} of ${results.length} passed · test accounts removed · saved to security-results-pro.json\n`);
}
