import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { openedFromShareLink } from './lib/route'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The build prerenders the home page and each /work/<slug> page into #root (scripts/prerender.mjs).
// Hydrate when the HTML is for the page being shown. A #/work/<slug> link loads the home page's
// HTML but shows a case study, so start fresh there.
if (root.hasChildNodes() && (openedFromShareLink || !window.location.hash.startsWith('#/work/'))) {
  hydrateRoot(root, app)
} else {
  root.replaceChildren()
  createRoot(root).render(app)
}
