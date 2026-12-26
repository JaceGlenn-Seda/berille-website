// Remembers only that someone has signed in on this device before, so they are offered "Log in" first.
const KEY = "berille_has_account";
export const isReturning = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
export const markReturning = () => { try { localStorage.setItem(KEY, "1"); } catch {} };
