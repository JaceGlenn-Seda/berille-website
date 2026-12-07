import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const field = "w-full h-12 rounded-xl border border-border bg-card px-4 text-sm outline-none focus:border-primary";

export default function IsbnForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", book_title: "", pages: "", description: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await base44.functions.invoke("submitIsbnRequest", { ...f, pages: Number(f.pages) || 0 });
      setSent(true);
    } catch {
      setError("We couldn't send your request. Please try again or email us.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-3xl border border-border bg-card p-10 text-center">
        <CheckCircle2 className="w-12 h-12 mx-auto text-primary" />
        <h3 className="mt-4 font-heading text-3xl text-primary font-semibold">Request received</h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          Thank you, {f.name.split(" ")[0] || "author"}. Our team will contact you about registering an ISBN for <em>{f.book_title}</em>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border bg-card p-6 lg:p-9 space-y-4">
      <h3 className="font-heading text-2xl text-primary font-semibold">Request ISBN help</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <input required placeholder="Your name" value={f.name} onChange={set("name")} className={field} />
        <input required type="email" placeholder="Email" value={f.email} onChange={set("email")} className={field} />
        <input required placeholder="Phone" value={f.phone} onChange={set("phone")} className={field} />
        <input required placeholder="Book title" value={f.book_title} onChange={set("book_title")} className={field} />
        <input type="number" min={1} placeholder="Number of pages" value={f.pages} onChange={set("pages")} className={field} />
      </div>
      <textarea required rows={4} placeholder="Short description of your book" value={f.description} onChange={set("description")} className={`${field} h-auto py-3`} />
      {error && <div className="text-sm text-destructive">{error}</div>}
      <button disabled={busy} className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-medium disabled:opacity-60">
        {busy ? "Sending…" : "Request ISBN help"}
      </button>
      <p className="text-xs text-muted-foreground">We register ISBNs with the national agency on your behalf. Nothing is registered on this website.</p>
    </form>
  );
}
