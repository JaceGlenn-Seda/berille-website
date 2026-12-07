import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const BERILLE_EMAIL = "berillepublisherslimited@gmail.com";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const book_title = String(body.book_title || "").trim().slice(0, 200);
    const pages = Number(body.pages) || 0;
    const description = String(body.description || "").trim().slice(0, 2000);

    if (!name || !email || !book_title) {
      return Response.json({ error: "Name, email and book title are required" }, { status: 400 });
    }
    if (!email.includes("@")) {
      return Response.json({ error: "A valid email is required" }, { status: 400 });
    }

    const record = await base44.entities.IsbnRequest.create({
      name, email, phone, book_title, pages, description, status: "new",
    });

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: BERILLE_EMAIL,
        subject: `ISBN help request — ${book_title}`,
        body: `<p><strong>${name}</strong> asked for ISBN registration help.</p>
<p>Book: ${book_title}<br/>Pages: ${pages || "not given"}</p>
<p>${description}</p>
<p>Email: ${email}<br/>Phone: ${phone || "not given"}</p>`,
      });
    } catch (e) {
      // The request is saved; a failed notification must not block it.
    }

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: "We have your ISBN request — Berille Publishers",
        body: `<p>Hello ${name},</p>
<p>Thank you for your ISBN request for <em>${book_title}</em>. A member of our team will contact you with the cost and next steps.</p>
<p>Berille Publishers<br/>+254 119 444 111 · berillepublisherslimited@gmail.com</p>`,
      });
    } catch (e) {
      // Customer copy is best effort.
    }

    return Response.json({ ok: true, id: record.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
