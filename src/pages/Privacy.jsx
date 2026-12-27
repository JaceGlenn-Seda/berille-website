import { Link } from "react-router-dom";
import { EMAIL, ADDRESS, PHONE_PRIMARY_LABEL } from "@/lib/brand";

// Plain-language privacy notice. Draft for Berille to check before it is relied on.
const PARTS = [
  ["What we collect", ["Your name, email address and password when you create an account. Your phone number and town if you choose to add them.", "What you order, the manuscripts and covers you send us, and the print quotes and ISBN requests you make.", "Your email address if you subscribe to Berille updates."]],
  ["Why we collect it", ["To run your account, process your orders, publish and print your work, and tell you when something is ready.", "To send you updates, only if you subscribed. Every update email has a link to stop them."]],
  ["Payments", ["Payments by M-Pesa or card are handled by Paystack. We never see or store your card or M-Pesa PIN. We keep a record of what you paid for."]],
  ["Who else handles your information", ["Supabase stores our accounts, orders and files. Resend sends our emails. Paystack takes payments. Cloudflare runs the website. Each only handles what it needs to do its job.", "We do not sell your information, and we do not share it for advertising."]],
  ["Cookies and storage", ["We keep a small sign-in record in your browser so you stay logged in, and remember what is in your cart. We do not use advertising or tracking cookies."]],
  ["Your rights", ["You can ask to see the information we hold about you, correct it, or have your account and its information deleted. These rights come from the Kenya Data Protection Act, 2019."]],
];

export default function Privacy() {
  return (
    <div className="bg-[#FAF7F2]">
      <section className="mx-auto max-w-3xl px-6 pt-20 pb-28 lg:pt-28">
        <p className="font-heading italic text-2xl text-[#A67C2E]">Privacy notice</p>
        <h1 className="mt-3 font-heading text-5xl lg:text-6xl font-semibold text-primary leading-[1]">How Berille looks after your information</h1>
        <p className="mt-6 text-lg text-foreground/70">Berille Publishers Ltd, {ADDRESS}. This notice explains what we collect when you use berillepublishers.com and what we do with it.</p>
        {PARTS.map(([t, ps]) => (
          <div key={t} className="mt-12">
            <h2 className="font-heading text-3xl font-semibold text-primary">{t}</h2>
            {ps.map((x) => <p key={x} className="mt-4 text-[17px] leading-relaxed text-foreground/80">{x}</p>)}
          </div>
        ))}
        <div className="mt-12">
          <h2 className="font-heading text-3xl font-semibold text-primary">Contact us</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-foreground/80">For any request about your information, email <a href={`mailto:${EMAIL}`} className="text-primary underline underline-offset-4">{EMAIL}</a> or call {PHONE_PRIMARY_LABEL}. You can also <Link to="/contact" className="text-primary underline underline-offset-4">visit our contact page</Link>.</p>
        </div>
      </section>
    </div>
  );
}
