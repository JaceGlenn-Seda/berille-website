import { useEffect, useState, useCallback } from "react";

const KEY = "berille_cart";
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};
const write = (items) => {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("berille-cart"));
};

// item: { key, bookId, title, author, format, price, qty, colour, kind: 'print'|'online', passType }
export function useCart() {
  const [items, setItems] = useState(read);
  useEffect(() => {
    const sync = () => setItems(read());
    window.addEventListener("berille-cart", sync);
    return () => window.removeEventListener("berille-cart", sync);
  }, []);
  const add = useCallback((item) => {
    const cur = read();
    const found = cur.find((i) => i.key === item.key);
    if (found) found.qty += item.qty || 1; else cur.push({ ...item, qty: item.qty || 1 });
    write(cur);
  }, []);
  const setQty = useCallback((key, qty) => {
    write(read().map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i)));
  }, []);
  const remove = useCallback((key) => write(read().filter((i) => i.key !== key)), []);
  const clear = useCallback(() => write([]), []);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  return { items, add, setQty, remove, clear, count, subtotal };
}
