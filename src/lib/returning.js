// Remembers that someone has signed in on this device before, and whether they came to read, publish
// or print, so they are offered "Log in" first with the right picture. No personal details are kept.
const KEY = "berille_has_account", TYPE = "berille_last_profile";
export const isReturning = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
export const lastProfile = () => { try { const t = localStorage.getItem(TYPE); return ["reader", "author", "print"].includes(t) ? t : ""; } catch { return ""; } };
export const markReturning = (type) => { try { localStorage.setItem(KEY, "1"); if (type) localStorage.setItem(TYPE, type); } catch {} };
