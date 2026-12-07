import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { base44 } from "@/api/base44Client";
import { kes } from "@/lib/brand";
import { useToast } from "@/components/ui/use-toast";

const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"].map((m, i) => ({ m, royalties: [4200, 6100, 5300, 8800, 7400, 11200][i] }));
const KPI = [["Copies sold", "312"], ["Royalties earned", kes(36000)], ["Online readers", "148"], ["Ready to withdraw", kes(11200)]];

export default function Dashboard() {
  const { toast } = useToast();
  const { data: subs = [] } = useQuery({ queryKey: ["subs"], queryFn: async () => (await base44.entities.Submission.list({ sort: "-created_date", limit: 50 })).items });
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: async () => (await base44.entities.Order.list({ sort: "-created_date", limit: 10 })).items });
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div><h1 className="text-5xl text-primary font-semibold">Author Dashboard</h1><p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-2">Sample data — figures and chart are illustrative</p></div>
        <button onClick={() => toast({ title: "Withdrawal requested (demo)", description: "Real M-Pesa payouts arrive in the build phase." })} className="px-7 py-3 rounded-full bg-accent text-accent-foreground font-medium">Withdraw to M-Pesa</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI.map(([k, v]) => <div key={k} className="p-6 rounded-2xl bg-card border border-border"><div className="text-xs text-muted-foreground">{k}</div><div className="font-heading text-4xl text-primary mt-2">{v}</div></div>)}
      </div>
      <div className="mt-8 p-6 rounded-2xl bg-card border border-border">
        <h2 className="text-2xl text-primary font-semibold mb-4">Monthly royalties</h2>
        <div className="h-64"><ResponsiveContainer><BarChart data={MONTHS}><XAxis dataKey="m" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} width={50} /><Tooltip /><Bar dataKey="royalties" fill="#003366" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h2 className="text-2xl text-primary font-semibold mb-4">My books</h2>
          {subs.length === 0 ? <p className="text-sm text-muted-foreground">No submissions yet. <Link to="/publish" className="underline text-primary">Publish your first book</Link>.</p> : subs.map((s) => (
            <div key={s.id} className="flex justify-between py-3 border-b border-border text-sm"><div><div className="font-medium">{s.title}</div><div className="text-xs text-muted-foreground font-mono">{s.reference}</div></div><span className="px-3 py-1 h-fit rounded-full bg-secondary text-xs capitalize">{s.status}</span></div>
          ))}
        </div>
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h2 className="text-2xl text-primary font-semibold mb-4">Recent orders</h2>
          {orders.length === 0 ? <p className="text-sm text-muted-foreground">No orders yet.</p> : orders.map((o) => (
            <div key={o.id} className="flex justify-between py-3 border-b border-border text-sm"><div>{o.items?.map((i) => i.title).join(", ")}<div className="text-xs text-muted-foreground">{o.mpesa_receipt}</div></div><div>{kes(o.amount)}</div></div>
          ))}
        </div>
      </div>
    </div>
  );
}
