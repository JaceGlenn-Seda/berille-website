import { json, clean, settings, sendMail } from "./common.js";
import { submissionOfficeEmail, submissionAuthorEmail } from "./emails.js";

// Called by the publish form right after a submission is saved. The submission is
// re-read from the database *as the signed-in author* (their own token, so row-level
// security applies): the email only ever contains what is really in the database.
export async function onRequestPost({ request, env }) {
  const cfg = settings(env);
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Please sign in" }, 401);
  const body = await request.json().catch(() => ({}));
  const reference = clean(body.reference, 20);
  if (!/^BER-[A-Z0-9]{4,12}$/.test(reference)) return json({ error: "Bad reference" }, 400);

  const headers = { apikey: cfg.supabaseKey, Authorization: `Bearer ${token}` };
  const userRes = await fetch(`${cfg.supabaseUrl}/auth/v1/user`, { headers });
  if (!userRes.ok) return json({ error: "Please sign in" }, 401);
  const user = await userRes.json();

  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/submissions?reference=eq.${reference}&select=*&limit=1`, { headers });
  const [s] = res.ok ? await res.json() : [];
  if (!s) return json({ error: "Submission not found" }, 404);

  // Only accept download links that point at this project's private manuscripts bucket.
  const okLink = (u) => typeof u === "string" && u.startsWith(`${cfg.supabaseUrl}/storage/v1/object/sign/manuscripts/`) ? u : null;
  const links = { manuscript: okLink(body.manuscript_url), cover: okLink(body.cover_url) };
  const sub = { ...s, email: user.email };

  await Promise.all([
    sendMail(cfg, { to: cfg.office, replyTo: user.email, subject: `New manuscript: ${s.title} (${s.reference})`, html: submissionOfficeEmail(sub, links) }),
    user.email && sendMail(cfg, { to: user.email, subject: `We have your manuscript · ${s.reference}`, html: submissionAuthorEmail(sub) }),
  ]);
  return json({ ok: true });
}
