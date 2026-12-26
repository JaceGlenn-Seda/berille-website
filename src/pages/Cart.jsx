import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Lock, Loader2, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/AuthContext";
import { useAccountPrompt } from "@/components/account/AccountPrompt";
import { DELIVERY, kes } from "@/lib/brand";

const field = "w-full h-12 rounded-xl border border-border bg-white px-4 text-[15px] outline-none focus:border-primary";

// Cart and checkout. Browsing and filling the cart is open to everyone; paying needs a free account,
// so Berille knows who bought what. Payment happens on Paystack's secure page (M-Pesa or card).
export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { requireAccount } = useAccountPrompt();
  const [delivery, setDelivery] = useState("collect");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) { setName((n) => n || user.full_name || ""); setPhone((p) => p || user.phone || ""); }
  }, [user]);

  const physical = items.some((i) => i.kind !== "online");

  const pay = async () => {
    setError("");
    if (!requireAccount("checkout", "/cart")) return;
    setPaying(true);
    try {
      const { data } = await base44.functions.invoke("checkoutInit", {
        items: items.map(({ kind, bookId, format, passType, merchId, size, qty, title }) => ({ kind, bookId, format, passType, merchId, size, qty, title })),
        name, phone, delivery: physical ? delivery : "collect", address,
      });
      window.location.href = data.url;
    } catch (e) {
      setError(e.message || "We couldn't start the payment");
      setPaying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 lg:py-24 text-center px-5">
        <img src="/cart-empty.webp" alt="An empty shopping cart" width="280" height="280" className="w-56 lg:w-72 h-auto mx-auto" />
        <h1 className="mt-4 text-5xl lg:text-6xl text-primary font-semibold">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground max-w-md mx-auto">Find your next read in the bookstore, or pick up something from the Berille collection.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/bookstore" className="inline-block px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-medium">Shop Books</Link>
          <Link to="/merch" className="inline-block px-8 py-3.5 rounded-full border border-primary text-primary font-medium">Browse Merch</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-14">
      <h1 className="text-5xl text-primary font-semibold mb-10">Your Cart</h1>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10">
        <div className="space-y-4">
          {items.map((i) => (
            <div key={i.key} className="flex gap-4 p-4 rounded-2xl bg-card border border-border">
              {i.image ? <img src={i.image} alt="" className="w-16 h-20 object-cover rounded-sm shrink-0 bg-secondary" /> : <div className="w-16 h-24 rounded-sm shrink-0" style={{ background: i.colour || "#003366" }} />}
              <div className="flex-1">
                <div className="font-heading text-xl text-primary">{i.title}</div>
                <div className="text-sm text-muted-foreground">{[i.author, i.format].filter(Boolean).join(" · ")}</div>
                {i.kind !== "online" ? (
                  <div className="mt-2 flex items-center gap-2">
                    <button aria-label="Decrease" onClick={() => setQty(i.key, i.qty - 1)} className="w-8 h-8 rounded-full border grid place-items-center"><Minus className="w-3 h-3" /></button>
                    <span className="w-6 text-center">{i.qty}</span>
                    <button aria-label="Increase" onClick={() => setQty(i.key, Math.min(50, i.qty + 1))} className="w-8 h-8 rounded-full border grid place-items-center"><Plus className="w-3 h-3" /></button>
                  </div>
                ) : <div className="mt-2 text-xs text-muted-foreground">Reading pass · opens in your library</div>}
              </div>
              <div className="text-right"><div className="font-heading text-xl">{kes(i.price * i.qty)}</div><button aria-label="Remove" onClick={() => remove(i.key)} className="mt-2 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button></div>
            </div>
          ))}
          {physical && (
            <div className="p-5 rounded-2xl bg-card border border-border">
              <h3 className="font-heading text-2xl mb-3">Collection or delivery</h3>
              {DELIVERY.map((d) => (
                <label key={d.id} className="flex items-center justify-between py-2 cursor-pointer"><span className="flex items-center gap-3"><input type="radio" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />{d.label}</span><span className="text-sm text-muted-foreground">{d.quote ? "We'll call you" : "Free"}</span></label>
              ))}
            </div>
          )}
        </div>
        <aside className="p-6 rounded-2xl bg-card border border-border h-fit space-y-4">
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{kes(subtotal)}</span></div>
          {physical && <div className="flex justify-between text-sm"><span>Delivery</span><span>{delivery === "deliver" ? "Confirmed on call" : "Free"}</span></div>}
          <div className="flex justify-between font-heading text-3xl text-primary border-t pt-4"><span>Total</span><span>{kes(subtotal)}</span></div>
          {isAuthenticated && (
            <div className="space-y-3 pt-1">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" aria-label="Full name" className={field} />
              {physical && <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone, e.g. 0712 345 678" aria-label="Phone" inputMode="tel" className={field} />}
              {physical && delivery === "deliver" && <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Delivery address (area, building, landmark)" aria-label="Delivery address" rows={3} className={`${field} h-auto py-3`} />}
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button onClick={pay} disabled={paying} className="w-full h-14 rounded-full bg-primary text-white font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60">
            {paying ? <><Loader2 className="w-4 h-4 animate-spin" /> Opening secure payment…</> : isAuthenticated ? <><Lock className="w-4 h-4" /> Pay {kes(subtotal)}</> : "Sign in to check out"}
          </button>
          <p className="text-xs text-muted-foreground flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 text-[#1F7A3F]" />Secure payment by M-Pesa or card through Paystack. We email your receipt and tell you when your order is ready.</p>
        </aside>
      </div>
    </div>
  );
}
