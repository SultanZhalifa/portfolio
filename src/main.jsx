import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The build prerenders the home page into #root (scripts/prerender.mjs). Hydrate it when the
// visitor is on the home page; a case study link draws a different page, so start fresh there.
if (root.hasChildNodes() && !window.location.hash.startsWith('#/work/')) {
  hydrateRoot(root, app)
} else {
  root.replaceChildren()
  createRoot(root).render(app)
}
