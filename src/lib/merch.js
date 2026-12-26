// Berille merchandise. Photos: Berille's own product shoot (public/merch).
// Prices, sizes and availability come from the dashboard (see useMerch.js); until a price is set the item shows "Price coming soon".
// "details" only lists what can be seen in the photos.
const p = (id, nums) => nums.map((n) => `/merch/${id}-${n}.webp`);

export const MERCH_CATEGORIES = [
  { kind: "Apparel", desc: "Hoodies and polo shirts", img: "/merch/polo-1.webp" },
  { kind: "Bags", desc: "Backpacks, totes and gift bags", img: "/merch/tote-2.webp" },
  { kind: "Accessories", desc: "Umbrellas and bottles", img: "/merch/bottle-1.webp" },
  { kind: "Stationery", desc: "Notebooks, pens and bookmarks", img: "/merch/notebook-1.webp" },
];

export const MERCH = [
  { id: "hoodie", name: "Zip Hoodie", kind: "Apparel", price: null, sizes: ["S", "M", "L", "XL", "XXL"], images: p("hoodie", [2, 6, 1, 3, 4, 5]),
    blurb: "Navy full-zip hoodie with the Berille crest embroidered on the chest. Warm, soft and made for long reading nights.",
    details: ["Navy, full-length zip with drawstring hood", "Embroidered Berille crest and wordmark", "Choose your size at checkout"] },
  { id: "polo", name: "Polo Shirt", kind: "Apparel", price: null, sizes: ["S", "M", "L", "XL", "XXL"], images: p("polo", [1, 2]),
    blurb: "Classic navy polo with the embroidered Berille mark. Smart enough for church, events and the office.",
    details: ["Navy, collared, three-button placket", "Embroidered Berille crest and wordmark", "Choose your size at checkout"] },
  { id: "backpack", name: "Backpack", kind: "Bags", price: null, images: p("backpack", [5, 6, 4, 3, 1, 2]),
    blurb: "Black everyday backpack with padded compartments and a gold-framed Berille badge. Room for books and a laptop.",
    details: ["Black, multiple zip compartments", "Gold-framed enamel Berille badge", "Padded straps and top carry handle"] },
  { id: "tote", name: "Jute Tote Bag", kind: "Bags", price: null, images: p("tote", [1, 2, 3, 4]),
    blurb: "Natural jute tote with cotton handles and a printed Berille crest. Strong enough for a stack of books.",
    details: ["Natural jute with cotton rope handles", "Printed navy Berille crest", "Great for books, markets and church events"] },
  { id: "giftbag", name: "Gift Bags", kind: "Bags", price: null, images: p("giftbag", [1, 2]),
    blurb: "Rope-handled paper gift bags in navy and white, finished with the Berille crest. Perfect for gifting books.",
    details: ["Navy or white paper bags with rope handles", "Printed Berille crest", "Ideal for book gifts and events"] },
  { id: "umbrella", name: "Umbrella", kind: "Accessories", price: null, images: p("umbrella", [1, 2, 3, 4]),
    blurb: "Compact automatic umbrella in Berille navy with a large white crest. Folds small enough for any bag.",
    details: ["Navy canopy with a large white Berille crest", "Compact, folding design", "Matching navy sleeve"] },
  { id: "bottle", name: "Water Bottle", kind: "Accessories", price: null, images: p("bottle", [1, 2]),
    blurb: "Matte navy bottle with a bamboo lid and base, a carry handle and the Berille crest. Made to come everywhere with you.",
    details: ["Matte navy body with bamboo lid and base", "Blue carry handle on the lid", "Printed Berille crest and wordmark"] },
  { id: "notebook", name: "Notebook", kind: "Stationery", price: null, images: p("notebook", [1, 2, 3]),
    blurb: "Royal blue hardcover notebook with a cork panel engraved with the Berille crest. Lined pages, an elastic band and a ribbon marker.",
    details: ["Royal blue cover with engraved cork panel", "Lined pages, ribbon marker and elastic closure", "Also available with a printed crest cover"] },
  { id: "pen", name: "Pens", kind: "Stationery", price: null, images: p("pen", [1, 2]),
    blurb: "Soft white pens with a brushed metal clip and tip, printed with the Berille crest. A small companion for every notebook.",
    details: ["White body with brushed metal clip and tip", "Printed navy Berille crest and wordmark", "Great for events, gifts and bulk orders"] },
  { id: "bookmark", name: "Bookmarks", kind: "Stationery", price: null, images: p("bookmark", [1, 2, 3]),
    blurb: "Printed Berille bookmarks with illustrated designs. A small companion for every book you read.",
    details: ["Printed card bookmarks", "Illustrated Berille designs", "Perfect to gift with a book"] },
];

export const merchById = (id) => MERCH.find((m) => m.id === id);
