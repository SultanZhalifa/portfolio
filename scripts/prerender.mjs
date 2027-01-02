// Runs last in `npm run build`. Renders the site with the server build from src/entry-server.jsx
// and writes real HTML pages, once per language:
//   dist/index.html, dist/id/index.html                 the home page
//   dist/work/<slug>/index.html, dist/id/work/<slug>/…  one page per case study
// Each page has its own title, description, preview image and text, so link previews and search
// engines see the project without running JavaScript. main.jsx then hydrates the markup.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const ssrDir = new URL('../dist-ssr/', import.meta.url);
const entry = new URL('entry-server.js', ssrDir).href;

// The language is read once when the app's modules load, so each one renders in its own process.
const renderIn = (lang) =>
  JSON.parse(execFileSync(
    process.execPath,
    ['--input-type=module', '-e', `const { renderAll } = await import(${JSON.stringify(entry)}); process.stdout.write(JSON.stringify(renderAll()));`],
    { env: { ...process.env, SITE_LANG: lang }, maxBuffer: 32 * 1024 * 1024, encoding: 'utf8' },
  ));

const source = readFileSync(new URL('index.html', dist), 'utf8');
const site = source.match(/<link rel="canonical" href="([^"]+)"/)[1].replace(/\/$/, '');
const empty = '<div id="root"></div>';
if (!source.includes(empty)) throw new Error('prerender: <div id="root"></div> not found in dist/index.html');

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Replace exactly one match, or fail the build instead of shipping a page with the wrong tags.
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
  'Mahasiswa Informatika (Cyber Security) yang membangun proyek web, mobile, dan AI. Pernah magang software engineer di Kementerian PANRB (Jul 2026 sampai Jan 2027). Terbuka untuk magang dan kerja paruh waktu.';

// `path` is the page's address without the language, '' for the home page.
function writePage({ lang, path, html, title, description, image, imageAlt, type }) {
  const url = (l) => `${site}/${l === 'id' ? 'id/' : ''}${path}`;
  let page = source;
  if (lang === 'id') page = swap(page, /(<html lang=")en(">)/g, 'id', '<html lang>');
  page = swap(page, /(<link rel="canonical" href=")[^"]*(")/g, url(lang), 'canonical');
  page = swap(page, meta('property', 'og:url'), url(lang), 'og:url');
  if (title) {
    page = swap(page, /(<title>)[^<]*(<\/title>)/g, escape(title), '<title>');
    page = swap(page, meta('property', 'og:title'), escape(title), 'og:title');
    page = swap(page, meta('name', 'twitter:title'), escape(title), 'twitter:title');
  }
  if (description) {
    page = swap(page, meta('name', 'description'), escape(description), 'description');
    page = swap(page, meta('property', 'og:description'), escape(description), 'og:description');
    page = swap(page, meta('name', 'twitter:description'), escape(description), 'twitter:description');
  }
  if (image) {
    page = swap(page, meta('property', 'og:image'), image, 'og:image');
    page = swap(page, meta('name', 'twitter:image'), image, 'twitter:image');
    page = swap(page, meta('property', 'og:image:alt'), escape(imageAlt), 'og:image:alt');
  }
  if (type) page = swap(page, meta('property', 'og:type'), type, 'og:type');

  const alternates = [['en', 'en'], ['id', 'id'], ['x-default', 'en']]
    .map(([hreflang, l]) => `<link rel="alternate" hreflang="${hreflang}" href="${url(l)}" />`)
    .join('\n    ');
  page = page.replace('</title>', `</title>\n    ${alternates}`);
  // A function, so a "$&" in the text can't be read as a replacement pattern.
  page = page.replace(empty, () => `<div id="root">${html}</div>`);

  const file = new URL(`${lang === 'id' ? 'id/' : ''}${path}${path ? '/' : ''}index.html`, dist);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, page);
  return url(lang);
}

const caseUrls = [];
for (const lang of ['en', 'id']) {
  const { home, cases } = renderIn(lang);
  if (!home.includes('id="projects"')) throw new Error(`prerender: ${lang} home page has no projects section`);
  writePage({ lang, path: '', html: home, description: lang === 'id' ? idDescription : undefined });

  for (const { slug, title, subtitle, summary, html } of cases) {
    if (!html.includes('id="cs-title"')) throw new Error(`prerender: ${lang} page for ${slug} has no case study in it`);
    const image = existsSync(new URL(`og/${slug}.jpg`, dist)) ? `${site}/og/${slug}.jpg` : `${site}/og-image.png`;
    caseUrls.push(writePage({
      lang,
      path: `work/${slug}`,
      html,
      title: `${title}: ${subtitle} | Sultan Zhalifunnas`,
      description: summary,
      image,
      imageAlt: lang === 'id' ? `Studi kasus ${title}` : `${title} case study`,
      type: 'article',
    }));
  }
  console.log(`prerender: wrote the ${lang} home page and ${cases.length} case studies`);
}

// The English home page is already in public/sitemap.xml.
const sitemapFile = new URL('sitemap.xml', dist);
const entryFor = (url, priority) =>
  `  <url>\n    <loc>${url}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
const entries = entryFor(`${site}/id/`, '0.9') + caseUrls.map((url) => entryFor(url, '0.8')).join('');
writeFileSync(sitemapFile, readFileSync(sitemapFile, 'utf8').replace('</urlset>', `${entries}</urlset>`));

rmSync(ssrDir, { recursive: true, force: true });
