// Build-time entry: renders the home page to HTML so search engines and slow phones get the
// content before any JavaScript runs. scripts/prerender.mjs puts the result into dist/index.html.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export function render() {
  return renderToString(<App />);
}
