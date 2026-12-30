// Build-time entry: renders the home page and every case study to HTML, so search engines and
// slow phones get the content before any JavaScript runs. scripts/prerender.mjs writes the files.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { caseProjects, prerenderCase, slugOf } from './lib/route.js';

export function renderAll() {
  prerenderCase(null);
  const home = renderToString(<App />);
  const cases = caseProjects.map((project) => {
    const slug = slugOf(project);
    prerenderCase(slug);
    return { slug, title: project.title, subtitle: project.subtitle, summary: project.summary, html: renderToString(<App />) };
  });
  return { home, cases };
}
