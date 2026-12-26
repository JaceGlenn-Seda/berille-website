import { useState } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";

const KEY = "berille_contact";
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const field = "w-full h-12 border border-foreground/20 bg-white px-4 text-[15px] outline-none focus:border-primary";
const solid = "h-14 w-full bg-primary text-white text-[12px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-60";

// The call to action while merch has no prices or online payment yet: one tap, two fields,
// and Berille knows who wants what. The visitor's name and email are remembered for the next item.
export default function MerchInterest({ item, qty }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(() => ({ name: "", email: "", phone: "", note: "", ...saved() }));
  const [state, setState] = useState("idle"); // idle | busy | done
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setState("busy");
    try {
      await base44.functions.invoke("merchInterest", { item_id: item.id, quantity: qty, ...f });
      try { localStorage.setItem(KEY, JSON.stringify({ name: f.name, email: f.email, phone: f.phone })); } catch { /* private mode */ }
      setState("done");
    } catch (err) {
      setError(err.message || "That didn't go through. Please try again.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <div role="status" className="mt-6 max-w-md bg-[#f4f2ee] p-6">
        <CheckCircle2 className="w-7 h-7 text-[#1F7A3F]" />
        <div className="mt-3 text-lg font-medium text-foreground">You're on the list</div>
        <p className="mt-1 text-sm text-foreground/70 leading-relaxed">We'll email {f.email} with the price of {qty} × Berille {item.name}, and tell you when online ordering opens.</p>
        <Link to="/merch" className="mt-4 inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.18em] text-primary">Keep browsing <ArrowRight className="w-4 h-4" /></Link>
      </div>
    );
  }

  return (
    <div className="mt-6 max-w-md">
      {!open ? (
        <button onClick={() => setOpen(true)} className={solid}><Mail className="w-4 h-4" /> Email me the price</button>
      ) : (
        <form onSubmit={submit} className="grid gap-3">
          <input className={field} required autoFocus autoComplete="name" placeholder="Your name" aria-label="Your name" value={f.name} onChange={set("name")} />
          <input className={field} required type="email" autoComplete="email" placeholder="Email" aria-label="Email" value={f.email} onChange={set("email")} />
          <div className="grid grid-cols-2 gap-3">
            <input className={field} type="tel" autoComplete="tel" placeholder="Phone (optional)" aria-label="Phone (optional)" value={f.phone} onChange={set("phone")} />
            <input className={field} placeholder={item.kind === "Apparel" ? "Your size" : "Note (optional)"} aria-label={item.kind === "Apparel" ? "Your size" : "Note (optional)"} value={f.note} onChange={set("note")} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button disabled={state === "busy"} className={solid}>{state === "busy" ? "Sending…" : "Send my request"}</button>
        </form>
      )}
      <p className="mt-3 text-[13px] text-foreground/60">We reply by email with the price and availability. No payment now.</p>
    </div>
  );
}
