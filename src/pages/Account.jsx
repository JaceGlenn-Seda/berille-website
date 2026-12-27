import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Package, PenLine, Printer, UserRound, LayoutDashboard, LogOut, ArrowRight, Loader2, Check, Camera } from "lucide-react";
import Avatar from "@/components/account/Avatar";
import { supabase } from "@/api/supabaseClient";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { accountType, ACCOUNT_TYPES, COUNTIES } from "@/lib/profiles";
import { kes } from "@/lib/brand";

const TABS = [
  { id: "library", label: "My library", icon: BookOpen },
  { id: "orders", label: "Orders", icon: Package },
  { id: "submissions", label: "My books", icon: PenLine },
  { id: "print", label: "Print quotes", icon: Printer },
  { id: "profile", label: "Profile", icon: UserRound },
];
const FIRST = { reader: "library", author: "submissions", print: "print" };
const date = (d) => (d ? new Date(d).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" }) : "");
const FULFIL = { pending: "Received", processing: "Being prepared", ready: "Ready for collection", collected: "Collected", delivered: "Delivered", cancelled: "Cancelled" };
const SUB = { submitted: "Received", in_review: "In review", approved: "Approved", live: "Live in the bookstore" };

function useMine(key, table, enabled = true) {
  return useQuery({
    queryKey: ["mine", key],
    enabled: enabled && !!supabase,
    queryFn: async () => {
      const { data, error } = await supabase.from(table).select("*").order("created_date", { ascending: false }).limit(100);
      if (error) throw error;
      return data || [];
    },
  });
}

const Empty = ({ text, to, cta }) => (
  <div className="bg-white border border-[#ece6da] p-10 text-center">
    <p className="text-foreground/65">{text}</p>
    {to && <Link to={to} className="mt-5 inline-flex h-11 px-6 rounded-full bg-primary text-white text-sm font-medium items-center gap-2">{cta} <ArrowRight className="w-4 h-4" /></Link>}
  </div>
);
const Pill = ({ children, tone = "navy" }) => {
  const t = { navy: "bg-[#E3E9F2] text-primary", green: "bg-[#DCEBDD] text-[#1F5130]", gold: "bg-[#F6EBD3] text-[#6B4E16]", grey: "bg-[#eeeae2] text-foreground/70" }[tone];
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${t}`}>{children}</span>;
};

function Library() {
  const { data = [], isLoading } = useMine("licences", "reading_licences");
  const active = data.filter((l) => l.pass_type === "lifetime" || new Date(l.expires_at) > new Date());
  if (isLoading) return <p className="text-foreground/60">Loading…</p>;
  if (!active.length) return <Empty text="Books you buy to read online will appear here." to="/bookstore" cta="Find a book" />;
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {active.map((l) => (
        <div key={l.id} className="bg-white border border-[#ece6da] p-6 flex flex-col">
          <BookOpen className="w-6 h-6 text-primary" />
          <div className="mt-4 text-lg font-medium text-primary capitalize">{l.book_slug.replace(/-/g, " ")}</div>
          <div className="mt-1 text-sm text-foreground/60">{l.pass_type === "lifetime" ? "Lifetime pass" : `30-day pass · until ${date(l.expires_at)}`}</div>
          <Link to={`/read/${l.book_slug}`} className="mt-5 self-start h-10 px-5 rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2">Read now <ArrowRight className="w-4 h-4" /></Link>
        </div>
      ))}
    </div>
  );
}

function Orders() {
  const { data = [], isLoading } = useMine("orders", "orders");
  if (isLoading) return <p className="text-foreground/60">Loading…</p>;
  const list = data.filter((o) => o.status === "paid" || o.status === "pending");
  if (!list.length) return <Empty text="You haven't placed an order yet." to="/merch" cta="Browse merch" />;
  return (
    <div className="space-y-3">
      {list.map((o) => (
        <div key={o.id} className="bg-white border border-[#ece6da] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="font-medium text-primary">{o.reference || o.id}</div><div className="text-sm text-foreground/55">{date(o.created_date)} · {kes(o.amount)}</div></div>
            <div className="flex gap-2">
              {o.status === "paid" ? <Pill tone="green">Paid</Pill> : <Pill tone="gold">Awaiting payment</Pill>}
              {o.status === "paid" && <Pill tone={o.fulfilment_status === "ready" ? "gold" : "navy"}>{FULFIL[o.fulfilment_status] || o.fulfilment_status}</Pill>}
            </div>
          </div>
          <ul className="mt-4 text-sm text-foreground/75 space-y-1">
            {(o.items || []).map((i, k) => <li key={k} className="flex justify-between gap-4"><span>{i.qty} × {i.title} <span className="text-foreground/50">· {i.format}</span></span><span>{kes(i.price * i.qty)}</span></li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Submissions() {
  const { data = [], isLoading } = useMine("submissions", "submissions");
  if (isLoading) return <p className="text-foreground/60">Loading…</p>;
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Link to="/publish#wizard" className="h-10 px-5 rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2">New submission <ArrowRight className="w-4 h-4" /></Link></div>
      {!data.length ? <Empty text="Submit your manuscript and follow it here from review to print." /> : data.map((s) => (
        <div key={s.id} className="bg-white border border-[#ece6da] p-6 flex flex-wrap items-center justify-between gap-3">
          <div><div className="font-medium text-primary">{s.title}</div><div className="text-sm text-foreground/55">{s.reference} · sent {date(s.created_date)}</div></div>
          <Pill tone={s.status === "live" ? "green" : "navy"}>{SUB[s.status] || s.status}</Pill>
        </div>
      ))}
    </div>
  );
}

function PrintQuotes() {
  const { data = [], isLoading } = useMine("quotes", "quote_requests");
  if (isLoading) return <p className="text-foreground/60">Loading…</p>;
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Link to="/pricing" className="h-10 px-5 rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2">Price a new job <ArrowRight className="w-4 h-4" /></Link></div>
      {!data.length ? <Empty text="Print quotes you request while signed in will appear here." /> : data.map((q) => (
        <div key={q.id} className="bg-white border border-[#ece6da] p-6 flex flex-wrap items-center justify-between gap-3">
          <div><div className="font-medium text-primary">{q.service} · {q.material}</div><div className="text-sm text-foreground/55">{date(q.created_date)} · {Number(q.quantity).toLocaleString("en-KE")} pcs · {kes(q.total_kes)}</div></div>
          <Pill>{q.status === "new" ? "Received" : q.status}</Pill>
        </div>
      ))}
    </div>
  );
}

// Click the picture to choose a new one. Shared by the banner and the Profile tab.
function PhotoPicker({ user, onSaved, className, children }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pick = async (file) => {
    if (!file) return;
    setBusy(true); setErr("");
    try { await base44.auth.setAvatar(file); onSaved(); } catch (e) { setErr(e.message || "That picture didn't upload. Please try another."); }
    setBusy(false);
  };
  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      {children({ open: () => input.current?.click(), busy })}
      {err && <p role="alert" className={className}>{err}</p>}
    </>
  );
}

function Profile({ user, onSaved }) {
  const [f, setF] = useState({ full_name: user.full_name || "", phone: user.phone || "", county: user.county || "", town: user.town || "", account_type: user.account_type || "reader", marketing_ok: user.marketing_ok !== false });
  const [state, setState] = useState("");
  const field = "w-full h-12 rounded-lg border border-[#e2dccf] bg-white px-4 text-[15px] outline-none focus:border-primary";
  const save = async (e) => {
    e.preventDefault(); setState("saving");
    try { await base44.auth.updateProfile(f); setState("saved"); onSaved(); } catch (err) { setState(err.message || "error"); }
  };
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setState(""); };
  return (
    <form onSubmit={save} className="bg-white border border-[#ece6da] p-6 lg:p-8 grid sm:grid-cols-2 gap-4 max-w-3xl">
      <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pb-5 mb-1 border-b border-[#efe9dc]">
        <Avatar user={user} className="w-20 h-20 text-4xl" />
        <div>
          <div className="text-sm font-medium">Profile picture</div>
          <PhotoPicker user={user} onSaved={onSaved} className="mt-2 text-sm text-destructive">
            {({ open, busy }) => (
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={open} disabled={busy} className="h-10 px-5 rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}{user.avatar_url ? "Change picture" : "Add a picture"}</button>
                {user.avatar_url && <button type="button" disabled={busy} onClick={async () => { await base44.auth.setAvatar(null); onSaved(); }} className="h-10 px-5 rounded-full border border-[#d9d2c3] text-sm font-medium">Remove</button>}
              </div>
            )}
          </PhotoPicker>
          <p className="mt-2 text-xs text-foreground/50">JPG, PNG or WebP. We crop it to a square.</p>
        </div>
      </div>
      <label className="text-sm">Full name<input className={`${field} mt-1`} value={f.full_name} onChange={(e) => set("full_name", e.target.value)} /></label>
      <label className="text-sm">Phone<input className={`${field} mt-1`} value={f.phone} onChange={(e) => set("phone", e.target.value)} /></label>
      <label className="text-sm">County<select className={`${field} mt-1`} value={f.county} onChange={(e) => set("county", e.target.value)}><option value="">Choose…</option>{COUNTIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="text-sm">Town or area<input className={`${field} mt-1`} value={f.town} onChange={(e) => set("town", e.target.value)} /></label>
      <label className="text-sm">Profile<select className={`${field} mt-1`} value={f.account_type} onChange={(e) => set("account_type", e.target.value)}>{ACCOUNT_TYPES.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
      <label className="text-sm flex items-center gap-3 sm:mt-7"><input type="checkbox" className="w-4 h-4 accent-[#003366]" checked={f.marketing_ok} onChange={(e) => set("marketing_ok", e.target.checked)} />Send me news and offers</label>
      <div className="sm:col-span-2 flex items-center gap-4">
        <button className="h-11 px-6 rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2" disabled={state === "saving"}>{state === "saving" && <Loader2 className="w-4 h-4 animate-spin" />}Save changes</button>
        {state === "saved" && <span className="text-sm text-[#1F7A3F] inline-flex items-center gap-1"><Check className="w-4 h-4" /> Saved</span>}
        {state && !["saving", "saved"].includes(state) && <span className="text-sm text-destructive">{state}</span>}
      </div>
      <p className="sm:col-span-2 text-xs text-foreground/50">Signed in as {user.email}</p>
    </form>
  );
}

export default function Account() {
  const { user, isAuthenticated, isLoadingAuth, logout, checkUserAuth } = useAuth();
  const [params, setParams] = useSearchParams();
  const qc = useQueryClient();
  const t = accountType(user?.account_type);
  const tab = TABS.some((x) => x.id === params.get("tab")) ? params.get("tab") : FIRST[user?.account_type] || "library";
  useEffect(() => { if (user) base44.auth.updateProfile({ last_seen_at: new Date().toISOString() }).catch(() => {}); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoadingAuth) return null;
  if (!isAuthenticated) return <Navigate to="/login?returnTo=%2Faccount" replace />;
  const first = (user.full_name || user.email).split(" ")[0];
  const refresh = () => { checkUserAuth(); qc.invalidateQueries(); };

  return (
    <div className="bg-[#FAF7F2] min-h-[70vh]">
      <section className="relative isolate overflow-hidden bg-primary text-white">
        <img src="/photos/scene-publishing.webp" alt="" aria-hidden="true" className="absolute inset-0 -z-10 w-full h-full object-cover object-[85%_40%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#001f3f]/60 lg:bg-[#001f3f]/50" />
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10 pt-14 pb-10 lg:pt-20 lg:pb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            <PhotoPicker user={user} onSaved={refresh} className="absolute mt-28 text-sm text-red-200">
              {({ open, busy }) => (
                <button type="button" onClick={open} aria-label="Change profile picture" className="group relative shrink-0 rounded-full ring-4 ring-white/20">
                  <Avatar user={user} className="w-20 h-20 lg:w-24 lg:h-24 text-4xl" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-white text-primary grid place-items-center shadow-md group-hover:scale-110 transition-transform">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}</span>
                </button>
              )}
            </PhotoPicker>
            <div>
              <div className="text-[11px] uppercase tracking-[0.25em] text-accent">{t ? `${t.label} account` : "Berille account"}</div>
              <h1 className="mt-1 font-heading text-4xl lg:text-5xl font-semibold">Hello, {first}</h1>
              {user.county && <p className="text-white/65 text-sm mt-1">{[user.town, user.county].filter(Boolean).join(", ")}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            {user.role === "admin" && <Link to="/admin" className="h-11 px-5 rounded-full bg-accent text-primary text-sm font-medium inline-flex items-center gap-2"><LayoutDashboard className="w-4 h-4" /> Team dashboard</Link>}
            <button onClick={() => logout(true)} className="h-11 px-5 rounded-full border border-white/40 bg-[#001f3f]/60 text-sm font-medium inline-flex items-center gap-2 hover:bg-[#001f3f]/80"><LogOut className="w-4 h-4" /> Log out</button>
          </div>
        </div>
        <div className="mx-auto max-w-[1200px] px-5 lg:px-10 flex gap-1 overflow-x-auto">
          {TABS.map((x) => (
            <button key={x.id} onClick={() => setParams({ tab: x.id })} className={`shrink-0 h-12 px-4 inline-flex items-center gap-2 text-sm border-b-2 transition ${tab === x.id ? "border-accent text-white" : "border-transparent text-white/75 hover:text-white"}`}><x.icon className="w-4 h-4" />{x.label}</button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[1200px] px-5 lg:px-10 py-10">
        {tab === "library" && <Library />}
        {tab === "orders" && <Orders />}
        {tab === "submissions" && <Submissions />}
        {tab === "print" && <PrintQuotes />}
        {tab === "profile" && <Profile user={user} onSaved={refresh} />}
      </section>
    </div>
  );
}
