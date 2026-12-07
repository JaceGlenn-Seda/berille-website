import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CATEGORIES, kes } from "@/lib/brand";
import { DEFAULT_RATES, OPTIONS, PRODUCTS, BINDING_LIMITS, calcCost, authorEarns } from "@/lib/pricing";
import { useRates } from "@/lib/useBooks";
import { useToast } from "@/components/ui/use-toast";

const STEPS = ["Details", "Format", "Upload Files", "Price & Channels", "Review & Submit"];
const inp = "w-full h-12 rounded-xl border border-border bg-card px-4 outline-none focus:border-primary";
const load = () => { try { return JSON.parse(sessionStorage.getItem("berille_spec") || "null"); } catch { return null; } };

function Sel({ label, value, onChange, options }) {
  return (
    <label className="text-sm block">{label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inp} mt-1`}>{options.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
    </label>
  );
}

export default function PublishWizard() {
  const spec = load();
  const { data } = useRates();
  const rates = { ...DEFAULT_RATES, ...(data || {}) };
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [d, setD] = useState({ title: "", subtitle: "", author_name: "", category: "Fiction", description: "", isbn: false });
  const [f, setF] = useState({ product: spec?.product || "print", size: spec?.size || "a5", pages: spec?.pages || 200, ink: spec?.ink || "std_bw", paper: spec?.paper || "cream80", binding: spec?.binding || "paperback", finish: spec?.finish || "matte", qty: spec?.qty || 1 });
  const [files, setFiles] = useState({ manuscript: null, cover: null, coverHelp: false });
  const [p, setP] = useState({ retail: spec?.retail || 1500, bookstore: true, online: true, copies: false });
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState(null);

  const [min, max] = BINDING_LIMITS[f.binding];
  const pages = Math.min(max, Math.max(min, Number(f.pages) || min));
  const c = calcCost(rates, { ...f, pages, qty: 1 });
  const earn = authorEarns(c.single, p.retail);

  const canNext = [d.title && d.author_name, true, files.manuscript && (files.cover || files.coverHelp), p.retail > 0, true][step];

  const submit = async () => {
    if (!(await base44.auth.isAuthenticated())) { base44.auth.redirectToLogin(window.location.href); return; }
    setBusy(true);
    const m = await base44.integrations.Core.UploadPrivateFile({ file: files.manuscript });
    const cv = files.cover ? await base44.integrations.Core.UploadPrivateFile({ file: files.cover }) : null;
    const reference = "BER-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    await base44.entities.Submission.create({
      reference, title: d.title, subtitle: d.subtitle, author_name: d.author_name, category: d.category, description: d.description,
      isbn_requested: d.isbn, product_type: f.product, specs: { ...f, pages }, manuscript_file: m.file_uri, cover_file: cv?.file_uri || "",
      cover_help: files.coverHelp, retail_price: Number(p.retail), channels: ["bookstore", "online", "copies"].filter((k) => p[k]), status: "submitted",
    });
    setBusy(false);
    setRef(reference);
    toast({ title: "Submitted", description: `Reference ${reference}` });
  };

  if (ref) {
    return (
      <div className="text-center py-20">
        <CheckCircle2 className="w-16 h-16 mx-auto text-primary" />
        <h3 className="text-4xl text-primary font-semibold mt-4">Thank you, we have your book.</h3>
        <p className="mt-2 text-muted-foreground">Your reference is <span className="font-mono">{ref}</span>. The Berille team will review it and be in touch.</p>
        <Link to="/dashboard" className="inline-block mt-6 px-8 py-3 rounded-full bg-primary text-primary-foreground">Go to your dashboard</Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[220px_1fr] gap-10">
      <ol className="flex lg:flex-col gap-3 overflow-x-auto">
        {STEPS.map((s, i) => (
          <li key={s} className={`flex items-center gap-3 text-sm whitespace-nowrap ${i === step ? "text-primary font-medium" : "text-muted-foreground"}`}>
            <span className={`w-7 h-7 rounded-full grid place-items-center text-xs border ${i < step ? "bg-primary text-primary-foreground border-primary" : i === step ? "border-primary" : "border-border"}`}>{i < step ? <Check className="w-3 h-3" /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>
      <div className="space-y-5 min-h-[380px]">
        {step === 0 && (<>
          <label className="text-sm block">Book title *<input className={`${inp} mt-1`} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} /></label>
          <label className="text-sm block">Subtitle<input className={`${inp} mt-1`} value={d.subtitle} onChange={(e) => setD({ ...d, subtitle: e.target.value })} /></label>
          <label className="text-sm block">Author name *<input className={`${inp} mt-1`} value={d.author_name} onChange={(e) => setD({ ...d, author_name: e.target.value })} /></label>
          <Sel label="Category" value={d.category} onChange={(v) => setD({ ...d, category: v })} options={CATEGORIES.map((x) => [x, x])} />
          <label className="text-sm block">Description<textarea rows={4} className={`${inp} mt-1 h-auto py-3`} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} /></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={d.isbn} onChange={(e) => setD({ ...d, isbn: e.target.checked })} />Please assign me an ISBN</label>
          <p className="text-xs text-muted-foreground -mt-2">Add-on: we register ISBNs with the national agency. <Link to="/isbn-registration" className="underline text-primary">Request ISBN help</Link></p>
        </>)}
        {step === 1 && (<div className="grid sm:grid-cols-2 gap-4">
          <Sel label="Product" value={f.product} onChange={(v) => setF({ ...f, product: v })} options={PRODUCTS.map((x) => [x.id, x.label])} />
          <Sel label="Size" value={f.size} onChange={(v) => setF({ ...f, size: v })} options={OPTIONS.size.map((x) => [x[0], `${x[1]} (${x[2]})`])} />
          <Sel label="Binding" value={f.binding} onChange={(v) => setF({ ...f, binding: v })} options={OPTIONS.binding} />
          <label className="text-sm block">Pages ({min}–{max})<input type="number" className={`${inp} mt-1`} value={f.pages} onChange={(e) => setF({ ...f, pages: e.target.value })} /></label>
          <Sel label="Interior" value={f.ink} onChange={(v) => setF({ ...f, ink: v })} options={OPTIONS.ink} />
          <Sel label="Paper" value={f.paper} onChange={(v) => setF({ ...f, paper: v })} options={OPTIONS.paper.map((x) => [x[0], x[1]])} />
          <Sel label="Cover finish" value={f.finish} onChange={(v) => setF({ ...f, finish: v })} options={OPTIONS.finish} />
          <div className="rounded-xl bg-secondary p-4 text-sm self-end">Print cost per copy: <b>{kes(c.single)}</b></div>
        </div>)}
        {step === 2 && (<>
          <label className="text-sm block">Manuscript (PDF or Word) *<input type="file" accept=".pdf,.doc,.docx" className={`${inp} mt-1 pt-3`} onChange={(e) => setFiles({ ...files, manuscript: e.target.files[0] })} /></label>
          <label className="text-sm block">Cover file (PDF, JPG or PNG)<input type="file" accept=".pdf,.jpg,.jpeg,.png" className={`${inp} mt-1 pt-3`} onChange={(e) => setFiles({ ...files, cover: e.target.files[0] })} /></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={files.coverHelp} onChange={(e) => setFiles({ ...files, coverHelp: e.target.checked })} />Let Berille design my cover</label>
          <p className="text-xs text-muted-foreground">Files are stored privately and only visible to you and the Berille team.</p>
        </>)}
        {step === 3 && (<>
          <label className="text-sm block">Retail price (KES)<input type="number" className={`${inp} mt-1`} value={p.retail} onChange={(e) => setP({ ...p, retail: Number(e.target.value) })} /></label>
          {[["bookstore", "Berille Bookstore (print)"], ["online", "Read online (reading passes)"], ["copies", "Order author copies"]].map(([k, l]) => <label key={k} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.checked })} />{l}</label>)}
          <div className="rounded-xl bg-primary text-primary-foreground p-5">You earn per print sale: <span className="font-heading text-3xl ml-2">{kes(earn)}</span><div className="text-xs text-white/70 mt-1">(retail − print cost) × 80%</div></div>
        </>)}
        {step === 4 && (
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            {[["Title", d.title], ["Author", d.author_name], ["Category", d.category], ["Format", `${f.product} · ${f.size} · ${f.binding} · ${pages}pp`], ["Manuscript", files.manuscript?.name], ["Cover", files.coverHelp ? "Berille will design" : files.cover?.name], ["Retail price", kes(p.retail)], ["You earn", kes(earn)]].map(([k, v]) => <div key={k} className="border-b border-border pb-2"><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{k}</dt><dd className="mt-1">{v || "—"}</dd></div>)}
          </dl>
        )}
        <div className="flex justify-between pt-4">
          <button disabled={step === 0} onClick={() => setStep(step - 1)} className="px-6 py-3 rounded-full border border-border disabled:opacity-40">Back</button>
          {step < 4 ? <button disabled={!canNext} onClick={() => setStep(step + 1)} className="px-8 py-3 rounded-full bg-primary text-primary-foreground disabled:opacity-40">Continue</button>
            : <button disabled={busy} onClick={submit} className="px-8 py-3 rounded-full bg-accent text-accent-foreground font-medium disabled:opacity-60">{busy ? "Submitting…" : "Submit for review"}</button>}
        </div>
      </div>
    </div>
  );
}