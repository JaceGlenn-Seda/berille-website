import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const getHashId = (hash) => {
  const rawId = hash.slice(1);

  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
};

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return;

    if (hash) {
      const id = getHashId(hash);
      // The section may not be on screen yet (coming from another page), so retry briefly.
      let tries = 0, timer;
      const go = () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: pathname.startsWith("/merch") ? "auto" : "smooth", block: "start" });
        else if (tries++ < 30) timer = window.setTimeout(go, 100);
      };
      timer = window.setTimeout(go, 50);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  return null;
}
