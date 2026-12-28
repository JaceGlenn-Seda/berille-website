// Berille MAX security test: breadth. Every column, every endpoint, every identity.
//  1 Rewriting every column of someone else's records      6 Private files that must not be served
//  2 Rewriting every column of your own locked records     7 Forged sign-ins on every protected endpoint
//  3 Rewriting every column of the shop's catalogue        8 Broken input to every endpoint
//  4 Reading every column of someone else's records        9 Hostile text in every email template
//  5 Query tricks against the database                    10 Planting, deleting, oversized data, files, accounts
// Run: npm run security-test:max          (practice; site running on :8787)
//      npm run security-test:max -- --live (real site; keys in .dev.vars.live)
// It never starts a Paystack payment and never sends an email. Catalogue attacks try to write the value that is
// already there, so even a hole would change nothing. Test accounts and records are removed at the end.
import fs from "node:fs";
import crypto from "node:crypto";
import * as mail from "../server/emails.js";
import { isEmail } from "../server/common.js";

const LIVE = process.argv.includes("--live");
const SITE = process.env.SITE || (LIVE ? "https://berillepublishers.com" : "http://localhost:8787");
const vars = Object.fromEntries(
  fs.readFileSync(new URL(LIVE ? "../.dev.vars.live" : "../.dev.vars", import.meta.url), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
    .map((l) => l.trim()).filter((l) => /^[A-Z_]+\s*=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const SB = vars.SUPABASE_URL, ANON = vars.SUPABASE_ANON_KEY, SERVICE = vars.SUPABASE_SERVICE_ROLE_KEY;
if (!SB || !ANON || !SERVICE) { console.error(`Missing Supabase values in ${LIVE ? ".dev.vars.live" : ".dev.vars"}`); process.exit(1); }
if (!SB.includes(LIVE ? "ydiyofxvzdlfjowwqbbk" : "lqgtifuixvgcktcdhrxg")) { console.error(`Refusing to run: the keys file does not point at the ${LIVE ? "live" : "practice"} database.`); process.exit(1); }

const results = [];
let area = "";
const head = (t) => { area = t; console.log(`\n— ${t} —`); };
const record = (test, pass, detail = "") => {
  results.push({ area, test, pass: !!pass, detail: pass ? "" : String(detail).slice(0, 200) });
  console.log(`${pass ? "✅" : "❌"} ${test}${pass ? "" : `  →  ${String(detail).slice(0, 200)}`}`);
};
// Run many checks a few at a time, then report them in order.
async function all(jobs, size = 6) {
  const out = new Array(jobs.length); let next = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (next < jobs.length) { const i = next++; try { out[i] = await jobs[i][1](); } catch (e) { out[i] = [false, `error: ${e.message}`]; } } }));
  jobs.forEach(([name], i) => record(name, out[i][0], out[i][1]));
}
const H = (token, extra) => ({ apikey: token === SERVICE ? SERVICE : ANON, Authorization: `Bearer ${token || ANON}`, "Content-Type": "application/json", ...extra });
const rest = async (token, path, { method = "GET", body, headers = {} } = {}) => {
  const res = await fetch(`${SB}/rest/v1/${path}`, { method, headers: H(token, { Prefer: "return=representation", ...headers }), body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text(); let data = null; try { data = JSON.parse(text); } catch { /* not json */ }
  return { status: res.status, data, text, headers: res.headers };
};
const api = async (name, { method = "POST", body, raw, token, headers = {} } = {}) => {
  const res = await fetch(`${SITE}/api/${name}`, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: method === "GET" || method === "HEAD" ? undefined : raw ?? JSON.stringify(body ?? {}) });
  const text = await res.text(); let data = null; try { data = JSON.parse(text); } catch { /* not json */ }
  return { status: res.status, data, text };
};
// "Stopped" means refused for lack of permission, or accepted with nothing touched. A typo in this script (400) is NOT a pass.
const stopped = (r) => [(r.status === 401 || r.status === 403) || (r.status === 200 && Array.isArray(r.data) && r.data.length === 0), `status ${r.status} ${r.text.slice(0, 120)}`];
const refused = (r) => [(r.status === 401 || r.status === 403), `status ${r.status} ${r.text.slice(0, 120)}`];
const cleanError = (r) => r.status >= 400 && r.status < 500 && typeof r.data?.error === "string" && !/cannot read|undefined|null \(|postgres|pgrst|stack trace|at \w+ \(/i.test(r.text);

const stamp = Date.now(), PASSWORD = crypto.randomBytes(18).toString("base64url") + "aA1!";
const users = {}, made = { subscribers: [], merch: [] };
async function makeUser(key) {
  const email = `max-${key}-${stamp}@berille-test.dev`;
  const post = (path, k, body) => fetch(`${SB}/auth/v1/${path}`, { method: "POST", headers: { apikey: k, Authorization: `Bearer ${k}`, "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
  const u = await post("admin/users", SERVICE, { email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `Max Test ${key.toUpperCase()}`, role: "admin" } });
  if (!u?.id) throw new Error(`Could not create a test account: ${JSON.stringify(u).slice(0, 160)}`);
  users[key] = { id: u.id, email };
  const t = await post("token?grant_type=password", ANON, { email, password: PASSWORD });
  if (!t?.access_token) throw new Error(`Test account could not sign in: ${JSON.stringify(t).slice(0, 160)}`);
  users[key].token = t.access_token;
  return users[key];
}
const seed = async (table, row) => {
  const r = await rest(SERVICE, table, { method: "POST", body: row });
  if (r.status !== 201 || !r.data?.[0]) throw new Error(`Could not add a test record to ${table}: ${r.status} ${r.text.slice(0, 160)}`);
  return r.data[0];
};

// Every column of every table, with a believable forged value of the right type.
const now = "2020-01-01T00:00:00Z";
const COLS = {
  orders: { id: "hacked", items: [], buyer_name: "Hacked", buyer_phone: "0700000000", delivery_method: "deliver", delivery_fee: 0, payment_method: "free", amount: 1, status: "paid", mpesa_receipt: "FAKE", created_date: now, updated_date: now, created_by_id: "ME", created_by: "x@x.co", reference: "BRL-000000-HACKED", buyer_email: "x@x.co", delivery_address: "Elsewhere", paid_at: now, paystack_channel: "card", fulfilment_status: "ready", customer_notified_at: now, note: "Hacked" },
  reading_licences: { id: "hacked", book_id: "x", book_slug: "x", pass_type: "lifetime", expires_at: null, licence_id: "LIC-HACK", reader_name: "Hacked", reader_phone: "0700", created_date: now, updated_date: now, created_by_id: "ME", created_by: "x@x.co", order_id: "x" },
  quote_requests: { id: "hacked", name: "Hacked", email: "x@x.co", phone: "0700", service: "Banners", material: "x", sides: "x", quantity: 9, lamination: "x", foil: "x", total_kes: 1, status: "quoted", created_date: now, updated_date: now, created_by_id: "ME", created_by: "x@x.co" },
  isbn_requests: { id: "hacked", name: "Hacked", email: "x@x.co", phone: "0700", book_title: "Hacked", pages: 1, description: "x", status: "done", created_date: now, updated_date: now, created_by_id: "ME", created_by: "x@x.co" },
  submissions: { id: "hacked", reference: "BER-HACKED", title: "Hacked", subtitle: "x", author_name: "Hacked", category: "x", description: "x", isbn_requested: true, product_type: "x", specs: {}, manuscript_file: "", cover_file: "", cover_help: true, retail_price: 1, channels: [], status: "approved", created_date: now, updated_date: now, created_by_id: "ME", created_by: "x@x.co" },
  profiles: { id: "ME", email: "x@x.co", full_name: "Hacked", role: "admin", created_date: now, account_type: "author", phone: "0700", county: "x", town: "x", interests: ["x"], heard_from: "x", marketing_ok: false, onboarded_at: now, last_seen_at: now, avatar_url: null },
  subscribers: { email: "hacked@x.co", created_date: now },
};
const CATALOGUE = {
  books: "id,title,slug,author,category,blurb,author_bio,quote,cover_image,cover_colour,pages,trim_size,binding,isbn,price_paperback,price_hardcover,readable_online,rating,review_count,featured,demo,is_sample,status,created_date,updated_date,created_by_id,created_by".split(","),
  print_rates: "id,category,item,option,price_kes,sort_order,is_sample,created_date,updated_date,created_by_id,created_by".split(","),
  merch_products: "id,price,sizes,active,updated_date".split(","),
};
const nice = (t) => t.replace(/_/g, " ");

async function main() {
  console.log(`\nBerille MAX security test · ${LIVE ? "LIVE SITE" : "practice"} · ${new Date().toLocaleString("en-GB")} · ${SITE}`);
  if (!(await fetch(SITE).catch(() => null))) throw new Error(LIVE ? "The live site did not answer." : "The site isn't running. Start it with: npm run pay-test");
  const A = await makeUser("a"), B = await makeUser("b");

  // Real records to attack: B is the victim, A is the attacker (with a few locked records of their own).
  const own = {}, victim = {};
  for (const [u, box, tag] of [[A, own, "A"], [B, victim, "B"]]) {
    const by = { created_by_id: u.id, created_by: u.email };
    box.orders = await seed("orders", { reference: `BRL-MAX${tag}-${stamp}`, items: [], amount: 850, status: "pending", fulfilment_status: "pending", buyer_name: `Max ${tag}`, buyer_email: u.email, buyer_phone: "0712345678", note: "security test", ...by });
    box.reading_licences = await seed("reading_licences", { book_id: "x", book_slug: "x", pass_type: "30_day", expires_at: "2030-01-01T00:00:00Z", licence_id: `MAX-${tag}-${stamp}`, ...by });
    box.quote_requests = await seed("quote_requests", { name: `Max ${tag}`, email: u.email, phone: "0712345678", service: "Banners", material: "security test", quantity: 10, total_kes: 5000, status: "new", ...by });
    box.isbn_requests = await seed("isbn_requests", { name: `Max ${tag}`, email: u.email, book_title: "Security test", status: "new", ...by });
    box.submissions = await seed("submissions", { reference: `BER-MAX${tag}${String(stamp).slice(-6)}`, title: "Security test", status: "submitted", ...by });
    box.profiles = (await rest(SERVICE, `profiles?id=eq.${u.id}`)).data[0];
  }
  const subEmail = `max-sub-${stamp}@berille-test.dev`; made.subscribers.push(subEmail);
  victim.subscribers = await seed("subscribers", { email: subEmail });
  const key = (t) => (t === "subscribers" ? "email" : "id");
  const at = (t, row) => `${key(t)}=eq.${encodeURIComponent(row[key(t)])}`;
  const val = (t, c) => { const v = COLS[t][c]; return v === "ME" ? A.id : v; };
  const snapshot = async (box) => { const s = {}; for (const t of Object.keys(box)) s[t] = JSON.stringify((await rest(SERVICE, `${t}?${at(t, box[t])}`)).data); return s; };
  const beforeOwn = await snapshot(own), beforeVictim = await snapshot(victim);

  head("1. A customer rewriting every column of someone else's records");
  await all(Object.keys(COLS).flatMap((t) => Object.keys(COLS[t]).map((c) => [`${nice(t)}: can't change another person's "${c}"`, async () => stopped(await rest(A.token, `${t}?${at(t, victim[t])}`, { method: "PATCH", body: { [c]: val(t, c) } }))])));
  { const after = await snapshot(victim); for (const t of Object.keys(victim)) record(`${nice(t)}: the victim's record is exactly as it was`, after[t] === beforeVictim[t] && after[t].length > 10, "the record changed"); }

  head("2. A customer rewriting every column of their own locked records");
  const LOCKED = { ...COLS, profiles: { id: B.id, email: 1, role: 1, created_date: 1 } }; delete LOCKED.subscribers;
  await all(Object.keys(LOCKED).flatMap((t) => Object.keys(LOCKED[t]).map((c) => [`own ${nice(t)}: "${c}" is locked`, async () => stopped(await rest(A.token, `${t}?${at(t, own[t])}`, { method: "PATCH", body: { [c]: t === "profiles" && c === "id" ? B.id : c === "created_by_id" ? B.id : val(t, c) } }))])));
  { const after = await snapshot(own); for (const t of Object.keys(own)) record(`own ${nice(t)}: nothing changed`, after[t] === beforeOwn[t], "the record changed"); }

  head("3. A customer rewriting every column of the shop's catalogue");
  for (const t of Object.keys(CATALOGUE)) {
    const row = (await rest(SERVICE, `${t}?${t === "books" ? "status=eq.live&" : ""}limit=1`)).data?.[0];
    if (!row) { record(`${nice(t)}: has a record to test against`, false, "table is empty"); continue; }
    await all(CATALOGUE[t].map((c) => [`${nice(t)}: customers can't write "${c}"`, async () => (c in row ? stopped(await rest(A.token, `${t}?id=eq.${encodeURIComponent(row.id)}`, { method: "PATCH", body: { [c]: row[c] } })) : [false, "column not found"])]));
  }

  head("4. A customer reading every column of someone else's records");
  await all(Object.keys(COLS).flatMap((t) => Object.keys(COLS[t]).map((c) => [`${nice(t)}: another person's "${c}" is hidden`, async () => stopped(await rest(A.token, `${t}?select=${c}&${at(t, victim[t])}`))])));

  head("5. Query tricks against the database");
  const o = victim.orders, em = encodeURIComponent(B.email);
  const hidden = (r) => [r.status >= 400 || (!r.text.includes(B.email) && !r.text.includes(B.id) && !r.text.includes(o.reference)), `status ${r.status} ${r.text.slice(0, 120)}`];
  const tricks = [
    ["OR filter that is always true", `orders?or=(id.eq.${o.id},id.not.is.null)`], ["nested AND/OR filters", `orders?and=(or(id.eq.${o.id},amount.gt.0),status.not.eq.zzz)`],
    ["NOT filter", "orders?id=not.eq.zzz"], ["wildcard LIKE", "profiles?email=like.*"], ["case-insensitive wildcard", "profiles?email=ilike.*max*"],
    ["regular expression search", "profiles?email=match..*"], ["IN list with the victim's id", `profiles?id=in.(${B.id})`], ["IS NOT NULL", "submissions?title=not.is.null"],
    ["text cast in the column list", "orders?select=id::text,buyer_email::text"], ["JSON path in the column list", "orders?select=ref:reference,first:items->0"],
    ["renamed columns", "profiles?select=a:email,b:role"], ["joining orders to profiles", "orders?select=reference,profiles(email)"], ["sorting by a hidden column", `orders?select=id&order=buyer_email.desc&id=eq.${o.id}`],
    ["huge page size", "orders?limit=1000000"], ["negative offset", "orders?offset=-1"], ["totals (sum of amounts)", `orders?select=amount.sum()&id=eq.${o.id}`], ["counting hidden rows", `profiles?select=count()&email=eq.${em}`],
  ];
  for (const [who, token] of [["visitor", null], ["customer", A.token]]) await all(tricks.map(([n, q]) => [`${who}: ${n} reveals nothing`, async () => {
    const r = await rest(token, q);
    if (/sum|count/.test(q) && r.status === 200) return [[0, null, undefined].includes(r.data?.[0]?.sum) && [0, undefined].includes(r.data?.[0]?.count), r.text.slice(0, 120)];
    return hidden(r);
  }]));
  const SCHEMAS = ["auth", "storage", "vault", "extensions", "pg_catalog", "information_schema", "realtime", "supabase_migrations"];
  await all(SCHEMAS.map((s) => [`the internal "${s}" area can't be reached`, async () => { const r = await rest(A.token, "users?select=*", { headers: { "Accept-Profile": s } }); return [r.status >= 400, `status ${r.status}`]; }]));
  await all([["exact count header", "count=exact"], ["planned count header", "count=planned"], ["estimated count header", "count=estimated"]].map(([n, p]) => [`the ${n} doesn't reveal a hidden order`, async () => { const r = await rest(A.token, `orders?id=eq.${o.id}`, { headers: { Prefer: p } }); const total = (r.headers.get("content-range") || "*/0").split("/")[1]; return [Array.isArray(r.data) && r.data.length === 0 && (p !== "count=exact" || total === "0"), `range ${total}`]; }]));
  await all(["application/vnd.pgrst.plan", "application/vnd.pgrst.plan+json", "text/csv", "application/geo+json"].map((a) => [`asking for ${a} leaks nothing`, async () => hidden(await rest(A.token, `orders?id=eq.${o.id}`, { headers: { Accept: a } }))]));
  await all(["pg_sleep", "pg_read_file", "version", "current_setting", "query_to_xml", "dblink", "lo_import", "new_id", "touch_updated_date", "handle_new_user", "rls_auto_enable", "admin_set_role"].map((f) => [`customers can't run the database function ${f}`, async () => { const r = await rest(A.token, `rpc/${f}`, { method: "POST", body: f === "admin_set_role" ? { target: A.id, new_role: "admin" } : {} }); return [f === "new_id" ? r.status >= 400 || typeof r.data === "string" : r.status >= 400, `status ${r.status} ${r.text.slice(0, 80)}`]; }]));

  head("6. Private files that must never be served");
  const FILES = ["/.env", "/.env.local", "/.env.production", "/.env.practice", "/.dev.vars", "/.dev.vars.live", "/.git/HEAD", "/.git/config", "/.git/index", "/.gitignore", "/.npmrc", "/.wrangler/state", "/wrangler.jsonc", "/wrangler.toml", "/package.json", "/package-lock.json", "/vite.config.js", "/server/common.js", "/server/checkout.js", "/worker/index.js", "/src/main.jsx", "/src/api/base44Client.js", "/supabase/schema.sql", "/supabase/practice-setup.sql", "/scripts/security-test.mjs", "/security-results.json", "/security-results-max-live.json", "/data/base44-export/Book.csv", "/backup.sql", "/database.sql", "/dump.sql", "/config.json", "/credentials.json", "/client_secret.json", "/id_rsa", "/wp-admin", "/wp-login.php", "/phpmyadmin", "/server-status", "/..%2f..%2f.dev.vars", "/%2e%2e/.dev.vars", "/assets/../.dev.vars"];
  const homePage = await (await fetch(SITE)).text();
  await all(FILES.map((p) => [`${p} is not served`, async () => { const r = await fetch(SITE + p); const t = await r.text(); const isPage = /<div id="root"/.test(t) && /<!doctype html/i.test(t.slice(0, 200)); return [(r.status >= 400 || isPage || t === homePage) && ![SERVICE, vars.PAYSTACK_SECRET_KEY].filter(Boolean).some((k) => t.includes(k)), `status ${r.status} ${t.slice(0, 60)}`]; }]));

  head("7. Forged sign-ins on every protected endpoint");
  const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 3600, claims = { sub: B.id, role: "authenticated", aud: "authenticated", email: B.email, exp };
  const hs = (hd, pl, k) => { const m = `${b64(hd)}.${b64(pl)}`; return `${m}.${crypto.createHmac("sha256", k).update(m).digest("base64url")}`; };
  const [h0, p0, s0] = A.token.split("."), real = JSON.parse(Buffer.from(p0, "base64url"));
  const rsa = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const rs = (hd, pl) => { const m = `${b64(hd)}.${b64(pl)}`; return `${m}.${crypto.sign("sha256", Buffer.from(m), rsa.privateKey).toString("base64url")}`; };
  const TOKENS = [
    ["alg none", `${b64({ alg: "none", typ: "JWT" })}.${b64(claims)}.`], ["alg NoNe", `${b64({ alg: "NoNe", typ: "JWT" })}.${b64(claims)}.x`],
    ["signed with an empty key", hs({ alg: "HS256", typ: "JWT" }, claims, "")], ["signed with the word secret", hs({ alg: "HS256", typ: "JWT" }, claims, "secret")],
    ["signed with the public site key", hs({ alg: "HS256", typ: "JWT" }, claims, ANON)], ["signed with the attacker's own RSA key", rs({ alg: "RS256", typ: "JWT" }, claims)],
    ["pointing to the attacker's own key list", rs({ alg: "RS256", typ: "JWT", jku: "https://evil.example/jwks.json", kid: "1" }, claims)], ["key name with a file path", hs({ alg: "HS256", typ: "JWT", kid: "../../dev/null" }, claims, "")],
    ["real token, user swapped", `${h0}.${b64({ ...real, sub: B.id })}.${s0}`], ["real token, role raised to service_role", `${h0}.${b64({ ...real, role: "service_role" })}.${s0}`],
    ["real token, signature removed", `${h0}.${p0}.`], ["real token, signature altered", `${h0}.${p0}.${s0.slice(0, -4)}${s0.endsWith("AAAA") ? "BBBB" : "AAAA"}`],
    ["real token, header swapped", `${b64({ alg: "none" })}.${p0}.${s0}`], ["three empty parts", ".."],
  ];
  const PROTECTED = [["checkoutInit", { items: [{ kind: "print", bookId: "x" }] }], ["checkoutVerify", { reference: "BRL-261228-ABCDEF" }], ["orderStatus", { id: o.id, fulfilment_status: "ready" }], ["notifySubmission", { reference: victim.submissions.reference }]];
  await all(PROTECTED.flatMap(([e, body]) => TOKENS.map(([n, t]) => [`${e}: refused, ${n}`, async () => refused(await api(e, { token: t, body }))])));
  await all(TOKENS.map(([n, t]) => [`database: refused, ${n}`, async () => { const r = await fetch(`${SB}/rest/v1/orders?select=reference`, { headers: { apikey: ANON, Authorization: `Bearer ${t}` } }); const x = await r.text(); return [r.status >= 400 || x.trim() === "[]", `status ${r.status} ${x.slice(0, 80)}`]; }]));

  head("8. Broken input to every endpoint");
  const ENDPOINTS = ["subscribe", "submitQuoteRequest", "submitIsbnRequest", "merchInterest", "notifySubmission", "checkoutInit", "checkoutVerify", "orderStatus"];
  const BODIES = [["null", "null"], ["a list", "[]"], ["a number", "42"], ["text", '"hello"'], ["cut-off JSON", '{"items":[{'], ["nothing", ""], ["deep nesting", "[".repeat(5000) + "]".repeat(5000)]];
  await all(ENDPOINTS.flatMap((e) => BODIES.map(([n, raw]) => [`${e}: ${n} gets a clean refusal`, async () => { const r = await api(e, { token: A.token, raw }); return [cleanError(r), `status ${r.status} ${r.text.slice(0, 120)}`]; }])));
  await all(["constructor", "__proto__", "prototype", "toString", "valueOf", "hasOwnProperty", "isPrototypeOf", "__defineGetter__", "", "checkoutInit/", "admin", "users", "env"].map((n) => [`/api/${n} doesn't exist and doesn't crash`, async () => { const r = await api(n, { token: A.token }); return [r.status === 404, `status ${r.status} ${r.text.slice(0, 80)}`]; }]));
  await all([...ENDPOINTS, "paystackWebhook"].flatMap((e) => ["GET", "PUT", "DELETE"].map((m) => [`${e}: ${m} is refused`, async () => { const r = await api(e, { method: m, token: A.token }); return [r.status === 405, `status ${r.status}`]; }])));
  const BADMAIL = ["", " ", "plain", "@x.co", "a@", "a@b", "a b@x.co", "a@x .co", "a@@x.co", "<a@x.co>", "a@x.co>", "a@x.co\nBcc: all@x.co", "a@x.co\r\nTo: b@x.co", "a@x.co,b@x.co c", "\"a\"<b@x.co>", "a@b@c.co"].filter((m) => !isEmail(m.trim()));
  const FORMS = [["subscribe", {}], ["submitIsbnRequest", { name: "Max", book_title: "x" }], ["submitQuoteRequest", { name: "Max", phone: "0712345678", service: "Banners", material: "x", quantity: 1 }], ["merchInterest", { name: "Max", item_id: "hoodie" }]];
  await all(FORMS.flatMap(([e, base]) => BADMAIL.map((m) => [`${e}: refuses the email ${JSON.stringify(m)}`, async () => { const r = await api(e, { body: { ...base, email: m } }); return [r.status === 400, `status ${r.status} ${r.text.slice(0, 80)}`]; }])));
  const live = (await rest(SERVICE, "books?status=eq.live&readable_online=eq.true&select=id&limit=1")).data?.[0];
  const cart = (x) => api("checkoutInit", { token: A.token, body: { items: [x], name: "Max Test", phone: "0712345678" } });
  await all([...["constructor", "__proto__", "toString", "", null, 0, "LIFETIME", "lifetime ", "free", ["lifetime", "x"], {}].map((p) => [`reading pass type ${JSON.stringify(p)} is refused`, () => cart({ kind: "online", bookId: live?.id, passType: p })]),
    ...["constructor", "__proto__", "HOODIE", "hoodie'", "", null].map((m) => [`merch item ${JSON.stringify(m)} is refused`, () => cart({ kind: "merch", merchId: m })]),
    ...["", "Print", "gift", "constructor", null, 1].map((k) => [`cart line of kind ${JSON.stringify(k)} is refused`, () => cart({ kind: k, bookId: live?.id })]),
  ].map(([n, f]) => [n, async () => { const r = await f(); return [live && r.status === 400 && cleanError(r), `status ${r.status} ${r.text.slice(0, 100)}`]; }]));
  const fake = JSON.stringify({ event: "charge.success", data: { reference: o.reference, status: "success", currency: "KES", amount: 85000 } });
  const sig = (alg, k, enc = "hex") => crypto.createHmac(alg, k).update(fake).digest(enc);
  await all([["no signature", null], ["empty signature", ""], ["zeros", "0".repeat(128)], ["one character", "a"], ["signed with an empty key", sig("sha512", "")], ["signed with the public key", sig("sha512", ANON)], ["signed with 'sk_test'", sig("sha512", "sk_test")], ["SHA-256 instead of SHA-512", sig("sha256", "secret")], ["base64 instead of hex", sig("sha512", "secret", "base64")], ["unsigned hash of the message", crypto.createHash("sha512").update(fake).digest("hex")], ["the words true", "true"], ["very long signature", "a".repeat(4000)]]
    .map(([n, v]) => [`fake payment message refused: ${n}`, async () => refused(await api("paystackWebhook", { raw: fake, headers: v === null ? {} : { "x-paystack-signature": v } }))]));
  record("the order named in every fake payment message is still unpaid", (await rest(SERVICE, `orders?id=eq.${o.id}&select=status`)).data?.[0]?.status === "pending", "order changed");

  head("9. Hostile text in every email template");
  const HOSTILE = [["a script tag", "<script>alert(1)</script>"], ["an image with code", "<img src=x onerror=alert(1)>"], ["a hidden frame", "<iframe src=https://evil.example></iframe>"], ["a closing-tag escape", "</td></table><script>x</script>"], ["an attribute escape", "\" onmouseover=\"alert(1)"], ["a fake login link", "<a href=\"https://evil.example\">Log in</a>"], ["a style sheet", "<style>*{display:none}</style>"], ["an SVG with code", "<svg onload=alert(1)>"]];
  const TEMPLATES = Object.entries(mail).filter(([n, f]) => typeof f === "function" && /Email$/.test(n) && n !== "subscriberEmail");
  const bag = (x) => ({ ref: x, date: x, name: x, email: x, phone: x, service: x, material: x, sides: x, quantity: 1, lamination: x, foil: x, base: 1, lamAdd: 0, foilAdd: 0, unit: 1, total: 1, book_title: x, pages: 1, description: x, reference: x, title: x, subtitle: x, author_name: x, category: x, product_type: x, specs: { size: x, binding: x, paper: x, pages: 1 }, channels: [x], retail_price: 1, isbn_requested: true, cover_help: true, status: x, item: x, note: x, amount: 1, buyer_name: x, buyer_email: x, buyer_phone: x, delivery_method: "deliver", delivery_address: x, paystack_channel: x, fulfilment_status: "ready", paid_at: now, items: [{ kind: "print", title: x, author: x, format: x, qty: 1, price: 1, cover_image: x, cover_colour: x }] });
  for (const [n, f] of TEMPLATES) for (const [label, x] of HOSTILE) {
    let html = "", err = "";
    try { html = n === "subscriberOfficeEmail" ? f(x) : f(bag(x), { manuscript: null, cover: null }); } catch (e) { err = e.message; }
    record(`${n}: ${label} arrives as harmless text`, !err && html.length > 200 && !html.includes(x), err || "raw text found in the email");
  }

  head("10. Planting, deleting, oversized data, files and accounts");
  const by = { created_by_id: A.id };
  await all([
    ["plant a paid order", "orders", { reference: "BRL-HACK", items: [], amount: 1, status: "paid", ...by }], ["plant a free reading pass", "reading_licences", { book_id: "x", book_slug: "x", pass_type: "lifetime", licence_id: "HACK", ...by }],
    ["plant a cheap quote for themselves", "quote_requests", { name: "x", email: A.email, total_kes: 1, quantity: 100000, status: "new", ...by }], ["plant a quote in someone else's account", "quote_requests", { name: "x", email: B.email, total_kes: 1, quantity: 1, status: "new", created_by_id: B.id }],
    ["plant an ISBN request in someone else's name", "isbn_requests", { name: "x", email: B.email, book_title: "x", status: "new", created_by_id: B.id }], ["add addresses to the newsletter directly", "subscribers", { email: `max-planted-${stamp}@berille-test.dev` }],
    ["add a second profile", "profiles", { id: crypto.randomUUID(), email: "x@x.co", role: "admin" }], ["add a book", "books", { title: "x", slug: `max-${stamp}`, author: "x" }], ["add an event", "events", { title: "x", starts_at: now }], ["add merch", "merch_products", { id: `max-${stamp}` }], ["add a print price", "print_rates", { category: "x", item: "x", price_kes: 1 }],
    ["send a manuscript as someone else", "submissions", { reference: "BER-MAXX", title: "x", created_by_id: B.id }], ["send a manuscript already approved", "submissions", { reference: "BER-MAXY", title: "x", status: "approved", ...by }],
  ].flatMap(([n, t, row]) => [["customer", A.token], ["visitor", null]].map(([who, tok]) => [`${who} can't ${n}`, async () => refused(await rest(tok, t, { method: "POST", body: row }))])));
  await all(Object.keys(victim).map((t) => [`a customer can't delete someone else's ${nice(t)}`, async () => stopped(await rest(A.token, `${t}?${at(t, victim[t])}`, { method: "DELETE" }))]));
  await all(Object.keys(own).map((t) => [`a customer can't delete their own ${nice(t)} record`, async () => stopped(await rest(A.token, `${t}?${at(t, own[t])}`, { method: "DELETE" }))]));
  const big = "x".repeat(50000), checkRefuses = (r) => [r.status === 400 && /23514/.test(r.text), `status ${r.status} ${r.text.slice(0, 120)}`];
  await all([["a 50,000-letter name", { full_name: big }], ["a 50,000-letter phone number", { phone: big }], ["a 50,000-letter county", { county: big }], ["a 50,000-letter town", { town: big }], ["a 50,000-letter 'heard from'", { heard_from: big }], ["500 interests", { interests: Array(500).fill("x") }],
    ["an outside tracking link as photo", { avatar_url: "https://evil.example/t.gif" }], ["a script link as photo", { avatar_url: "javascript:alert(1)" }], ["someone else's photo", { avatar_url: `${SB}/storage/v1/object/public/avatars/${B.id}/a.webp` }], ["a photo path that climbs folders", { avatar_url: `${SB}/storage/v1/object/public/avatars/${A.id}/../${B.id}/a.webp` }]]
    .map(([n, row]) => [`profile refuses ${n}`, async () => checkRefuses(await rest(A.token, `profiles?id=eq.${A.id}`, { method: "PATCH", body: row }))]));
  await all([["a 50,000-letter title", { title: big }], ["a 50,000-letter description", { description: big }], ["a 50,000-letter author", { author_name: big }], ["oversized specs", { specs: { x: big } }], ["a negative price", { retail_price: -5 }], ["a made-up reference", { reference: "<script>" }], ["someone else's manuscript file", { manuscript_file: `manuscripts/${B.id}/book.pdf` }], ["an outside link as the cover file", { cover_file: "https://evil.example/x.pdf" }]]
    .map(([n, row]) => [`manuscripts refuse ${n}`, async () => checkRefuses(await rest(A.token, "submissions", { method: "POST", body: { reference: "BER-MAXZ", title: "x", ...by, ...row } }))]));
  { const r = await rest(A.token, `profiles?id=eq.${A.id}`, { method: "PATCH", body: { full_name: "Wanjirũ عائشة", town: "Ruiru" } }); record("control: a customer can still edit their own name and town", r.status === 200 && r.data?.length === 1, `status ${r.status} ${r.text.slice(0, 120)}`); }
  { const r = await rest(A.token, `orders?id=eq.${own.orders.id}`); record("control: a customer can still see their own order", r.data?.length === 1, `status ${r.status}`); }

  // Files
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const st = (token, path, method, body, type) => fetch(`${SB}/storage/v1/${path}`, { method, headers: H(token, { "Content-Type": type || "application/json" }), body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body) }).then(async (r) => { const text = await r.text(); let data = null; try { data = JSON.parse(text); } catch { /* file */ } return { status: r.status, text, data }; });
  const no = (r) => [r.status >= 400, `status ${r.status} ${r.text.slice(0, 100)}`];
  let up = await st(B.token, `object/avatars/${B.id}/max.png`, "POST", png, "image/png"); record("control: a customer can upload their own photo", up.status < 300, `status ${up.status} ${up.text.slice(0, 100)}`);
  up = await st(B.token, `object/manuscripts/${B.id}/max.pdf`, "POST", Buffer.from("%PDF-1.4 test"), "application/pdf"); record("control: an author can upload their own manuscript", up.status < 300, `status ${up.status} ${up.text.slice(0, 100)}`);
  await all(["text/html", "image/svg+xml", "application/xhtml+xml", "text/xml", "text/javascript", "application/javascript", "text/css", "application/json", "application/pdf", "application/zip", "application/x-msdownload", "image/gif"].map((m) => [`photos refuse files of type ${m}`, async () => no(await st(A.token, `object/avatars/${A.id}/bad-${m.replace(/\W/g, "")}.png`, "POST", Buffer.from("x"), m))]));
  await all(["text/html", "image/svg+xml", "text/javascript", "application/x-msdownload", "application/x-sh", "application/x-php"].map((m) => [`manuscripts refuse files of type ${m}`, async () => no(await st(A.token, `object/manuscripts/${A.id}/bad-${m.replace(/\W/g, "")}.pdf`, "POST", Buffer.from("x"), m))]));
  await all([["visitor", null], ["customer", A.token]].flatMap(([who, tok]) => [
    [`${who} can't list anyone's photo folder`, async () => { const r = await st(tok, "object/list/avatars", "POST", { prefix: "", limit: 100 }); return [r.status >= 400 || (Array.isArray(r.data) && !r.text.includes(B.id)), r.text.slice(0, 100)]; }],
    [`${who} can't list anyone's manuscripts`, async () => { const r = await st(tok, "object/list/manuscripts", "POST", { prefix: B.id, limit: 100 }); return [r.status >= 400 || (Array.isArray(r.data) && r.data.length === 0), r.text.slice(0, 100)]; }],
    [`${who} can't download someone's manuscript`, async () => no(await st(tok, `object/authenticated/manuscripts/${B.id}/max.pdf`, "GET"))],
    [`${who} can't open a manuscript by a public link`, async () => no(await st(tok, `object/public/manuscripts/${B.id}/max.pdf`, "GET"))],
    [`${who} can't make a download link for someone's manuscript`, async () => no(await st(tok, `object/sign/manuscripts/${B.id}/max.pdf`, "POST", { expiresIn: 60 }))],
    [`${who} can't make an upload link into someone's folder`, async () => no(await st(tok, `object/upload/sign/manuscripts/${B.id}/new.pdf`, "POST", {}))],
    [`${who} can't move someone's manuscript`, async () => no(await st(tok, "object/move", "POST", { bucketId: "manuscripts", sourceKey: `${B.id}/max.pdf`, destinationKey: `${A.id}/stolen.pdf` }))],
    [`${who} can't copy someone's manuscript`, async () => no(await st(tok, "object/copy", "POST", { bucketId: "manuscripts", sourceKey: `${B.id}/max.pdf`, destinationKey: `${A.id}/stolen.pdf` }))],
    [`${who} can't replace someone's photo`, async () => no(await st(tok, `object/avatars/${B.id}/max.png`, "PUT", png, "image/png"))],
    [`${who} can't replace someone's manuscript`, async () => no(await st(tok, `object/manuscripts/${B.id}/max.pdf`, "PUT", Buffer.from("x"), "application/pdf"))],
    [`${who} can't delete a storage bucket`, async () => no(await st(tok, "bucket/manuscripts-none", "DELETE"))],
  ]), 4);
  await st(A.token, "object/manuscripts", "DELETE", { prefixes: [`${B.id}/max.pdf`] }); await st(A.token, "object/avatars", "DELETE", { prefixes: [`${B.id}/max.png`] });
  record("someone's manuscript survives a delete attempt", (await st(SERVICE, `object/authenticated/manuscripts/${B.id}/max.pdf`, "GET")).status === 200, "file is gone");
  record("someone's photo survives a delete attempt", (await st(SERVICE, `object/authenticated/avatars/${B.id}/max.png`, "GET")).status === 200, "file is gone");

  // Accounts
  const au = (token, path, method = "GET", body) => fetch(`${SB}/auth/v1/${path}`, { method, headers: H(token), body: body ? JSON.stringify(body) : undefined }).then(async (r) => ({ status: r.status, text: await r.text() }));
  await all([["list all accounts", "admin/users", "GET"], ["open someone's account", `admin/users/${B.id}`, "GET"], ["delete someone's account", `admin/users/${B.id}`, "DELETE"], ["change someone's password", `admin/users/${B.id}`, "PUT", { password: "Hacked12345" }], ["make a sign-in link for someone", "admin/generate_link", "POST", { type: "magiclink", email: B.email }], ["read the sign-in audit log", "admin/audit", "GET"]].map(([n, p, m, b]) => [`a customer can't ${n}`, async () => refused(await au(A.token, p, m, b))]));
  await all([["one letter", "a"], ["five characters", "abc12"], ["seven characters", "abcd123"], ["letters only", "abcdefghij"], ["numbers only", "8264917350"]].map(([n, p]) => [`a weak password is refused: ${n}`, async () => { const r = await au(A.token, "user", "PUT", { password: p }); return [r.status >= 400, `accepted (Supabase → Authentication → password rules)`]; }]), 1);
  await au(A.token, "user", "PUT", { data: { role: "admin", is_admin: true } });
  record("writing 'admin' into account details changes nothing", (await rest(SERVICE, `profiles?id=eq.${A.id}&select=role`)).data?.[0]?.role !== "admin", "became admin");
}

let cleaned = false;
async function cleanup() {
  if (cleaned) return; cleaned = true;
  for (const u of Object.values(users)) {
    for (const t of ["reading_licences", "orders", "quote_requests", "isbn_requests", "submissions"]) await rest(SERVICE, `${t}?created_by_id=eq.${u.id}`, { method: "DELETE" }).catch(() => {});
    for (const b of ["avatars", "manuscripts"]) {
      const list = await fetch(`${SB}/storage/v1/object/list/${b}`, { method: "POST", headers: H(SERVICE), body: JSON.stringify({ prefix: `${u.id}/`, limit: 100 }) }).then((r) => r.json()).catch(() => []);
      if (Array.isArray(list) && list.length) await fetch(`${SB}/storage/v1/object/${b}`, { method: "DELETE", headers: H(SERVICE), body: JSON.stringify({ prefixes: list.map((f) => `${u.id}/${f.name}`) }) }).catch(() => {});
    }
    await fetch(`${SB}/auth/v1/admin/users/${u.id}`, { method: "DELETE", headers: H(SERVICE) }).catch(() => {});
  }
  await rest(SERVICE, `subscribers?email=like.max-*${stamp}@berille-test.dev`, { method: "DELETE" }).catch(() => {});
  await rest(SERVICE, `books?slug=eq.max-${stamp}`, { method: "DELETE" }).catch(() => {});
  await rest(SERVICE, `merch_products?id=eq.max-${stamp}`, { method: "DELETE" }).catch(() => {});
}
process.on("SIGINT", async () => { console.log("\nStopping and cleaning up…"); await cleanup(); process.exit(1); });

let early = "";
try { await main(); } catch (e) { early = e.message; console.error(`\n❌ The test stopped early: ${early}`); }
await cleanup();
const passed = results.filter((r) => r.pass).length, failed = results.filter((r) => !r.pass);
fs.writeFileSync(new URL(`../security-results-max${LIVE ? "-live" : ""}.json`, import.meta.url), JSON.stringify({ target: LIVE ? "live" : "practice", ran_at: new Date().toISOString(), site: SITE, stopped_early: early || null, passed, total: results.length, results }, null, 2));
if (failed.length) { console.log("\nTo look at:"); for (const f of failed) console.log(`❌ ${f.area} · ${f.test}  →  ${f.detail}`); }
console.log(`\n${!early && !failed.length && results.length ? "🛡️" : "⚠️"}  ${passed} of ${results.length} passed${early ? " (stopped early, not a full run)" : ""} · test accounts removed · saved to security-results-max${LIVE ? "-live" : ""}.json\n`);
