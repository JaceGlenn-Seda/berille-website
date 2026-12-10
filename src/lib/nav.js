import { CATEGORIES } from "@/lib/brand";

const catItems = CATEGORIES.map((c) => ({ label: c, to: `/bookstore?cat=${encodeURIComponent(c)}` }));

export const NAV = [
  {
    label: "Bookstore",
    wide: true,
    groups: [
      {
        title: "Browse",
        items: [
          { label: "All books", to: "/bookstore" },
          { label: "Featured & best sellers", to: "/bookstore" },
          { label: "Read online", to: "/read/salt-and-sunrise" },
        ],
      },
      { title: "Categories", items: catItems.slice(0, 6) },
      { title: "More categories", items: catItems.slice(6) },
    ],
  },
  {
    label: "Publish",
    groups: [
      {
        title: "Get published",
        items: [
          { label: "Start a submission", to: "/publish", desc: "Upload your manuscript" },
          { label: "How publishing works", to: "/#services" },
          { label: "Print & pricing", to: "/pricing" },
        ],
      },
      {
        title: "Support",
        items: [
          { label: "ISBN registration", to: "/isbn-registration" },
          { label: "Print price list", to: "/print-prices" },
          { label: "Talk to us", to: "/contact" },
        ],
      },
    ],
  },
  {
    label: "Pricing",
    groups: [
      {
        title: "Pricing calculator",
        items: [
          { label: "Paper printing", to: "/pricing?product=paper" },
          { label: "Stickers", to: "/pricing?product=stickers" },
          { label: "Banners", to: "/pricing?product=banners" },
        ],
      },
      {
        title: "Print services",
        items: [{ label: "Print price list", to: "/print-prices" }],
      },
    ],
  },
  {
    label: "Company",
    groups: [
      {
        title: "Berille",
        items: [
          { label: "About us", to: "/#about" },
          { label: "Services", to: "/#services" },
          { label: "Testimonials", to: "/#testimonials" },
          { label: "FAQ", to: "/#faq" },
          { label: "Contact", to: "/contact" },
          { label: "Author dashboard (coming soon)", to: "/account" },
        ],
      },
    ],
  },
  {
    label: "Merch",
    groups: [
      {
        title: "Shop the collection",
        items: [
          { label: "All merch", to: "/merch#shop" },
          { label: "Apparel", to: "/merch?cat=Apparel#shop", desc: "Hoodies and polo shirts" },
          { label: "Bags", to: "/merch?cat=Bags#shop", desc: "Backpacks, totes and gift bags" },
          { label: "Accessories", to: "/merch?cat=Accessories#shop", desc: "Umbrellas and bottles" },
          { label: "Stationery", to: "/merch?cat=Stationery#shop", desc: "Notebooks, pens and bookmarks" },
        ],
      },
    ],
  },
];

export const READ_LINK = { label: "Read Online", to: "/read/salt-and-sunrise" };
export const MERCH_LINK = { label: "Merch", to: "/merch" };
