import { CATEGORIES } from "@/lib/brand";

const catItems = CATEGORIES.map((c) => ({ label: c, to: `/bookstore?cat=${encodeURIComponent(c)}` }));

// A menu entry is either a dropdown (groups) or a plain link (to).
export const NAV = [
  {
    label: "Bookstore",
    wide: true,
    groups: [
      {
        title: "Browse",
        items: [
          { label: "Why read with Berille", to: "/reading" },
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
      { title: "Get published", items: [{ label: "How publishing works", to: "/publishing", desc: "From manuscript to shelf" }, { label: "Start a submission", to: "/publish", desc: "Upload your manuscript" }] },
      { title: "Printing", items: [{ label: "How printing works", to: "/printing" }] },
      { title: "Support", items: [{ label: "ISBN registration", to: "/isbn-registration" }] },
    ],
  },
  { label: "Pricing", to: "/pricing" },
  {
    label: "Company",
    groups: [
      {
        title: "Berille",
        items: [
          { label: "About us", to: "/about" },
          { label: "Services", to: "/services" },
          { label: "FAQ", to: "/faq" },
          { label: "Contact", to: "/contact" },
          { label: "Author dashboard (coming soon)", to: "/account" },
        ],
      },
    ],
  },
  { label: "Merch", to: "/merch" },
];

export const READ_LINK = { label: "Read Online", to: "/read/salt-and-sunrise" };
export const MERCH_LINK = { label: "Merch", to: "/merch" };
