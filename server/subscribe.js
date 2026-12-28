import { json, clean, readBody, isEmail, settings, sendMail, adminDb } from "./common.js";
import { subscriberEmail, subscriberOfficeEmail } from "./emails.js";

// Newsletter sign-up from the footer: tells the office and welcomes the subscriber.
export async function onRequestPost({ request, env }) {
  const cfg = settings(env);
  const body = await readBody(request);
  const email = clean(body.email, 160);
  if (!isEmail(email)) return json({ error: "Please enter a valid email" }, 400);
  // Keep a list for the dashboard. A repeat sign-up sends nothing, so nobody's inbox can be flooded with welcomes.
  const added = await adminDb(cfg, "subscribers", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=representation" }, body: JSON.stringify({ email: email.toLowerCase() }) }).catch(() => null);
  if (added && added.length === 0) return json({ ok: true });
  await Promise.all([
    sendMail(cfg, { to: cfg.office, replyTo: email, subject: `New newsletter subscriber: ${email}`, html: subscriberOfficeEmail(email) }),
    sendMail(cfg, { to: email, subject: "Welcome to Berille Publishers", html: subscriberEmail() }),
  ]);
  return json({ ok: true });
}
