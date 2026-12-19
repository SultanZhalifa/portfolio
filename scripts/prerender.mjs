// Runs last in `npm run build`. Renders the home page with the server build from
// src/entry-server.jsx and puts the HTML inside <div id="root"> in dist/index.html.
// main.jsx then hydrates that markup instead of drawing the page from scratch.
// The /work/<slug> share pages are written before this, so they keep an empty root
// and the app draws the case study there.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const ssrDir = new URL('../dist-ssr/', import.meta.url);
const { render } = await import(new URL('entry-server.js', ssrDir));

const file = new URL('index.html', dist);
const html = readFileSync(file, 'utf8');
const empty = '<div id="root"></div>';
if (!html.includes(empty)) throw new Error('prerender: <div id="root"></div> not found in dist/index.html');

const app = render();
if (!app.includes('id="projects"')) throw new Error('prerender: rendered HTML has no projects section');
writeFileSync(file, html.replace(empty, `<div id="root">${app}</div>`));
rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${Math.round(app.length / 1024)} KB of HTML into dist/index.html`);
