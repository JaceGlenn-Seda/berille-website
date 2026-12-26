// Real photographs chosen by Jace Studio for the Berille site. Files live in /public/photos,
// each in two sizes (name.webp up to 2000px, name-800.webp for phones and small slots).
const p = (file, alt, pos = "center") => ({ file, alt, pos });

export const PHOTOS = {
  reader: p("reader", "A young woman reading by candlelight", "50% 30%"),
  author: p("author", "Hands writing in a notebook", "50% 74%"),
  print: p("print", "A large banner coming off a wide-format printer", "50% 45%"),
  join: p("join", "A man reading with a cup of tea in warm morning light", "62% 55%"),
  publish: p("publish", "A writer at a desk full of books and notes", "50% 45%"),
  isbn: p("isbn", "The page edges of hardback books, close up", "50% 40%"),
  about: p("about", "The Nairobi skyline", "50% 55%"),
  aboutRound: p("aboutRound", "A smiling reader holding an open book", "50% 38%"),
  services: p("services", "A printer checking freshly printed sheets", "72% 40%"),
  events: p("events", "Readers gathered in a bookshop for a talk", "50% 40%"),
  faq: p("faq", "A man reading at a table beside a stack of books", "50% 22%"),
};
