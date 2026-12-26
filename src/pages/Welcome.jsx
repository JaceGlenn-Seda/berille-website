import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import AuthLayout from "@/components/AuthLayout";
import { safeReturnTo } from "@/lib/authReturnTo";
import { ACCOUNT_TYPES, accountType, COUNTIES, INTERESTS, HEARD_FROM } from "@/lib/profiles";

const field = "w-full h-12 rounded-lg border border-[#e2dccf] bg-white px-4 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";
const label = "block text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60 mb-2";

// After sign-up (email or Google): a short "tell us about you" step, so the team knows who its customers are.
export default function Welcome() {
  const { user, isAuthenticated, isLoadingAuth, checkUserAuth } = useAuth();
  const [f, setF] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || f) return;
    let stored = null; try { stored = localStorage.getItem("berille_signup_type"); } catch {}
    setF({
      account_type: user.account_type || (accountType(stored) ? stored : ""),
      full_name: user.full_name || "", phone: user.phone || "", county: user.county || "", town: user.town || "",
      interests: user.interests || [], heard_from: user.heard_from || "", marketing_ok: user.marketing_ok !== false,
    });
  }, [user, f]);

  if (isLoadingAuth) return null;
  if (!isAuthenticated) return <Navigate to="/register" replace />;
  if (!f) return null;

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (i) => set("interests", f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i]);
  const t = accountType(f.account_type);

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (!f.account_type) return setError("Please choose reader, author or print.");
    if (!/^\+?[0-9 ]{9,16}$/.test(f.phone.trim())) return setError("Please add a phone number, e.g. 0712 345 678.");
    if (!f.county) return setError("Please choose your county.");
    setSaving(true);
    try {
      await base44.auth.updateProfile({ ...f, full_name: f.full_name.trim(), phone: f.phone.trim(), town: f.town.trim(), onboarded_at: new Date().toISOString() });
      try { localStorage.removeItem("berille_signup_type"); } catch {}
      await checkUserAuth();
      const back = safeReturnTo();
      window.location.href = back === "/" ? "/account" : back;
    } catch (err) {
      setError(err.message || "We couldn't save your details");
      setSaving(false);
    }
  };

  return (
    <AuthLayout wide title={`Welcome to Berille${f.full_name ? `, ${f.full_name.split(" ")[0]}` : ""}`} subtitle="A few details so we can serve you well. It takes less than a minute."
      image={t?.image || "/merch/notebook-2.webp"} caption="One account for reading, publishing and printing.">
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <form onSubmit={save} className="space-y-6">
        <div>
          <span className={label}>I'm here to</span>
          <div className="grid grid-cols-3 gap-2">
            {ACCOUNT_TYPES.map((a) => (
              <button type="button" key={a.id} onClick={() => set("account_type", a.id)} aria-pressed={f.account_type === a.id}
                className={`rounded-xl border bg-white p-3 text-left transition ${f.account_type === a.id ? "border-primary ring-2 ring-primary/20" : "border-[#e2dccf]"}`}>
                <a.icon className="w-5 h-5 text-primary" />
                <span className="block mt-2 text-sm font-medium text-primary">{a.title.replace("I want to ", "")}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className={label} htmlFor="w-name">Full name</label><input id="w-name" className={field} value={f.full_name} onChange={(e) => set("full_name", e.target.value)} required /></div>
          <div><label className={label} htmlFor="w-phone">Phone (M-Pesa)</label><input id="w-phone" className={field} inputMode="tel" placeholder="0712 345 678" value={f.phone} onChange={(e) => set("phone", e.target.value)} required /></div>
          <div><label className={label} htmlFor="w-county">County</label>
            <select id="w-county" className={field} value={f.county} onChange={(e) => set("county", e.target.value)} required>
              <option value="">Choose…</option>{COUNTIES.map((c) => <option key={c}>{c}</option>)}
            </select></div>
          <div><label className={label} htmlFor="w-town">Town or area</label><input id="w-town" className={field} placeholder="e.g. Ruiru, Westlands" value={f.town} onChange={(e) => set("town", e.target.value)} /></div>
        </div>
        <div>
          <span className={label}>What interests you? <span className="normal-case tracking-normal text-foreground/45">(pick any)</span></span>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => {
              const on = f.interests.includes(i);
              return <button type="button" key={i} onClick={() => toggle(i)} aria-pressed={on} className={`h-9 px-3.5 rounded-full border text-sm inline-flex items-center gap-1.5 ${on ? "bg-primary border-primary text-white" : "bg-white border-[#e2dccf] text-foreground/75"}`}>{on && <Check className="w-3.5 h-3.5" />}{i}</button>;
            })}
          </div>
        </div>
        <div><label className={label} htmlFor="w-heard">How did you hear about us?</label>
          <select id="w-heard" className={field} value={f.heard_from} onChange={(e) => set("heard_from", e.target.value)}>
            <option value="">Choose…</option>{HEARD_FROM.map((h) => <option key={h}>{h}</option>)}
          </select></div>
        <label className="flex items-start gap-3 text-sm text-foreground/75">
          <input type="checkbox" className="mt-1 w-4 h-4 accent-[#003366]" checked={f.marketing_ok} onChange={(e) => set("marketing_ok", e.target.checked)} />
          Send me new releases, events and offers from Berille.
        </label>
        <button type="submit" disabled={saving} className="w-full h-12 rounded-full bg-primary text-white font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50">
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : "Go to my account"}
        </button>
      </form>
    </AuthLayout>
  );
}
