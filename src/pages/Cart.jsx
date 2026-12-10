import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCart } from "@/lib/cart";
import { DELIVERY, kes } from "@/lib/brand";
import PaymentVeil from "@/components/checkout/PaymentVeil";
import { useToast } from "@/components/ui/use-toast";

export default function Cart() {
  const { items, setQty, remove, clear, subtotal } = useCart();
  const { toast } = useToast();
  const [delivery, setDelivery] = useState("collect");
  const [tab, setTab] = useState("mpesa");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [stage, setStage] = useState(null); // null | waiting | done
  const [receipt, setReceipt] = useState(null);

  const hasPrint = items.some((i) => i.kind === "print");
  const hasOnline = items.some((i) => i.kind === "online");
  const fee = hasPrint ? DELIVERY.find((d) => d.id === delivery).price : 0;
  const total = subtotal + fee;

  const pay = async () => {
    if (!/^(\+?254|0)\d{9}$/.test(phone.replace(/\s/g, ""))) return toast({ title: "Enter a valid M-Pesa number", variant: "destructive" });
    let user = null;
    if (hasOnline) {
      if (!(await base44.auth.isAuthenticated())) { base44.auth.redirectToLogin(window.location.href); return; }
      user = await base44.auth.me();
    }
    setStage("waiting");
    await new Promise((r) => setTimeout(r, 3000));
    const code = "DEMO" + Math.random().toString(36).slice(2, 8).toUpperCase();
    await base44.entities.Order.create({
      items: items.map((i) => ({ bookId: i.bookId, title: i.title, format: i.format, price: i.price, qty: i.qty })),
      buyer_name: name || user?.full_name || "Guest", buyer_phone: phone, delivery_method: hasPrint ? delivery : "none",
      delivery_fee: fee, payment_method: "mpesa-simulated", amount: total, status: "paid (demo)", mpesa_receipt: code,
    });
    for (const i of items.filter((x) => x.kind === "online")) {
      await base44.entities.ReadingLicence.create({
        book_id: i.bookId, book_slug: i.slug, pass_type: i.passType,
        expires_at: i.passType === "30_day" ? new Date(Date.now() + 30 * 864e5).toISOString() : "",
        licence_id: "BL-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        reader_name: user.full_name || user.email, reader_phone: phone,
      });
    }
    setReceipt({ code, readSlug: items.find((i) => i.kind === "online")?.slug });
    clear();
    setStage("done");
  };

  if (stage === "done" || (stage === "waiting")) {
    return <PaymentVeil stage={stage} amount={total} receipt={receipt} onClose={() => setStage(null)} />;
  }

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
          <div className="flex rounded-full bg-secondary p-1">
            {[["mpesa", "M-Pesa"], ["card", "Card"]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`flex-1 py-2 rounded-full text-sm ${tab === k ? "bg-primary text-primary-foreground" : ""}`}>{l}</button>)}
          </div>
          {tab === "mpesa" ? (
            <>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full h-12 rounded-xl border border-border px-4" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="M-Pesa number e.g. 0712 345 678" className="w-full h-12 rounded-xl border border-border px-4" />
              <button onClick={pay} className="w-full py-3.5 rounded-full bg-accent text-accent-foreground font-medium">Pay {kes(total)} with M-Pesa</button>
              <p className="text-xs text-muted-foreground">Demo: the M-Pesa prompt is simulated. Real STK push comes in the build phase.{hasOnline && " Reading passes need you to sign in."}</p>
            </>
          ) : <p className="text-sm text-muted-foreground py-4">Card payments are not connected yet. Please use M-Pesa for this prototype.</p>}
        </aside>
      </div>
    </div>
  );
}