import path from "node:path"
import { fileURLToPath } from "node:url"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PILLARS, SITE, jsonLd } from './src/lib/pillars.js'

const root = path.dirname(fileURLToPath(import.meta.url))

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

// Gives /reading, /publishing and /printing their own HTML file, with the title, summary and words
// already inside, plus a sitemap. Visitors still get the same app.
const servicePages = () => {
  let out
  return {
    name: "service-pages", apply: "build",
    configResolved(c) { out = path.resolve(c.root, c.build.outDir) },
    closeBundle() {
      const base = readFileSync(path.join(out, "index.html"), "utf8")
      mkdirSync(out, { recursive: true })
      for (const p of Object.values(PILLARS)) {
        const words = `<noscript><h1>${esc(p.title)}</h1><p>${esc(p.text)}</p><h2>${esc(p.stepsTitle)}</h2>${p.steps.map(([t, d, g]) => `<h3>${esc(t)}</h3><p>${esc(d)} ${esc(g)}</p>`).join("")}${p.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</noscript>`
        const head = `<link rel="canonical" href="${SITE + p.path}" /><meta property="og:type" content="website" /><meta property="og:title" content="${esc(p.seoTitle)}" /><meta property="og:description" content="${esc(p.seoText)}" /><meta property="og:url" content="${SITE + p.path}" /><meta property="og:image" content="${SITE}/photos/${p.scene}.webp" /><script id="page-ld" type="application/ld+json">${JSON.stringify(jsonLd(p)).replace(/</g, "\\u003c")}</script>`
        writeFileSync(path.join(out, `${p.path.slice(1)}.html`), base
          .replace(/<title>.*?<\/title>/, () => `<title>${esc(p.seoTitle)}</title>`)
          .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(p.seoText)}" />`)
          .replace("</head>", () => `${head}</head>`)
          .replace('<div id="root"></div>', () => `<div id="root"></div>${words}`))
      }
      const urls = ["/", ...Object.values(PILLARS).map((p) => p.path), "/bookstore", "/publish", "/pricing", "/isbn-registration", "/merch", "/about", "/services", "/events", "/faq", "/contact", "/privacy"]
      writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`)
      writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nDisallow: /account\nDisallow: /admin\nDisallow: /checkout\n\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), servicePages()],
  resolve: {
    alias: { "@": path.resolve(root, "src") },
  },
});
