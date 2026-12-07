import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { kes } from "@/lib/brand";

export default function PaymentVeil({ stage, amount, receipt, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-primary text-primary-foreground grid place-items-center px-6 text-center">
      {stage === "waiting" ? (
        <div>
          <div className="relative w-28 h-28 mx-auto">
            <span className="absolute inset-0 rounded-full bg-accent/40 animate-ping" />
            <span className="absolute inset-4 rounded-full bg-accent" />
          </div>
          <h2 className="mt-10 text-4xl lg:text-5xl font-semibold">Waiting for M-Pesa PIN</h2>
          <p className="mt-3 text-white/80">Check your phone to approve {kes(amount)}.</p>
          <p className="mt-8 text-xs font-mono uppercase tracking-widest text-white/50">Demo · simulated payment</p>
        </div>
      ) : (
        <div>
          <CheckCircle2 className="w-20 h-20 mx-auto text-accent" />
          <h2 className="mt-6 text-4xl lg:text-5xl font-semibold">Payment received</h2>
          <p className="mt-3 text-white/80">Receipt <span className="font-mono">{receipt?.code}</span> (demo)</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {receipt?.readSlug && <Link to={`/read/${receipt.readSlug}`} className="px-8 py-3.5 rounded-full bg-accent text-accent-foreground font-medium">Start reading now</Link>}
            <Link to="/bookstore" onClick={onClose} className="px-8 py-3.5 rounded-full border border-white/50">Keep browsing</Link>
          </div>
        </div>
      )}
    </div>
  );
}
