import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CATEGORIES, kes } from "@/lib/brand";
import { useToast } from "@/components/ui/use-toast";

// Format choices use Berille's own paper and film names (from the shop price sheet). No prices are shown:
// book printing is quoted by the Berille team.
const FORMAT = {
  product: [["book", "Book"], ["childrens", "Children's book"], ["notebook", "Notebook / journal"], ["magazine", "Magazine"], ["other", "Something else"]],
  size: [["a5", "A5"], ["a4", "A4"], ["a6", "A6"], ["other", "Other size (tell us later)"]],
  binding: [["paperback", "Paperback"], ["hardcover", "Hardcover"], ["coil", "Coil bound"], ["saddle", "Saddle stitch"], ["unsure", "Not sure, advise me"]],
  ink: [["bw", "Black & white"], ["colour", "Full colour"], ["mixed", "Mixed"]],
  paper: [["Bond 70gsm", "Bond 70gsm"], ["Bond 80gsm", "Bond 80gsm"], ["Bond 100gsm", "Bond 100gsm"], ["Art Paper 130gsm", "Art Paper 130gsm"], ["Art Paper 150gsm", "Art Paper 150gsm"], ["unsure", "Not sure, advise me"]],
  finish: [["Matte", "Matte"], ["Gloss", "Gloss"], ["Frost", "Frost"], ["Soft touch", "Soft touch"], ["none", "No film"]],
};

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
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [d, setD] = useState({ title: "", subtitle: "", author_name: "", category: "Fiction", description: "", isbn: false });
  const [f, setF] = useState({ product: "book", size: "a5", pages: 200, ink: "bw", paper: "Bond 80gsm", binding: "paperback", finish: "Matte", qty: 1 });
  const [files, setFiles] = useState({ manuscript: null, cover: null, coverHelp: false });
  const [p, setP] = useState({ retail: spec?.retail || 1500, bookstore: true, online: true, copies: false });
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState(null);

  const pages = Math.max(1, Number(f.pages) || 1);

  const canNext = [d.title && d.author_name, true, files.manuscript && (files.cover || files.coverHelp), p.retail > 0, true][step];

  const submit = async () => {
    if (!(await base44.auth.isAuthenticated())) { base44.auth.redirectToLogin(window.location.href); return; }
    setBusy(true);
    try {
    const m = await base44.integrations.Core.UploadPrivateFile({ file: files.manuscript });
    const cv = files.cover ? await base44.integrations.Core.UploadPrivateFile({ file: files.cover }) : null;
    const reference = "BER-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    await base44.entities.Submission.create({
      reference, title: d.title, subtitle: d.subtitle, author_name: d.author_name, category: d.category, description: d.description,
      isbn_requested: d.isbn, product_type: f.product, specs: { ...f, pages }, manuscript_file: m.file_uri, cover_file: cv?.file_uri || "",
      cover_help: files.coverHelp, retail_price: Number(p.retail), channels: ["bookstore", "online", "copies"].filter((k) => p[k]), status: "submitted",
    });
    // Tell the Berille office (with download links) and confirm to the author. Never blocks the submission.
    try {
      const sign = (uri) => base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri }).then((r) => r.signed_url).catch(() => null);
      const [manuscript_url, cover_url] = await Promise.all([sign(m.file_uri), cv ? sign(cv.file_uri) : null]);
      await base44.functions.invoke("notifySubmission", { reference, manuscript_url, cover_url });
    } catch { /* the submission is saved either way */ }
    setBusy(false);
    setRef(reference);
    toast({ title: "Submitted", description: `Reference ${reference}` });
    } catch (e) {
      setBusy(false);
      toast({ title: "We couldn't submit your book", description: e?.message || "Please try again, or WhatsApp us.", variant: "destructive" });
    }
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
          <Sel label="Product" value={f.product} onChange={(v) => setF({ ...f, product: v })} options={FORMAT.product} />
          <Sel label="Size" value={f.size} onChange={(v) => setF({ ...f, size: v })} options={FORMAT.size} />
          <Sel label="Binding" value={f.binding} onChange={(v) => setF({ ...f, binding: v })} options={FORMAT.binding} />
          <label className="text-sm block">Approximate page count<input type="number" className={`${inp} mt-1`} value={f.pages} onChange={(e) => setF({ ...f, pages: e.target.value })} /></label>
          <Sel label="Interior" value={f.ink} onChange={(v) => setF({ ...f, ink: v })} options={FORMAT.ink} />
          <Sel label="Paper" value={f.paper} onChange={(v) => setF({ ...f, paper: v })} options={FORMAT.paper} />
          <Sel label="Cover finish" value={f.finish} onChange={(v) => setF({ ...f, finish: v })} options={FORMAT.finish} />
          <div className="rounded-xl bg-secondary p-4 text-sm self-end sm:col-span-2">Book printing is quoted by our team. After you submit, we'll send you the printing cost for your exact format.</div>
        </div>)}
        {step === 2 && (<>
          <label className="text-sm block">Manuscript (PDF or Word) *<input type="file" accept=".pdf,.doc,.docx" className={`${inp} mt-1 pt-3`} onChange={(e) => setFiles({ ...files, manuscript: e.target.files[0] })} /></label>
          <label className="text-sm block">Cover file (PDF, JPG or PNG)<input type="file" accept=".pdf,.jpg,.jpeg,.png" className={`${inp} mt-1 pt-3`} onChange={(e) => setFiles({ ...files, cover: e.target.files[0] })} /></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={files.coverHelp} onChange={(e) => setFiles({ ...files, coverHelp: e.target.checked })} />Let Berille design my cover</label>
          <p className="text-xs text-muted-foreground">Files are stored privately and only visible to you and the Berille team.</p>
        </>)}
        {step === 3 && (<>
          <label className="text-sm block">Retail price (KES)<input type="number" className={`${inp} mt-1`} value={p.retail} onChange={(e) => setP({ ...p, retail: Number(e.target.value) })} /></label>
          {[["bookstore", "Berille Bookstore (print)"], ["online", "Read online (free sample now, reading passes coming soon)"], ["copies", "Order author copies"]].map(([k, l]) => <label key={k} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.checked })} />{l}</label>)}
          <div className="rounded-xl bg-secondary p-4 text-sm">Your earnings per sale depend on your printing quote. Our team will walk you through them before your book goes on sale.</div>
        </>)}
        {step === 4 && (
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            {[["Title", d.title], ["Author", d.author_name], ["Category", d.category], ["Format", `${f.product} · ${f.size} · ${f.binding} · ${pages}pp`], ["Manuscript", files.manuscript?.name], ["Cover", files.coverHelp ? "Berille will design" : files.cover?.name], ["Retail price", kes(p.retail)], ["Printing", "Quote from our team"]].map(([k, v]) => <div key={k} className="border-b border-border pb-2"><dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{k}</dt><dd className="mt-1">{v || "—"}</dd></div>)}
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