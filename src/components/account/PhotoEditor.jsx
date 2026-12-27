import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { X, Camera, Trash2, RotateCw, ZoomIn, ZoomOut, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Avatar from "@/components/account/Avatar";

const TYPES = /^image\/(jpeg|png|webp)$/;

// Turn the chosen crop (and turn) into a 400px square WebP picture.
async function cropToBlob(src, area, rotation) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const r = (rotation * Math.PI) / 180, sin = Math.abs(Math.sin(r)), cos = Math.abs(Math.cos(r));
  const bw = img.width * cos + img.height * sin, bh = img.width * sin + img.height * cos;
  const big = document.createElement("canvas"); big.width = bw; big.height = bh;
  const g = big.getContext("2d"); g.translate(bw / 2, bh / 2); g.rotate(r); g.drawImage(img, -img.width / 2, -img.height / 2);
  const out = document.createElement("canvas"); out.width = out.height = 400;
  out.getContext("2d").drawImage(big, area.x, area.y, area.width, area.height, 0, 0, 400, 400);
  return new Promise((ok) => out.toBlob(ok, "image/webp", 0.88));
}

// LinkedIn-style profile photo editor: see the photo, change it (drag, zoom, turn), or delete it.
export default function PhotoEditor({ user, open, onClose, onSaved, startWithPicker = false }) {
  const input = useRef(null);
  const [src, setSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState(null);
  const [busy, setBusy] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [err, setErr] = useState("");

  const reset = () => { setSrc(null); setZoom(1); setRotation(0); setCrop({ x: 0, y: 0 }); setConfirmDelete(false); setErr(""); setBusy(""); };
  const close = () => { reset(); onClose(); };
  useEffect(() => { if (open && startWithPicker) input.current?.click(); }, [open, startWithPicker]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const onComplete = useCallback((_, px) => setArea(px), []);

  const choose = (file) => {
    if (!file) return;
    if (!TYPES.test(file.type)) { setErr("Please choose a JPG, PNG or WebP photo."); return; }
    if (file.size > 15 * 1024 * 1024) { setErr("That photo is very large. Please choose one under 15 MB."); return; }
    setErr(""); setConfirmDelete(false);
    const r = new FileReader(); r.onload = () => setSrc(r.result); r.readAsDataURL(file);
  };
  const save = async () => {
    setBusy("save"); setErr("");
    try { await base44.auth.setAvatar(await cropToBlob(src, area, rotation)); onSaved(); close(); }
    catch (e) { setErr(e.message || "That photo didn't save. Please try again."); setBusy(""); }
  };
  const remove = async () => {
    setBusy("delete"); setErr("");
    try { await base44.auth.setAvatar(null); onSaved(); close(); }
    catch (e) { setErr(e.message || "That didn't work. Please try again."); setBusy(""); }
  };

  if (!open) return null;
  const btn = "h-11 px-5 rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50";
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-[#001226]/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-modal="true" aria-label={src ? "Edit photo" : "Profile photo"} className="w-full max-w-[560px] bg-white text-foreground shadow-2xl">
        <div className="flex items-center justify-between px-6 h-16 border-b border-[#eee7d9]">
          <h2 className="font-heading text-2xl font-semibold text-primary">{src ? "Edit photo" : "Profile photo"}</h2>
          <button onClick={close} aria-label="Close" className="w-10 h-10 grid place-items-center rounded-full hover:bg-[#f3efe6]"><X className="w-5 h-5" /></button>
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />

        {src ? (
          <>
            <div className="relative h-[340px] sm:h-[380px] bg-[#0b1520]">
              <Cropper image={src} crop={crop} zoom={zoom} rotation={rotation} aspect={1} cropShape="round" showGrid={false}
                onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onComplete} minZoom={1} maxZoom={4} />
            </div>
            <div className="px-6 pt-5 flex items-center gap-3">
              <ZoomOut className="w-5 h-5 text-foreground/50 shrink-0" />
              <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" className="flex-1 accent-[#003366]" />
              <ZoomIn className="w-5 h-5 text-foreground/50 shrink-0" />
              <button onClick={() => setRotation((r) => (r + 90) % 360)} aria-label="Turn photo" className="ml-2 w-10 h-10 grid place-items-center rounded-full border border-[#d9d2c3] hover:bg-[#f3efe6]"><RotateCw className="w-4 h-4" /></button>
            </div>
            <p className="px-6 mt-2 text-xs text-foreground/55">Drag to move the photo. Use the slider to zoom.</p>
          </>
        ) : (
          <div className="px-6 py-10 grid place-items-center">
            <Avatar user={user} className="w-48 h-48 text-7xl" />
            {!user?.avatar_url && <p className="mt-5 text-sm text-foreground/60 text-center">Add a photo so the Berille team can recognise you.</p>}
          </div>
        )}

        {err && <p role="alert" className="mx-6 mt-4 text-sm text-destructive">{err}</p>}
        {confirmDelete && (
          <div className="mx-6 mt-4 p-4 bg-[#FBF1F0] text-sm">
            <p className="font-medium text-[#8A1F17]">Delete your profile photo?</p>
            <p className="mt-1 text-foreground/70">Your initial will show instead. You can add a new photo any time.</p>
            <div className="mt-3 flex gap-2">
              <button onClick={remove} disabled={!!busy} className={`${btn} h-10 bg-[#B42318] text-white`}>{busy === "delete" && <Loader2 className="w-4 h-4 animate-spin" />}Delete</button>
              <button onClick={() => setConfirmDelete(false)} className={`${btn} h-10 border border-[#d9d2c3]`}>Keep it</button>
            </div>
          </div>
        )}

        <div className="px-6 py-5 mt-4 border-t border-[#eee7d9] flex flex-wrap items-center gap-2">
          {src ? (
            <>
              <button onClick={() => input.current?.click()} className={`${btn} border border-[#d9d2c3]`}><Camera className="w-4 h-4" />Choose another</button>
              <div className="ml-auto flex gap-2">
                <button onClick={() => setSrc(null)} className={`${btn} border border-[#d9d2c3]`}>Cancel</button>
                <button onClick={save} disabled={!!busy || !area} className={`${btn} bg-primary text-white`}>{busy === "save" && <Loader2 className="w-4 h-4 animate-spin" />}Save photo</button>
              </div>
            </>
          ) : (
            <>
              {user?.avatar_url && !confirmDelete && <button onClick={() => setConfirmDelete(true)} className={`${btn} text-[#B42318] hover:bg-[#FBF1F0]`}><Trash2 className="w-4 h-4" />Delete</button>}
              <button onClick={() => input.current?.click()} className={`${btn} ml-auto bg-primary text-white`}><Camera className="w-4 h-4" />{user?.avatar_url ? "Change photo" : "Add a photo"}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
