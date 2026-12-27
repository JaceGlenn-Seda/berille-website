// Words for the three service pages. Used by the pages and by the build, which writes them into
// the HTML so search engines and AI assistants can read each page without running the app.
export const SITE = "https://berillepublishers.com";
const ACCOUNT = ["Do I need an account?", "You can browse the bookstore, merch and prices freely. To pay, submit a manuscript or get a reading pass, create a free Berille account. It keeps your books, orders and submissions in one place."];
const COLLECT = ["Where do I collect, or how is it delivered?", "Collect free at Speed Printers Building, 10 Kirinyaga Road, or choose delivery at checkout and our team will confirm the fee with you. We email you the moment your order is ready."];

export const PILLARS = {
  reading: {
    path: "/reading", name: "Read", scene: "scene-reading", ink: "#22150c",
    seoTitle: "Read Kenyan Books Online and in Print | Berille Publishers",
    seoText: "Buy books in print or read them online with Berille Publishers, Nairobi. Try a free sample, then get a 30-day or lifetime reading pass.",
    title: "Your next book is already open.",
    text: "Hold it in print, or read it in your browser tonight. One free account keeps your whole library together.",
    facts: [["Formats", "Print or online"], ["Try first", "Free online sample"], ["Reading pass", "30 days or lifetime"], ["Collect", "Free in Nairobi CBD"]],
    band: { line: "“He that is down needs fear no fall.”", text: "John Bunyan, The Pilgrim's Progress. On the Berille shelf.", side: "right", ink: "#18171a" },
    stepsTitle: "From the shelf to your library",
    steps: [
      ["Find your book", "Browse by category, search by title or author, and see the pages, size and binding before you choose.", "A book you picked for a reason, with its details in front of you."],
      ["Read a sample first", "Most titles open in your browser. Turn the pages of a free sample on your phone or computer.", "You know you like it before you pay for it."],
      ["Choose print or online", "Order a printed copy to collect or have delivered, or get a reading pass for 30 days or for good.", "The book, in the form that suits how you read."],
      ["Keep your library", "Every book and pass stays in your account, ready on any device you log in from.", "One place for everything you read with Berille."],
    ],
    faq: [
      ["Can I read a book online?", "Yes. Open a free sample in your browser, then get a 30-day or lifetime reading pass for the full book. Pages are watermarked and cannot be downloaded."],
      ACCOUNT, COLLECT,
    ],
    close: "Start your library.",
    more: ["Browse the bookstore", "/bookstore"], member: ["/bookstore", "Go to the bookstore"], join: "?returnTo=%2Fbookstore",
  },
  publishing: {
    path: "/publishing", name: "Publish", scene: "scene-publishing", ink: "#1b120b",
    seoTitle: "Publish Your Book in Kenya | Berille Publishers, Nairobi",
    seoText: "Send your manuscript to Berille Publishers and follow it from review to print. Cover design, ISBN registration, printing and book sales in Nairobi.",
    title: "You wrote it. Let's put it on a shelf.",
    text: "Editing, cover design, ISBN, print and sales, handled by one team in Nairobi. You follow every step from your account.",
    facts: [["Review", "2 to 3 working days"], ["Send", "PDF or Word file"], ["ISBN", "We register it for you"], ["Your rights", "Stay with you"]],
    band: { line: "You always own your work.", text: "Berille prints and sells it on your behalf. We agree your share with you before your book goes on sale.", side: "left", ink: "#0f0f13" },
    stepsTitle: "From manuscript to bookshelf",
    steps: [
      ["Send your manuscript", "Pick the format that fits your story and upload a PDF or Word file. Our team prepares Word files for print.", "A reference number, and your book in your dashboard."],
      ["We review it", "Our team reads your submission in 2 to 3 working days, then quotes for your exact size, pages, paper and binding.", "A clear next step and a price before anything is printed."],
      ["Cover and ISBN", "Upload your own cover or let Berille design it. We register the ISBN with the national agency.", "A finished cover, and a book that shops and libraries can sell."],
      ["Print and shelf", "Printing and delivery usually follow within a week. Your title goes into the Berille bookstore, in print and online if you choose.", "Your book, printed and on sale."],
      ["Get paid", "You earn on every copy sold through Berille. We agree your share with you first, and pay out to M-Pesa.", "Your share of each sale, on your phone."],
    ],
    faq: [
      ["Do I keep the rights to my book?", "Yes. You always own your work. Berille prints and sells it on your behalf."],
      ["How much does it cost to print my book?", "Book printing is quoted by our team for your exact size, pages, paper and binding. Start a submission or WhatsApp us and we'll send you a quote."],
      ["Do I need an ISBN?", "Only if you want to sell through the bookstore or retailers. Tick “assign me an ISBN” when you submit and we'll handle it."],
      ["Can Berille design my cover?", "Yes. Upload your own, or choose “Let Berille design it” when you submit."],
      ["How do I get paid?", "You earn on every copy sold through Berille. We agree your share with you before your book goes on sale, and pay out to M-Pesa."],
    ],
    close: "Put your name on the cover.",
    more: ["See how to make a book", "/publish"], member: ["/publish#wizard", "Send your manuscript"], join: "?as=author&returnTo=%2Fpublish%23wizard",
  },
  printing: {
    path: "/printing", name: "Print", scene: "scene-printing", ink: "#061224",
    seoTitle: "Printing in Nairobi: Books, Paper, Stickers, Banners | Berille",
    seoText: "Print books, paper, stickers and banners in Nairobi with Berille Publishers. See the price online before you order, and collect on Kirinyaga Road.",
    title: "Hold it in your hands, just as you pictured it.",
    text: "Books, magazines, stickers, banners and stationery, printed in Nairobi. You see the price before you decide.",
    facts: [["Prices", "On screen, before you order"], ["We print", "Paper, stickers, banners, books"], ["Finishing", "Film and foil"], ["Collect", "Kirinyaga Road, Nairobi"]],
    band: { line: "No guessing what it costs.", text: "Choose the material and quantity, and our shop rates add up in front of you. We email you the full quote.", side: "left", ink: "#061224" },
    stepsTitle: "From your idea to finished print",
    steps: [
      ["Choose what to print", "Paper printing, stickers or banners are priced on screen. Books, bulk orders and custom sizes are quoted by our team.", "You start with the right product, not a guess."],
      ["Set the details", "Pick the material, one side or two, the quantity, and a film finish or foil if you want one.", "A total in Kenyan shillings that updates as you choose."],
      ["Get your quote", "We email you the full quote, and our team contacts you to confirm the job.", "A price in writing to share or approve."],
      ["Collect it", "We print it in Nairobi and email you the moment it is ready.", "Finished work, ready to hand out, hang or sell."],
    ],
    faq: [
      ["Can I see prices before I order?", "Yes. The pricing calculator shows our shop rates for paper printing, stickers and banners, with film and foil added as you choose."],
      ["How much does it cost to print a book?", "Books are quoted by our team for your exact size, pages, paper and binding. WhatsApp us or start a submission and we'll send you a quote."],
      ["Do you take bulk orders or custom sizes?", "Yes. Contact our team with the size and quantity and we will quote for it."],
      COLLECT,
    ],
    close: "Bring us your first job.",
    more: ["Price a print job", "/pricing"], member: ["/pricing", "Price a print job"], join: "?as=print&returnTo=%2Fpricing",
  },
};

export const jsonLd = (p) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Service", name: p.name === "Read" ? "Books in print and online" : p.name === "Publish" ? "Book publishing" : "Printing", description: p.seoText, url: SITE + p.path, areaServed: "Kenya",
      provider: { "@type": "Organization", name: "Berille Publishers", url: SITE, address: { "@type": "PostalAddress", streetAddress: "Speed Printers Building, 10 Kirinyaga Road", addressLocality: "Nairobi", addressCountry: "KE" } } },
    { "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
});
