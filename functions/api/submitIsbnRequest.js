import { json, esc, clean, isEmail, settings, db, sendMail, signature } from "../../server/common.js";

export async function onRequestPost({ request, env }) {
  const cfg = settings(env);
  const body = await request.json().catch(() => ({}));

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 40);
  const book_title = clean(body.book_title, 200);
  const pages = Math.max(0, Math.min(100000, Number(body.pages) || 0));
  const description = clean(body.description, 2000);

  if (!name || !email || !book_title) return json({ error: "Name, email and book title are required" }, 400);
  if (!isEmail(email)) return json({ error: "A valid email is required" }, 400);

  try {
    await db(cfg, "isbn_requests", {
      method: "POST",
      body: JSON.stringify({ name, email, phone, book_title, pages, description, status: "new" }),
    });

    await Promise.all([
      sendMail(cfg, {
        to: cfg.office,
        replyTo: email,
        subject: `ISBN help request: ${book_title}`,
        html: `<p><strong>${esc(name)}</strong> asked for ISBN registration help.</p><p>Book: ${esc(book_title)}<br/>Pages: ${pages || "not given"}</p><p>${esc(description).replace(/\n/g, "<br/>")}</p><p>Email: ${esc(email)}<br/>Phone: ${esc(phone) || "not given"}</p>`,
      }),
      sendMail(cfg, {
        to: email,
        subject: "We have your ISBN request · Berille Publishers",
        html: `<p>Hello ${esc(name)},</p><p>Thank you for your ISBN request for <em>${esc(book_title)}</em>. A member of our team will contact you with the cost and next steps.</p>${signature}`,
      }),
    ]);

    return json({ ok: true });
  } catch (e) {
    return json({ error: "Could not save your request. Please try again." }, 500);
  }
}
