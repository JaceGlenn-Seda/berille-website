import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, MessageCircle, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCart } from "@/lib/cart";
import { DELIVERY, WHATSAPP, kes } from "@/lib/brand";

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const [delivery, setDelivery] = useState("collect");
  const [name, setName] = useState("");

  const hasPrint = items.some((i) => i.kind === "print");
  const hasOnline = items.some((i) => i.kind === "online");
  const fee = hasPrint ? DELIVERY.find((d) => d.id === delivery).price : 0;
  const total = subtotal + fee;

  // Online checkout (Paystack) arrives in Phase 3. Until then, orders go to the team on WhatsApp,
  // and nothing is recorded as paid on the website.
  const orderOnWhatsApp = () => {
    const lines = items.map((i) => `• ${i.qty} × ${i.title} (${i.format}): ${kes(i.price * i.qty)}`);
    const msg = [
      "Hello Berille, I'd like to order:",
      ...lines,
      `Total: ${kes(total)}`,
      hasPrint ? `Delivery: ${delivery === "deliver" ? "please deliver (confirm the fee)" : "I'll collect at Kirinyaga Rd"}` : null,
      name ? `Name: ${name}` : null,
    ].filter(Boolean).join("\n");
    window.open(`${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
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
              <div className="w-16 h-24 rounded-sm shrink-0" style={{ background: i.colour || "#003366" }} />
              <div className="flex-1">
                <div className="font-heading text-xl text-primary">{i.title}</div>
                <div className="text-sm text-muted-foreground">{i.author} · {i.format}</div>
                {i.kind === "print" ? (
                  <div className="mt-2 flex items-center gap-2">
                    <button aria-label="Decrease" onClick={() => setQty(i.key, i.qty - 1)} className="w-8 h-8 rounded-full border grid place-items-center"><Minus className="w-3 h-3" /></button>
                    <span className="w-6 text-center">{i.qty}</span>
                    <button aria-label="Increase" onClick={() => setQty(i.key, i.qty + 1)} className="w-8 h-8 rounded-full border grid place-items-center"><Plus className="w-3 h-3" /></button>
                  </div>
                ) : <div className="mt-2 text-xs text-muted-foreground">Reading pass · 1 licence</div>}
              </div>
              <div className="text-right"><div className="font-heading text-xl">{kes(i.price * i.qty)}</div><button aria-label="Remove" onClick={() => remove(i.key)} className="mt-2 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button></div>
            </div>
          ))}
          {hasPrint && (
            <div className="p-5 rounded-2xl bg-card border border-border">
              <h3 className="font-heading text-2xl mb-3">Delivery</h3>
              {DELIVERY.map((d) => (
                <label key={d.id} className="flex items-center justify-between py-2 cursor-pointer"><span className="flex items-center gap-3"><input type="radio" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />{d.label}</span><span>{d.quote ? "We'll call you" : d.price ? kes(d.price) : "Free"}</span></label>
              ))}
            </div>
          )}
        </div>
        <aside className="p-6 rounded-2xl bg-card border border-border h-fit space-y-4">
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{kes(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Delivery</span><span>{delivery === "deliver" && hasPrint ? "Confirmed on call" : fee ? kes(fee) : "Free"}</span></div>
          <div className="flex justify-between font-heading text-3xl text-primary border-t pt-4"><span>Total</span><span>{kes(total)}</span></div>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional)" className="w-full h-12 rounded-xl border border-border px-4" />
          <button onClick={orderOnWhatsApp} className="w-full py-3.5 rounded-full bg-accent text-accent-foreground font-medium inline-flex items-center justify-center gap-2"><MessageCircle className="w-4 h-4" />Order on WhatsApp</button>
          <p className="text-xs text-muted-foreground flex gap-2"><Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />Secure online payment by M-Pesa and card is coming soon. For now, send your order to our team on WhatsApp and we'll confirm payment and collection with you.</p>
        </aside>
      </div>
    </div>
  );
}