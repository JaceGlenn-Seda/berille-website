// Shared helpers for the Cloudflare Pages Functions in /functions/api.
// Settings come from Cloudflare → Pages project → Settings → Variables and secrets.

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: {
    "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin", "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  } });

// Escape anything a visitor typed before it goes into an HTML email.
export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Trim, drop invisible control and text-direction characters (they can crash the database or disguise text), cut to length.
export const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "").trim().slice(0, max);
// The request body as a plain object, whatever was sent (null, a list, text or garbage become {}).
export async function readBody(request) {
  const b = await request.json().catch(() => null);
  return b && typeof b === "object" && !Array.isArray(b) ? b : {};
}
export const isEmail = (v) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v);

export function settings(env) {
  return {
    supabaseUrl: env.SUPABASE_URL || env.VITE_SUPABASE_URL,
    supabaseKey: env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY,
    resendKey: env.RESEND_API_KEY,
    office: env.OFFICE_EMAIL || "berillepublisherslimited@gmail.com",
    from: env.MAIL_FROM || "Berille Publishers <onboarding@resend.dev>",
    serviceKey: env.SUPABASE_SERVICE_ROLE_KEY,
    paystackKey: env.PAYSTACK_SECRET_KEY,
    site: env.SITE_URL || "https://berillepublishers.com",
  };
}

// Talk to the Supabase database with the public key: row-level security decides what is allowed.
export async function db(cfg, path, init = {}) {
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: cfg.supabaseKey,
      Authorization: `Bearer ${cfg.supabaseKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    // Full details go to the server log only; customers see a plain message.
    console.error(`[db] ${res.status} ${path}: ${(await res.text()).slice(0, 500)}`);
    throw new Error("Something went wrong on our side. Please try again in a moment.");
  }
  return res.status === 204 || res.headers.get("content-length") === "0" ? null : res.json().catch(() => null);
}

// Send one email through Resend. Never throws: a failed email must not lose a saved request.
export async function sendMail(cfg, { to, subject, html, replyTo, attachments }) {
  if (!cfg.resendKey) { console.warn(`[email] skipped "${subject}": RESEND_API_KEY not set`); return { skipped: "RESEND_API_KEY not set" }; }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: cfg.from, to: [to], subject, html, reply_to: replyTo || cfg.office, ...(attachments?.length ? { attachments } : {}) }),
    });
    if (res.ok) { console.log(`[email] sent "${subject}" to ${to}`); return { ok: true }; }
    const error = await res.text();
    console.error(`[email] FAILED "${subject}" to ${to}: ${res.status} ${error}`);
    return { error };
  } catch (e) {
    console.error(`[email] FAILED "${subject}" to ${to}: ${e}`);
    return { error: String(e) };
  }
}

export const signature = `<p style="color:#555">Berille Publishers<br/>+254 119 444 111 · berillepublisherslimited@gmail.com<br/>Speed Printers Building, 10 Kirinyaga Road, Nairobi</p>`;

// Bytes → base64 (for email attachments) without Node's Buffer.
export function toBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

// The signed-in user behind a request (from the Supabase token the website sends), or null.
export async function getUser(cfg, request) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token.split(".").length !== 3) return null;
  const res = await fetch(`${cfg.supabaseUrl}/auth/v1/user`, { headers: { apikey: cfg.supabaseKey, Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  const user = await res.json();
  return user?.id ? { ...user, token } : null;
}

// Server-only database access with the service key (bypasses row-level security).
// Used only for writes the public must never make themselves: orders, payments, reading passes.
export async function adminDb(cfg, path, init = {}) {
  if (!cfg.serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    // Full details go to the server log only; customers see a plain message.
    console.error(`[db] ${res.status} ${path}: ${(await res.text()).slice(0, 500)}`);
    throw new Error("Something went wrong on our side. Please try again in a moment.");
  }
  return res.status === 204 ? null : res.json().catch(() => null);
}

export async function isAdmin(cfg, user) {
  if (!user) return false;
  const rows = await adminDb(cfg, `profiles?id=eq.${user.id}&select=role`);
  return rows?.[0]?.role === "admin";
}
