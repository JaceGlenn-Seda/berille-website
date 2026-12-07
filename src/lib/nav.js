import { CATEGORIES } from "@/lib/brand";
import { PRODUCTS } from "@/lib/pricing";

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
        title: "By category",
        items: PRODUCTS.map((p) => ({ label: p.label, to: `/pricing?product=${p.id}` })),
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
          { label: "Contact", to: "/contact" },
          { label: "Author dashboard", to: "/dashboard" },
        ],
      },
    ],
  },
];

export const READ_LINK = { label: "Read Online", to: "/read/salt-and-sunrise" };
