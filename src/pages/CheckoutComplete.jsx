import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, Loader2, BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCart } from "@/lib/cart";
import { kes } from "@/lib/brand";

// Paystack sends the buyer back here. We ask our server to confirm the payment with Paystack.
export default function CheckoutComplete() {
  const [params] = useSearchParams();
  const reference = params.get("reference") || params.get("trxref") || "";
  const { clear } = useCart();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let tries = 0, stop = false;
    const check = async () => {
      try {
        const { data } = await base44.functions.invoke("checkoutVerify", { reference });
        if (stop) return;
        if (data.status === "paid") { clear(); setState({ order: data }); return; }
        if (tries++ < 5) setTimeout(check, 2500); else setState({ order: data });
      } catch (e) { if (!stop) setState({ error: e.message }); }
    };
    check();
    return () => { stop = true; };
  }, [reference, clear]);

  const o = state.order;
  const paid = o?.status === "paid";
  const hasPass = o?.items?.some((i) => i.kind === "online");
  return (
    <div className="mx-auto max-w-[720px] px-5 py-20 text-center">
      {state.loading ? (
        <><Loader2 className="w-10 h-10 mx-auto animate-spin text-primary" /><h1 className="mt-6 text-4xl text-primary font-semibold">Confirming your payment…</h1></>
      ) : state.error ? (
        <><h1 className="text-4xl text-primary font-semibold">We couldn't find that payment</h1><p className="mt-3 text-muted-foreground">{state.error}</p><Link to="/cart" className="mt-8 inline-block px-8 py-3.5 rounded-full bg-primary text-white font-medium">Back to cart</Link></>
      ) : paid ? (
        <>
          <CheckCircle2 className="w-14 h-14 mx-auto text-[#1F7A3F]" />
          <h1 className="mt-5 text-5xl text-primary font-semibold">Thank you! Payment received.</h1>
          <p className="mt-3 text-muted-foreground">Order <b>{o.reference}</b> · {kes(o.amount)}. A receipt is on its way to your email.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {hasPass && <Link to="/account?tab=library" className="px-8 py-3.5 rounded-full bg-accent text-primary font-medium inline-flex items-center gap-2"><BookOpen className="w-4 h-4" /> Open my library</Link>}
            <Link to="/account?tab=orders" className="px-8 py-3.5 rounded-full bg-primary text-white font-medium">Track my order</Link>
          </div>
        </>
      ) : (
        <>
          <Clock className="w-12 h-12 mx-auto text-accent" />
          <h1 className="mt-5 text-4xl text-primary font-semibold">Payment not confirmed yet</h1>
          <p className="mt-3 text-muted-foreground">If you completed the M-Pesa prompt, it can take a minute. We'll email you as soon as it's confirmed, and the order will show in your account.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/account?tab=orders" className="px-8 py-3.5 rounded-full bg-primary text-white font-medium">My orders</Link>
            <Link to="/cart" className="px-8 py-3.5 rounded-full border border-primary text-primary font-medium">Back to cart</Link>
          </div>
        </>
      )}
    </div>
  );
}
