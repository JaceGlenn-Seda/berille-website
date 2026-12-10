// Berille merchandise. Photos: Berille's own product shoot (public/merch).
// Prices are not set yet: price stays null until Berille confirms them, and the page shows "Ask for price".
const pics = (id, n) => Array.from({ length: n }, (_, i) => `/merch/${id}-${i + 1}.webp`);

export const MERCH = [
  { id: "hoodie", name: "Zip Hoodie", kind: "Apparel", price: null, images: ["/merch/hoodie-2.webp", "/merch/hoodie-1.webp", "/merch/hoodie-3.webp", "/merch/hoodie-4.webp", "/merch/hoodie-5.webp"],
    blurb: "Navy full-zip hoodie with the Berille crest embroidered on the chest. Warm, soft and made for long reading nights." },
  { id: "polo", name: "Polo Shirt", kind: "Apparel", price: null, images: pics("polo", 2),
    blurb: "Classic navy polo with the embroidered Berille mark. Smart enough for church, events and the office." },
  { id: "umbrella", name: "Umbrella", kind: "Accessories", price: null, images: pics("umbrella", 4),
    blurb: "Compact automatic umbrella in Berille navy with a large white crest. Folds small enough for any bag." },
  { id: "backpack", name: "Backpack", kind: "Accessories", price: null, images: pics("backpack", 2),
    blurb: "Black everyday backpack with padded compartments and a woven Berille badge. Room for books and a laptop." },
  { id: "tote", name: "Jute Tote Bag", kind: "Bags", price: null, images: pics("tote", 4),
    blurb: "Natural jute tote with cotton handles and a printed Berille crest. Strong enough for a stack of books." },
  { id: "giftbag", name: "Gift Bags", kind: "Bags", price: null, images: pics("giftbag", 2),
    blurb: "Rope-handled paper gift bags in navy and white, finished with the Berille crest. Perfect for gifting books." },
  { id: "bookmark", name: "Bookmarks", kind: "Reading", price: null, images: pics("bookmark", 3),
    blurb: "Printed Berille bookmarks with illustrated designs. A small companion for every book you read." },
];
