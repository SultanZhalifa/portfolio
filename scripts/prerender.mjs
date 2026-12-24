// Runs last in `npm run build`. Renders the home page with the server build from
// src/entry-server.jsx and puts the HTML inside <div id="root"> of two pages:
// dist/index.html (English) and dist/id/index.html (Indonesian, with its own meta tags).
// main.jsx then hydrates that markup instead of drawing the page from scratch.
// The /work/<slug> share pages are written before this, so they keep an empty root
// and the app draws the case study there.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const ssrDir = new URL('../dist-ssr/', import.meta.url);
const entry = new URL('entry-server.js', ssrDir).href;

// The language is read once when the app's modules load, so each one renders in its own process.
const renderIn = (lang) =>
  execFileSync(
    process.execPath,
    ['--input-type=module', '-e', `const { render } = await import(${JSON.stringify(entry)}); process.stdout.write(render());`],
    { env: { ...process.env, SITE_LANG: lang }, maxBuffer: 16 * 1024 * 1024, encoding: 'utf8' },
  );

const source = readFileSync(new URL('index.html', dist), 'utf8');
const site = source.match(/<link rel="canonical" href="([^"]+)"/)[1].replace(/\/$/, '');
const empty = '<div id="root"></div>';
if (!source.includes(empty)) throw new Error('prerender: <div id="root"></div> not found in dist/index.html');

const alternates = [
  `<link rel="alternate" hreflang="en" href="${site}/" />`,
  `<link rel="alternate" hreflang="id" href="${site}/id/" />`,
  `<link rel="alternate" hreflang="x-default" href="${site}/" />`,
].join('\n    ');

// Replace exactly one match, or fail the build instead of shipping English tags on /id/.
function swap(page, pattern, value, label) {
  let count = 0;
  const out = page.replace(pattern, (_, before, after) => {
    count += 1;
    return before + value + after;
  });
  if (count !== 1) throw new Error(`prerender: expected one ${label}, found ${count}`);
  return out;
}
const meta = (attr, key) => new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`, 'g');

const idDescription =
  'Mahasiswa Informatika (Cyber Security) yang membangun proyek web, mobile, dan AI. Magang software engineer di Kementerian PANRB, Jul 2026 sampai Jan 2027. Terbuka untuk kerja paruh waktu atau remote.';

const pages = [
  { lang: 'en', file: 'index.html', head: (page) => page },
  {
    lang: 'id',
    file: 'id/index.html',
    head: (page) => {
      page = swap(page, /(<html lang=")en(">)/g, 'id', '<html lang>');
      page = swap(page, meta('name', 'description'), idDescription, 'description');
      page = swap(page, /(<link rel="canonical" href=")[^"]*(")/g, `${site}/id/`, 'canonical');
      page = swap(page, meta('property', 'og:description'), idDescription, 'og:description');
      page = swap(page, meta('property', 'og:url'), `${site}/id/`, 'og:url');
      page = swap(page, meta('name', 'twitter:description'), idDescription, 'twitter:description');
      return page;
    },
  },
];

for (const { lang, file, head } of pages) {
  const app = renderIn(lang);
  if (!app.includes('id="projects"')) throw new Error(`prerender: ${lang} HTML has no projects section`);
  let page = head(source).replace('</title>', `</title>\n    ${alternates}`);
  page = page.replace(empty, `<div id="root">${app}</div>`);
  const target = new URL(file, dist);
  mkdirSync(new URL('.', target), { recursive: true });
  writeFileSync(target, page);
  console.log(`prerender: wrote ${Math.round(app.length / 1024)} KB of ${lang} HTML into ${fileURLToPath(target).split('/dist/')[1]}`);
}

// Indonesian home in the sitemap, after the English one.
const sitemapFile = new URL('sitemap.xml', dist);
const sitemap = readFileSync(sitemapFile, 'utf8');
writeFileSync(
  sitemapFile,
  sitemap.replace(
    '</url>',
    `</url>\n  <url>\n    <loc>${site}/id/</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>`,
  ),
);

rmSync(ssrDir, { recursive: true, force: true });
