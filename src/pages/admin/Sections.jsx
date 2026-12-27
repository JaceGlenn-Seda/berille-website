import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Search, Loader2, Trash2, Plus, Save, Check } from "lucide-react";
import { supabase } from "@/api/supabaseClient";
import { base44 } from "@/api/base44Client";
import { useTable, date, downloadCsv } from "./adminData";
import { accountType, ACCOUNT_TYPES } from "@/lib/profiles";
import { MERCH } from "@/lib/merch";
import { kes } from "@/lib/brand";

const box = "bg-white border border-[#ece6da]";
const input = "h-10 rounded-lg border border-[#e2dccf] bg-white px-3 text-sm outline-none focus:border-primary";
const btn = "h-10 px-4 rounded-full bg-primary text-white text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50";
const th = "text-left text-[11px] uppercase tracking-[0.14em] text-foreground/55 font-medium px-4 py-3 bg-[#FAF7F2] whitespace-nowrap";
const td = "px-4 py-3 align-top border-t border-[#f0ebe1] text-sm";

function Table({ head, children, empty }) {
  return (
    <div className={`${box} overflow-x-auto`}>
      <table className="w-full min-w-[760px]"><thead><tr>{head.map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table>
      {empty && <p className="p-8 text-center text-sm text-foreground/55">{empty}</p>}
    </div>
  );
}
function useSaver(table) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(null);
  const update = async (id, fields, key = "id") => {
    setBusy(id);
    const { error } = await supabase.from(table).update(fields).eq(key, id);
    setBusy(null);
    if (error) alert(error.message); else qc.invalidateQueries({ queryKey: ["admin", table] });
  };
  return { busy, update, qc };
}

export function Customers() {
  const { data = [], isLoading } = useTable("profiles");
  const [q, setQ] = useState(""), [type, setType] = useState("all");
  const list = useMemo(() => data.filter((p) => (type === "all" || p.account_type === type || (type === "none" && !p.account_type))
    && (!q || [p.full_name, p.email, p.phone, p.county, p.town].join(" ").toLowerCase().includes(q.toLowerCase()))), [data, q, type]);
  const cols = [["Name", "full_name"], ["Email", "email"], ["Phone", "phone"], ["Profile", "account_type"], ["County", "county"], ["Town", "town"], ["Interests", "interests"], ["Heard from", "heard_from"], ["Accepts news", (p) => (p.marketing_ok ? "yes" : "no")], ["Joined", (p) => date(p.created_date)], ["Last seen", (p) => date(p.last_seen_at)]];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" /><input className={`${input} pl-9 w-64`} placeholder="Search name, phone, town…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className={input} value={type} onChange={(e) => setType(e.target.value)}><option value="all">All profiles</option>{ACCOUNT_TYPES.map((a) => <option key={a.id} value={a.id}>{a.label}s</option>)}<option value="none">Not set</option></select>
        <span className="text-sm text-foreground/55">{list.length} people</span>
        <button className={`${btn} ml-auto`} onClick={() => downloadCsv("berille-customers.csv", list, cols)}><Download className="w-4 h-4" /> Export CSV</button>
      </div>
      <Table head={["Name", "Contact", "Profile", "Location", "Interests", "Joined"]} empty={!isLoading && !list.length ? "No customers yet" : null}>
        {list.map((p) => (
          <tr key={p.id}>
            <td className={td}><div className="font-medium text-primary">{p.full_name || "—"}</div>{p.role === "admin" && <span className="text-[10px] uppercase tracking-wider text-[#A8833E]">Team</span>}</td>
            <td className={td}><div>{p.email}</div><div className="text-foreground/55">{p.phone}</div></td>
            <td className={td}>{accountType(p.account_type)?.label || <span className="text-foreground/40">Not set</span>}</td>
            <td className={td}>{[p.town, p.county].filter(Boolean).join(", ")}</td>
            <td className={`${td} max-w-[260px] text-foreground/70`}>{(p.interests || []).join(", ")}</td>
            <td className={`${td} whitespace-nowrap`}>{date(p.created_date)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

const FULFIL = [["pending", "Received"], ["processing", "Being prepared"], ["ready", "Ready for collection"], ["collected", "Collected"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];
export function Orders() {
  const { data = [], isLoading } = useTable("orders");
  const qc = useQueryClient();
  const [show, setShow] = useState("paid"), [busy, setBusy] = useState(null), [notify, setNotify] = useState(true);
  const list = data.filter((o) => show === "all" || (show === "paid" ? o.status === "paid" : o.status !== "paid"));
  const move = async (o, fulfilment_status) => {
    setBusy(o.id);
    try { await base44.functions.invoke("orderStatus", { id: o.id, fulfilment_status, notify }); qc.invalidateQueries({ queryKey: ["admin", "orders"] }); }
    catch (e) { alert(e.message); }
    setBusy(null);
  };
  const cols = [["Reference", "reference"], ["Date", (o) => date(o.created_date)], ["Customer", "buyer_name"], ["Email", "buyer_email"], ["Phone", "buyer_phone"], ["Items", (o) => (o.items || []).map((i) => `${i.qty} x ${i.title} (${i.format})`).join("; ")], ["Amount", "amount"], ["Payment", "status"], ["Channel", "paystack_channel"], ["Fulfilment", "fulfilment_status"], ["Delivery", "delivery_method"], ["Address", "delivery_address"]];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        {[["paid", "Paid"], ["unpaid", "Unpaid / abandoned"], ["all", "All"]].map(([k, l]) => <button key={k} onClick={() => setShow(k)} className={`h-9 px-4 rounded-full text-sm border ${show === k ? "bg-primary text-white border-primary" : "border-[#e2dccf] bg-white"}`}>{l}</button>)}
        <label className="ml-2 text-sm flex items-center gap-2"><input type="checkbox" className="accent-[#003366]" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Email the customer when an order is ready, delivered or cancelled</label>
        <button className={`${btn} ml-auto`} onClick={() => downloadCsv("berille-orders.csv", list, cols)}><Download className="w-4 h-4" /> Export CSV</button>
      </div>
      <Table head={["Order", "Customer", "Items", "Amount", "Status"]} empty={!isLoading && !list.length ? "No orders here yet" : null}>
        {list.map((o) => (
          <tr key={o.id}>
            <td className={td}><div className="font-medium text-primary">{o.reference || o.id}</div><div className="text-foreground/55 whitespace-nowrap">{date(o.created_date)}</div></td>
            <td className={td}><div>{o.buyer_name}</div><div className="text-foreground/55">{o.buyer_phone}</div><div className="text-foreground/55">{o.buyer_email}</div>{o.delivery_method === "deliver" && <div className="mt-1 text-xs text-[#A8833E]">Deliver: {o.delivery_address}</div>}</td>
            <td className={`${td} text-foreground/75`}>{(o.items || []).map((i, k) => <div key={k}>{i.qty} × {i.title} <span className="text-foreground/50">· {i.format}</span></div>)}</td>
            <td className={`${td} whitespace-nowrap`}>{kes(o.amount)}<div className="text-xs text-foreground/50">{o.status === "paid" ? `paid · ${o.paystack_channel || "paystack"}` : o.status}</div></td>
            <td className={td}>
              {o.status === "paid" && (o.items || []).length > 0 && (o.items || []).every((i) => i.kind === "online") ? (
                <span className="text-sm text-foreground/60">Read online<div className="text-xs text-foreground/45">nothing to prepare</div></span>
              ) : o.status === "paid" ? (
                <div className="flex items-center gap-2">
                  <select className={input} value={o.fulfilment_status} disabled={busy === o.id} onChange={(e) => move(o, e.target.value)}>{FULFIL.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                  {busy === o.id && <Loader2 className="w-4 h-4 animate-spin" />}
                </div>
              ) : <span className="text-foreground/50">Not paid</span>}
              {o.customer_notified_at && <div className="mt-1 text-xs text-foreground/50">Emailed {date(o.customer_notified_at)}</div>}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

export function Submissions() {
  const { data = [], isLoading } = useTable("submissions");
  const { busy, update } = useSaver("submissions");
  const open = async (uri) => { const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 600 }); if (signed_url) window.open(signed_url, "_blank", "noopener"); };
  return (
    <Table head={["Book", "Author", "Files", "Sent", "Status"]} empty={!isLoading && !data.length ? "No manuscripts yet" : null}>
      {data.map((s) => (
        <tr key={s.id}>
          <td className={td}><div className="font-medium text-primary">{s.title}</div><div className="text-foreground/55">{s.reference} · {s.category}</div></td>
          <td className={td}><div>{s.author_name}</div><div className="text-foreground/55">{s.created_by}</div></td>
          <td className={td}><div className="flex flex-col gap-1 items-start">{s.manuscript_file && <button onClick={() => open(s.manuscript_file)} className="text-primary underline text-sm">Manuscript</button>}{s.cover_file && <button onClick={() => open(s.cover_file)} className="text-primary underline text-sm">Cover</button>}{s.cover_help && <span className="text-xs text-[#A8833E]">Needs cover design</span>}</div></td>
          <td className={`${td} whitespace-nowrap`}>{date(s.created_date)}</td>
          <td className={td}><select className={input} value={s.status} disabled={busy === s.id} onChange={(e) => update(s.id, { status: e.target.value })}>{[["submitted", "Received"], ["in_review", "In review"], ["approved", "Approved"], ["live", "Live"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></td>
        </tr>
      ))}
    </Table>
  );
}

export function PrintRequests() {
  const { data: quotes = [] } = useTable("quote_requests");
  const { data: isbn = [] } = useTable("isbn_requests");
  const q = useSaver("quote_requests"), i = useSaver("isbn_requests");
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-medium text-primary mb-3">Print quote requests</h3>
        <Table head={["Customer", "Job", "Estimate", "Date", "Status"]} empty={!quotes.length ? "No quote requests yet" : null}>
          {quotes.map((r) => (
            <tr key={r.id}>
              <td className={td}><div className="font-medium">{r.name}</div><div className="text-foreground/55">{r.email} · {r.phone}</div></td>
              <td className={td}>{r.service} · {r.material}<div className="text-foreground/55">{Number(r.quantity).toLocaleString("en-KE")} pcs · {r.sides} {r.lamination && `· ${r.lamination}`} {r.foil && `· ${r.foil}`}</div></td>
              <td className={`${td} whitespace-nowrap`}>{kes(r.total_kes)}</td>
              <td className={`${td} whitespace-nowrap`}>{date(r.created_date)}</td>
              <td className={td}><select className={input} value={r.status} disabled={q.busy === r.id} onChange={(e) => q.update(r.id, { status: e.target.value })}>{["new", "contacted", "quoted", "closed"].map((s) => <option key={s}>{s}</option>)}</select></td>
            </tr>
          ))}
        </Table>
      </div>
      <div>
        <h3 className="text-lg font-medium text-primary mb-3">ISBN requests</h3>
        <Table head={["Author", "Book", "Pages", "Date", "Status"]} empty={!isbn.length ? "No ISBN requests yet" : null}>
          {isbn.map((r) => (
            <tr key={r.id}>
              <td className={td}><div className="font-medium">{r.name}</div><div className="text-foreground/55">{r.email} · {r.phone}</div></td>
              <td className={td}>{r.book_title}<div className="text-foreground/55 max-w-[320px]">{r.description}</div></td>
              <td className={td}>{r.pages}</td>
              <td className={`${td} whitespace-nowrap`}>{date(r.created_date)}</td>
              <td className={td}><select className={input} value={r.status} disabled={i.busy === r.id} onChange={(e) => i.update(r.id, { status: e.target.value })}>{[["new", "New"], ["in_progress", "In progress"], ["done", "Done"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

const blankEvent = { title: "", starts_at: "", venue: "", description: "", link: "", published: true };
const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
export function Events() {
  const { data = [] } = useTable("events", { order: "starts_at" });
  const qc = useQueryClient();
  const [f, setF] = useState(blankEvent), [editing, setEditing] = useState(null), [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const row = { ...f, starts_at: new Date(f.starts_at).toISOString(), link: f.link.trim() || null };
    const { error } = editing ? await supabase.from("events").update(row).eq("id", editing) : await supabase.from("events").insert(row);
    setBusy(false);
    if (error) return alert(error.message);
    setF(blankEvent); setEditing(null); qc.invalidateQueries({ queryKey: ["admin", "events"] }); qc.invalidateQueries({ queryKey: ["events-public"] });
  };
  const del = async (id) => { if (!confirm("Delete this event? This can't be undone.")) return; await supabase.from("events").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["admin", "events"] }); };
  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
      <form onSubmit={save} className={`${box} p-6 space-y-3`}>
        <h3 className="text-lg font-medium text-primary">{editing ? "Edit event" : "Add an event"}</h3>
        <input className={`${input} w-full`} placeholder="Title" value={f.title} onChange={(e) => set("title", e.target.value)} required />
        <input className={`${input} w-full`} type="datetime-local" value={f.starts_at} onChange={(e) => set("starts_at", e.target.value)} required />
        <input className={`${input} w-full`} placeholder="Venue" value={f.venue} onChange={(e) => set("venue", e.target.value)} />
        <textarea className={`${input} w-full h-28 py-2`} placeholder="Description" value={f.description} onChange={(e) => set("description", e.target.value)} />
        <input className={`${input} w-full`} placeholder="Link (optional, https://…)" value={f.link} onChange={(e) => set("link", e.target.value)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#003366]" checked={f.published} onChange={(e) => set("published", e.target.checked)} /> Show on the website</label>
        <div className="flex gap-2"><button className={btn} disabled={busy}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}{editing ? "Save event" : "Add event"}</button>{editing && <button type="button" onClick={() => { setEditing(null); setF(blankEvent); }} className="text-sm underline">Cancel</button>}</div>
      </form>
      <Table head={["Event", "When", "Venue", "On site", ""]} empty={!data.length ? "No events yet. Add the first one." : null}>
        {data.map((ev) => (
          <tr key={ev.id}>
            <td className={td}><div className="font-medium text-primary">{ev.title}</div><div className="text-foreground/55 max-w-[320px] line-clamp-2">{ev.description}</div></td>
            <td className={`${td} whitespace-nowrap`}>{new Date(ev.starts_at).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</td>
            <td className={td}>{ev.venue}</td>
            <td className={td}>{ev.published ? "Yes" : "Hidden"}</td>
            <td className={`${td} whitespace-nowrap`}><button className="text-primary underline text-sm mr-3" onClick={() => { setEditing(ev.id); setF({ ...ev, starts_at: toLocal(ev.starts_at), link: ev.link || "", venue: ev.venue || "", description: ev.description || "" }); }}>Edit</button><button aria-label="Delete event" onClick={() => del(ev.id)} className="text-foreground/50 hover:text-destructive"><Trash2 className="w-4 h-4 inline" /></button></td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

export function MerchPrices() {
  const { data = [] } = useTable("merch_products", { order: null });
  const qc = useQueryClient();
  const [edits, setEdits] = useState({}), [saved, setSaved] = useState(null);
  const row = (id) => ({ ...(data.find((r) => r.id === id) || { id, price: null, sizes: [], active: true }), ...(edits[id] || {}) });
  const set = (id, k, v) => setEdits((e) => ({ ...e, [id]: { ...(e[id] || {}), [k]: v } }));
  const save = async (id) => {
    const r = row(id);
    const price = r.price === "" || r.price == null ? null : Number(r.price);
    const sizes = Array.isArray(r.sizes) ? r.sizes : String(r.sizes).split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    const { error } = await supabase.from("merch_products").upsert({ id, price, sizes, active: r.active });
    if (error) return alert(error.message);
    setEdits((e) => { const n = { ...e }; delete n[id]; return n; }); setSaved(id); setTimeout(() => setSaved(null), 2000);
    qc.invalidateQueries({ queryKey: ["admin", "merch_products"] }); qc.invalidateQueries({ queryKey: ["merch_products"] });
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground/65">Set a selling price to make an item buyable on the website. Items without a price show “Price coming soon”.</p>
      <Table head={["Item", "Price (KES)", "Sizes (comma separated)", "On sale", ""]}>
        {MERCH.map((m) => {
          const r = row(m.id);
          return (
            <tr key={m.id}>
              <td className={td}><div className="flex items-center gap-3"><img src={m.images[0]} alt="" className="w-12 h-12 object-cover bg-[#eeece8]" /><div><div className="font-medium text-primary">{m.name}</div><div className="text-foreground/55">{m.kind}</div></div></div></td>
              <td className={td}><input className={`${input} w-32`} inputMode="numeric" placeholder="e.g. 2500" value={r.price ?? ""} onChange={(e) => set(m.id, "price", e.target.value.replace(/[^\d.]/g, ""))} /></td>
              <td className={td}><input className={`${input} w-48`} placeholder="none" value={Array.isArray(r.sizes) ? r.sizes.join(", ") : r.sizes} onChange={(e) => set(m.id, "sizes", e.target.value)} /></td>
              <td className={td}><input type="checkbox" className="w-4 h-4 accent-[#003366]" checked={r.active !== false} onChange={(e) => set(m.id, "active", e.target.checked)} /></td>
              <td className={td}><button className={btn} disabled={!edits[m.id]} onClick={() => save(m.id)}>{saved === m.id ? <><Check className="w-4 h-4" /> Saved</> : "Save"}</button></td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}

export function Team() {
  const { data = [] } = useTable("profiles");
  const qc = useQueryClient();
  const [email, setEmail] = useState(""), [msg, setMsg] = useState("");
  const admins = data.filter((p) => p.role === "admin");
  const setRole = async (p, role) => {
    const { error } = await supabase.rpc("admin_set_role", { target: p.id, new_role: role });
    if (error) return setMsg(error.message);
    setMsg(role === "admin" ? `${p.email} can now open this dashboard.` : `${p.email} no longer has dashboard access.`);
    qc.invalidateQueries({ queryKey: ["admin", "profiles"] });
  };
  const add = (e) => { e.preventDefault(); const p = data.find((x) => x.email?.toLowerCase() === email.trim().toLowerCase()); if (!p) return setMsg("No account with that email yet. Ask them to create a free account first."); setRole(p, "admin"); setEmail(""); };
  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
      <form onSubmit={add} className={`${box} p-6 space-y-3`}>
        <h3 className="text-lg font-medium text-primary">Give a team member access</h3>
        <p className="text-sm text-foreground/65">They need a Berille account first. Enter the email they signed up with.</p>
        <input className={`${input} w-full`} type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button className={btn}>Give dashboard access</button>
        {msg && <p className="text-sm text-foreground/70">{msg}</p>}
      </form>
      <Table head={["Team member", "Email", ""]}>
        {admins.map((p) => <tr key={p.id}><td className={td}>{p.full_name || "—"}</td><td className={td}>{p.email}</td><td className={td}><button onClick={() => setRole(p, "user")} className="text-sm underline text-foreground/60">Remove access</button></td></tr>)}
      </Table>
    </div>
  );
}
