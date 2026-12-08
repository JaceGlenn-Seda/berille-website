// Turns a stream of paragraphs into pages that fit the printed page box,
// balancing page breaks so no page ends with a lonely line.
export function pageBudget({ w, h, size }) {
  const charsPerLine = (w * 0.74) / (size * 0.44);
  const lines = (h * 0.72) / (size * 1.62);
  return Math.max(140, Math.floor(charsPerLine * lines * 0.92));
}

export function paginate(blocks, capacity) {
  const pages = [];
  let cur = { head: null, paras: [], used: 0 };
  const headCost = Math.round(capacity * 0.2);
  const balance = capacity * 0.32;

  const flush = () => {
    if (cur.paras.length || cur.head) pages.push({ head: cur.head, paras: cur.paras });
    cur = { head: null, paras: [], used: 0 };
  };

  for (const b of blocks) {
    const text = (b.text || "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const words = text.split(" ");
    let i = 0;
    let head = b.chapter || null;

    while (i < words.length) {
      if (head) {
        if (cur.paras.length) flush();
        cur.head = head;
        cur.used = headCost;
        head = null;
      }
      let room = capacity - cur.used;
      if (room < capacity * 0.15) {
        flush();
        room = capacity;
      }

      const chunk = [];
      let len = 0;
      while (i < words.length) {
        const wl = words[i].length + 1;
        if (chunk.length && len + wl > room) break;
        chunk.push(words[i]);
        len += wl;
        i += 1;
      }
      if (!chunk.length && i < words.length) {
        chunk.push(words[i]);
        len = words[i].length;
        i += 1;
      }

      // Balance: if this split would leave a thin sliver for the next page,
      // push a few words back so both pages breathe.
      if (i < words.length) {
        const restLen = () => words.slice(i).join(" ").length;
        while (chunk.length > 3 && restLen() < balance) {
          const w = chunk.pop();
          len -= w.length + 1;
          words.splice(i, 0, w);
          i -= 1;
        }
      }

      cur.paras.push(chunk.join(" "));
      cur.used += len;
    }
  }
  flush();
  return pages;
}
