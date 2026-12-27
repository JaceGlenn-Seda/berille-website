import { BookOpen, PenLine, Printer } from "lucide-react";

// The three kinds of Berille customer. One account, one sign-up button: people pick the profile that fits.
export const ACCOUNT_TYPES = [
  { id: "reader", art: "/icons/read.webp", icon: BookOpen, label: "Reader", title: "I want to read", desc: "Buy books, read online and keep your library in one place.",
    perks: ["Your library on any device", "Reading passes and book orders", "New releases you'll love"], image: "/merch/bookmark-2.webp" },
  { id: "author", art: "/icons/write.webp", icon: PenLine, label: "Author", title: "I want to publish", desc: "Submit your manuscript and follow your book from review to print and sales.",
    perks: ["Submit and track manuscripts", "ISBN, printing and the bookstore", "Copies sold and earnings"], image: "/merch/notebook-3.webp" },
  { id: "print", art: "/icons/printer.webp", icon: Printer, label: "Print client", title: "I want to print", desc: "Price print jobs, order merch and get told the moment your order is ready.",
    perks: ["Instant print quotes", "Track print jobs and merch orders", "Collect in Nairobi or delivery"], image: "/merch/giftbag-1.webp" },
];
export const accountType = (id) => ACCOUNT_TYPES.find((t) => t.id === id);

export const COUNTIES = ["Nairobi", "Kiambu", "Machakos", "Kajiado", "Nakuru", "Mombasa", "Kisumu", "Uasin Gishu", "Nyeri", "Murang'a", "Kirinyaga", "Embu", "Meru", "Tharaka-Nithi", "Kitui", "Makueni", "Nyandarua", "Laikipia", "Baringo", "Nandi", "Kericho", "Bomet", "Kakamega", "Vihiga", "Bungoma", "Busia", "Trans Nzoia", "Elgeyo-Marakwet", "West Pokot", "Turkana", "Samburu", "Isiolo", "Marsabit", "Mandera", "Wajir", "Garissa", "Tana River", "Lamu", "Kilifi", "Kwale", "Taita-Taveta", "Siaya", "Homa Bay", "Migori", "Kisii", "Nyamira", "Narok", "Outside Kenya"];

export const INTERESTS = ["Faith & devotional", "Fiction", "Children's books", "Education & revision", "Business", "Poetry", "Memoir", "Publishing my book", "Printing for events", "Church & ministry printing", "Merchandise & gifts"];

export const HEARD_FROM = ["Church or ministry", "Friend or family", "WhatsApp", "Social media", "Google search", "Walked past the shop", "Event", "Other"];
