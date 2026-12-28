import { json, clean, readBody, isEmail, settings, adminDb, sendMail } from "./common.js";
import { isbnCustomerEmail, isbnOfficeEmail } from "./emails.js";

export async function onRequestPost({ request, env }) {
  const cfg = settings(env);
  const body = await readBody(request);

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 40);
  const book_title = clean(body.book_title, 200);
  const pages = Math.max(0, Math.min(100000, Number(body.pages) || 0));
  const description = clean(body.description, 2000);

  if (!name || !email || !book_title) return json({ error: "Name, email and book title are required" }, 400);
  if (!isEmail(email)) return json({ error: "A valid email is required" }, 400);

  try {
    await adminDb(cfg, "isbn_requests", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ name, email, phone, book_title, pages, description, status: "new" }),
    });

    const r = { name, email, phone, book_title, pages, description };
    await Promise.all([
      sendMail(cfg, { to: cfg.office, replyTo: email, subject: `New ISBN request: ${book_title}`, html: isbnOfficeEmail(r) }),
      sendMail(cfg, { to: email, subject: "We have your ISBN request · Berille Publishers", html: isbnCustomerEmail(r) }),
    ]);

    return json({ ok: true });
  } catch (e) {
    return json({ error: "Could not save your request. Please try again." }, 500);
  }
}
