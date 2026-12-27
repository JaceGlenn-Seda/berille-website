import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Link } from "react-router-dom";
import { Users, ShoppingBag, Wallet, PenLine, Printer, Mail, BookOpen, Shirt, ArrowRight } from "lucide-react";
import { useTable, lastMonths, monthKey, thisMonth, countBy } from "./adminData";
import { kes } from "@/lib/brand";

const NAVY = "#003366", GOLD = "#C5A059", TEAL = "#5B8DB8";

// Each number opens the section behind it. "View details" shows on hover (always on phones).
function Kpi({ icon: I, label, value, sub, to }) {
  return (
    <Link to={`/admin?tab=${to}`} className="group relative flex flex-col bg-white border border-[#ece6da] p-5 transition-all hover:border-[#C5A059] hover:shadow-[0_10px_30px_-12px_rgba(0,51,102,0.25)] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C5A059]">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-foreground/55"><I className="w-4 h-4 text-[#A8833E]" />{label}</div>
      <div className="mt-3 font-heading text-4xl text-primary leading-none">{value}</div>
      {sub && <div className="mt-2 text-xs text-foreground/55">{sub}</div>}
      <div className="mt-4 pt-3 border-t border-[#f1ece2] text-xs font-medium text-primary inline-flex items-center gap-1.5 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100 transition-opacity">
        View details <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
function Card({ title, children, note }) {
  return (
    <div className="bg-white border border-[#ece6da] p-6">
      <div className="flex items-baseline justify-between gap-3"><h3 className="text-lg font-medium text-primary">{title}</h3>{note && <span className="text-xs text-foreground/50">{note}</span>}</div>
      <div className="mt-4">{children}</div>
    </div>
  );
}
function Ranked({ rows, empty = "No data yet" }) {
  if (!rows.length) return <p className="text-sm text-foreground/50">{empty}</p>;
  const max = rows[0][1];
  return (
    <ul className="space-y-2.5">
      {rows.slice(0, 8).map(([k, v]) => (
        <li key={k} className="text-sm">
          <div className="flex justify-between"><span>{k}</span><span className="text-foreground/60">{v}</span></div>
          <div className="mt-1 h-1.5 bg-[#EEF2F8]"><div className="h-full bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default function Overview() {
  const { data: people = [] } = useTable("profiles");
  const { data: orders = [] } = useTable("orders");
  const { data: subs = [] } = useTable("submissions", { select: "id,status,created_date" });
  const { data: quotes = [] } = useTable("quote_requests", { select: "id,status,created_date,total_kes" });
  const { data: subscribers = [] } = useTable("subscribers");

  const paid = orders.filter((o) => o.status === "paid");
  const lines = paid.flatMap((o) => (o.items || []).map((i) => ({ ...i, paid_at: o.paid_at || o.created_date })));
  const sum = (arr) => arr.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
  const revenue = paid.reduce((s, o) => s + Number(o.amount), 0);
  const revenueMonth = paid.filter((o) => thisMonth(o.paid_at || o.created_date)).reduce((s, o) => s + Number(o.amount), 0);
  const type = (t) => people.filter((p) => p.account_type === t).length;
  const months = lastMonths(12);

  const signups = months.map((m) => {
    const inMonth = people.filter((p) => monthKey(p.created_date) === m.key);
    return { month: m.label, Readers: inMonth.filter((p) => p.account_type === "reader").length, Authors: inMonth.filter((p) => p.account_type === "author").length, Print: inMonth.filter((p) => p.account_type === "print").length, Unset: inMonth.filter((p) => !p.account_type).length };
  });
  const sales = months.map((m) => {
    const inMonth = lines.filter((l) => monthKey(l.paid_at) === m.key);
    return { month: m.label, Books: sum(inMonth.filter((l) => l.kind === "print")), "Reading passes": sum(inMonth.filter((l) => l.kind === "online")), Merch: sum(inMonth.filter((l) => l.kind === "merch")) };
  });
  const topItems = countBy(lines, (l) => Array(Number(l.qty)).fill(l.title)).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Users} to="customers" label="Accounts" value={people.length} sub={`${people.filter((p) => thisMonth(p.created_date)).length} new this month`} />
        <Kpi icon={Wallet} to="orders" label="Revenue this month" value={kes(revenueMonth)} sub={`${kes(revenue)} all time`} />
        <Kpi icon={ShoppingBag} to="orders" label="Paid orders" value={paid.length} sub={`${paid.filter((o) => ["pending", "processing"].includes(o.fulfilment_status)).length} to prepare · ${paid.filter((o) => o.fulfilment_status === "ready").length} ready`} />
        <Kpi icon={PenLine} to="submissions" label="Manuscripts" value={subs.length} sub={`${subs.filter((s) => s.status === "submitted").length} waiting for review`} />
        <Kpi icon={BookOpen} to="customers" label="Readers · Authors · Print" value={`${type("reader")} · ${type("author")} · ${type("print")}`} sub="by profile chosen at sign-up" />
        <Kpi icon={Shirt} to="orders" label="Merch sales" value={kes(sum(lines.filter((l) => l.kind === "merch")))} sub={`${lines.filter((l) => l.kind === "merch").reduce((s, l) => s + Number(l.qty), 0)} items sold`} />
        <Kpi icon={Printer} to="print" label="Print quotes" value={quotes.length} sub={`${quotes.filter((q) => thisMonth(q.created_date)).length} this month`} />
        <Kpi icon={Mail} to="customers" label="Newsletter" value={subscribers.length} sub={`${people.filter((p) => p.marketing_ok).length} accounts accept news`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="New accounts per month" note="last 12 months">
          <div className="h-64"><ResponsiveContainer><BarChart data={signups}><CartesianGrid vertical={false} stroke="#eee" /><XAxis dataKey="month" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} width={30} /><Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Readers" stackId="a" fill={NAVY} /><Bar dataKey="Authors" stackId="a" fill={GOLD} /><Bar dataKey="Print" stackId="a" fill={TEAL} /><Bar dataKey="Unset" stackId="a" fill="#cfd6e0" /></BarChart></ResponsiveContainer></div>
        </Card>
        <Card title="Sales per month (KES)" note="paid orders">
          <div className="h-64"><ResponsiveContainer><BarChart data={sales}><CartesianGrid vertical={false} stroke="#eee" /><XAxis dataKey="month" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} width={50} /><Tooltip formatter={(v) => kes(v)} /><Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Books" stackId="a" fill={NAVY} /><Bar dataKey="Reading passes" stackId="a" fill={TEAL} /><Bar dataKey="Merch" stackId="a" fill={GOLD} /></BarChart></ResponsiveContainer></div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Where customers are"><Ranked rows={countBy(people, (p) => p.county)} /></Card>
        <Card title="What they're interested in"><Ranked rows={countBy(people, (p) => p.interests)} /></Card>
        <Card title="How they heard about us"><Ranked rows={countBy(people, (p) => p.heard_from)} /></Card>
        <Card title="Best sellers"><Ranked rows={topItems} empty="No sales yet" /></Card>
      </div>
    </div>
  );
}
