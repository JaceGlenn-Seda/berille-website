// Real photographs from Unsplash (free licence). Unsplash asks that API photos load from their own
// address and that the photographer is credited, so each one keeps its link and name.
// Every photo here is listed on /photo-credits, which reads from this file.
const U = "https://images.unsplash.com/photo-";
const p = (file, ixid, id, by, user, alt, pos = "center") => ({ src: `${U}${file}?ixid=${ixid}&ixlib=rb-4.1.0`, id, by, user, alt, pos });

export const PHOTOS = {
  homeHero: p("1473492201326-7c01dd2e596b", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8Mnx8YWZyaWNhbiUyMG1hbiUyMHJlYWRpbmclMjBib29rfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA", "T3uKisfmABY", "Tamarcus Brown", "tamarcusbrown", "A man smiling as he reads a book outdoors", "50% 25%"),
  reader: p("1525715843408-5c6ec44503b1", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8MXx8YmxhY2slMjB3b21hbiUyMHJlYWRpbmclMjBib29rfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA", "hPKTYwJ4FUo", "Seven Shooter", "sevenshooterimage", "A woman reading on a sofa in front of full bookshelves", "50% 60%"),
  author: p("1661860890799-ae6cac7c71b0", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8M3x8YmxhY2slMjB3b21hbiUyMHdyaXRpbmclMjBub3RlYm9va3xlbnwxfDB8fHwxNzk4MzA0MDk2fDA", "ci-VHpgAAdc", "Sincerely Media", "sincerelymedia", "Hands writing in an open book"),
  print: p("1503694978374-8a2fa686963a", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8MXx8cHJpbnRpbmclMjBwcmVzcyUyMHByaW50aW5nfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA", "Tzm3Oyu_6sk", "Bank Phrom", "bank_phrom", "Printed sheets running through a press"),
  bookstore: p("1699544084159-19ab53017724", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8Nnx8Ym9va3N0b3JlJTIwc2hlbHZlc3xlbnwxfDB8fHwxNzk4MzA0MDk3fDA", "rEiVsKrcvVE", "Vlad Patana", "vladpatana", "Shelves filled with books"),
  isbn: p("1730370432060-f49046da66aa", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8OHx8Ym9va2JpbmRpbmclMjBib29rJTIwc3BpbmV8ZW58MXwwfHx8MTc5ODMwNDA5N3ww", "hUCmrZ3IKtE", "Ali Alauda", "ali_alauda", "The bound spine of a book, close up"),
  about: p("1794390884172-0f5b0951af01", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8M3x8bmFpcm9iaSUyMGNpdHklMjBza3lsaW5lfGVufDF8MHx8fDE3OTgzMDQwOTh8MA", "gi7vWlzNGOc", "Jay Omari", "ohmri_111", "The Nairobi skyline"),
  events: p("1715960350190-2ed0a812962d", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8NXx8YWZyaWNhbiUyMGF1ZGllbmNlJTIwc3BlYWtlciUyMGV2ZW50fGVufDF8MHx8fDE3OTgzMDQwOTd8MA", "B2wJ5pYxZJw", "Jametlene Reskp", "reskp", "A woman speaking on stage to a full audience", "50% 8%"),
  faq: p("1533029764620-40021530b1aa", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8M3x8YmxhY2slMjB3b21hbiUyMHJlYWRpbmclMjBib29rfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA", "8PyNdtGL4Bg", "Suad Kamardeen", "suadkamardeen", "A woman choosing a book from a shelf", "50% 35%"),
  join: p("1612477954469-c6a60de89802", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8Mnx8YmxhY2slMjB3b21hbiUyMHJlYWRpbmclMjBib29rfGVufDF8MHx8fDE3OTgzMDQwOTZ8MA", "wkgv7I2VTzM", "Alexandra Fuller", "alexandrajf", "A woman reading at a small table", "62% 60%"),
  publish: p("1582137490248-c53207ec5602", "M3wxMTc2MTYzfDB8MXxzZWFyY2h8Mnx8YmxhY2slMjB3b21hbiUyMHdyaXRpbmclMjBub3RlYm9va3xlbnwxfDB8fHwxNzk4MzA0MDk2fDA", "xcvXS6wDCAY", "Kelly Sikkema", "kellysikkema", "A writer starting a blank page"),
};
const REF = "utm_source=jace_studio&utm_medium=referral";
export const photographerUrl = (x) => `https://unsplash.com/@${x.user}?${REF}`;
export const photoUrl = (x) => `https://unsplash.com/photos/${x.id}?${REF}`;
export const UNSPLASH_URL = `https://unsplash.com/?${REF}`;
