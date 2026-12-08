import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import BookView from "@/components/reader/BookView";
import { TopBar, BottomBar } from "@/components/reader/ReaderControls";
import { SAMPLE_PARAS } from "@/lib/saltSunrise/sample";
import { pageBudget, paginate } from "@/lib/readerPagination";
import { useCart } from "@/lib/cart";
import { READ_PASS } from "@/lib/brand";

const SAMPLE_LIMIT = 20; // paragraphs visible without a reading pass
const FALLBACK_BOOK = { id: "demo", slug: "salt-and-sunrise", title: "Salt & Sunrise", author: "Berille Publishers", cover_colour: "#003366" };
const maskPhone = (p) => (p ? p.replace(/\s/g, "").replace(/^(.{4}).*(.{3})$/, "$1•••••$2") : "");

const dims = () => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 860;
  const availH = Math.max(380, vh - 180);
  const availW = vw - 56;
  let h = Math.min(availH, 820);
  let w = Math.round(h * 0.66);
  if (mobile) {
    w = Math.min(vw - 28, 440);
    h = Math.round(w / 0.66);
    if (h > availH) h = availH;
  } else if (w * 2 + 40 > availW) {
    w = Math.floor((availW - 40) / 2);
    h = Math.round(w / 0.66);
  }
  return { w, h, mobile };
};

const buildSample = (b) => {
  const blurb = (b?.blurb || "").trim();
  const sentences = (blurb.match(/[^.!?]+[.!?]+/g) || [blurb]).map((s) => s.trim()).filter(Boolean);
  const blocks = sentences.map((t, i) => (i === 0 ? { chapter: b?.title, text: t } : { text: t }));
  if (b?.author_bio) blocks.push({ text: `${b.author} — ${b.author_bio}` });
  blocks.push({ text: "These are the opening pages. A full reading pass for this title is being prepared by Berille Publishers." });
  return blocks;
};

export default function Reader() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();
  const flipRef = useRef(null);
  const [book, setBook] = useState(null);
  const [blocks, setBlocks] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [licence, setLicence] = useState(null);
  const [user, setUser] = useState(null);
  const [d, setD] = useState(dims);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(() => {
    const w = dims().w;
    return Math.max(15, Math.min(20, Math.round(w / 27)));
  });
  const [theme, setTheme] = useState("paper");
  const saveKey = `berille_read_${slug}`;
  const start = useMemo(() => Number(localStorage.getItem(saveKey) || 0), [saveKey]);

  useEffect(() => {
    let alive = true;
    const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);

    (async () => {
      const data = await withTimeout(
        (async () => {
          const book = (await base44.entities.Book.filter({ slug }, { limit: 1 })).items[0] || null;
          let lic = null;
          let usr = null;
          try {
            if (await base44.auth.isAuthenticated()) {
              usr = await base44.auth.me();
              const rows = await base44.entities.ReadingLicence.filter({ book_slug: slug }, { limit: 20 });
              lic = rows.items.find((x) => x.pass_type === "lifetime" || (x.expires_at && new Date(x.expires_at) > new Date())) || null;
            }
          } catch (e) {
            // no licence: the free sample still opens
          }
          return { book, lic, usr };
        })().catch(() => null),
        8000
      );
      if (!alive) return;

      const b = data?.book || (slug === "salt-and-sunrise" ? FALLBACK_BOOK : null);
      const lic = data?.lic || null;
      let content = null;

      if (b) {
        if (slug === "salt-and-sunrise") {
          content = SAMPLE_PARAS.slice(0, SAMPLE_LIMIT);
          if (lic) {
            try {
              const { FULL_PARAS } = await import("@/lib/saltSunrise/full");
              content = [...SAMPLE_PARAS, ...FULL_PARAS];
            } catch (e) {
              // keep the sample excerpt
            }
          }
        } else {
          content = buildSample(b);
        }
      }

      if (!alive) return;
      setBook(b);
      setUser(data?.usr || null);
      setLicence(lic);
      setBlocks(content);
      setLoaded(true);
    })();

    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    let t;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => setD(dims()), 200);
    };
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const f = flipRef.current?.pageFlip();
      if (e.key === "ArrowRight") f?.flipNext();
      if (e.key === "ArrowLeft") f?.flipPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pages = useMemo(
    () => (blocks ? paginate(blocks, pageBudget({ w: d.w, h: d.h, size })) : []),
    [blocks, d, size]
  );

  const onFlip = useCallback((e) => {
    setPage(e.data);
    localStorage.setItem(saveKey, e.data);
  }, [saveKey]);

  const onPass = useCallback((type) => {
    add({
      key: `${book.id}:${type}`,
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      author: book.author,
      colour: book.cover_colour,
      format: type === "30_day" ? "Read Online · 30 days" : "Read Online · Lifetime",
      kind: "online",
      passType: type,
      price: type === "30_day" ? READ_PASS.thirty : READ_PASS.lifetime,
      qty: 1,
    });
    nav("/cart");
  }, [add, book, nav]);

  const date = useMemo(() => new Date().toLocaleDateString("en-KE"), []);
  const wm = licence && user
    ? `Licensed to ${user.full_name || user.email} · ${maskPhone(licence.reader_phone)} · ${date} · ${licence.licence_id}`
    : `Sample preview · ${user ? user.full_name || user.email : "Guest"} · ${date}`;

  if (!loaded || (book && !blocks)) {
    return <div className="h-screen grid place-items-center bg-[#E9E3D8] text-[#6E675C] font-heading text-xl">Opening book…</div>;
  }
  if (!book) {
    return (
      <div className="h-screen grid place-items-center bg-[#E9E3D8] text-center px-6">
        <div>
          <h1 className="font-heading text-3xl text-[#003366]">This title isn't ready to read online yet</h1>
          <a href="/bookstore" className="mt-4 inline-block underline text-[#003366]">Back to the bookstore</a>
        </div>
      </div>
    );
  }

  const total = pages.length + 3; // cover + content + end page + back cover
  const chapters = [
    { title: "Cover", page: 0 },
    ...pages.map((p, i) => p.head && { title: p.head, page: i + 1 }).filter(Boolean),
  ];
  const flip = () => flipRef.current?.pageFlip();
  const pct = Math.round((page / Math.max(1, total - 1)) * 100);
  const indicator = d.mobile || page === 0
    ? `Page ${page + 1} of ${total} · ${pct}%`
    : `Pages ${page + 1}–${Math.min(page + 2, total)} of ${total} · ${pct}%`;

  return (
    <div
      className="reader-root h-screen flex flex-col bg-[#E9E3D8] select-none"
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <style>{"@media print{.reader-root{display:none!important}}"}</style>
      <TopBar title={book.title} chapters={chapters} goTo={(n) => flip()?.flip(n)} size={size} setSize={setSize} theme={theme} setTheme={setTheme} />
      <div className="flex-1 grid place-items-center overflow-hidden" style={{ background: "radial-gradient(ellipse at center, #EFE9DD 0%, #E9E3D8 70%)" }}>
        <BookView
          key={`${d.w}x${d.h}-${pages.length}-${size}-${theme}`}
          flipRef={flipRef}
          d={d}
          pages={pages}
          theme={theme}
          size={size}
          wm={wm}
          locked={!licence}
          book={book}
          start={start}
          total={total}
          onFlip={onFlip}
          onPass={onPass}
        />
      </div>
      <BottomBar page={page} total={total} flip={(n) => flip()?.flip(n)} prev={() => flip()?.flipPrev()} next={() => flip()?.flipNext()} indicator={indicator} />
    </div>
  );
}