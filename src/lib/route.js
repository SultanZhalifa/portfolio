import { useSyncExternalStore } from 'react';
import { data } from '../data';
import { homePath } from './lang';
import { slugOf } from './slug';

export { slugOf };

// Case studies live at #/work/<slug>, so a link can be pasted anywhere and the
// browser's back button works. A hash route needs no server rewrite rules.
const PREFIX = '#/work/';

// Shared links use /work/<slug> (or /id/work/<slug>) instead: the build writes a page there with
// that project's title, preview image and full text (scripts/prerender.mjs), because link previews
// and search engines never see the part after '#'. The app still routes on the hash, so move the
// path into the hash before anything reads it.
// (Skipped when the page is prerendered at build time, where there is no window.)
const sharedPath = typeof window !== 'undefined' && window.location.pathname.match(/^(?:\/id)?\/work\/([a-z0-9-]+)\/?$/);
if (sharedPath) window.history.replaceState(null, '', `${homePath}${PREFIX}${sharedPath[1]}`);

// The hash the prerendered HTML was made for. Hydration has to start from the same page.
let renderedHash = sharedPath ? `${PREFIX}${sharedPath[1]}` : '';
export const openedFromShareLink = Boolean(sharedPath);
export const prerenderCase = (slug) => { renderedHash = slug ? `${PREFIX}${slug}` : ''; };

export const caseHref = (project) => `${PREFIX}${slugOf(project)}`;

// The address to paste into a chat or a post: it gets the project's own preview.
export const shareUrl = (project) => `${window.location.origin}${homePath}work/${slugOf(project)}`;

export const caseProjects = data.projects.filter((p) => p.caseStudy);

const subscribe = (callback) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};

const readHash = () => window.location.hash;

// The project whose case study the URL points at, or null for the normal page.
export function useCaseStudy() {
  const hash = useSyncExternalStore(subscribe, readHash, () => renderedHash);
  if (!hash.startsWith(PREFIX)) return null;
  let slug = hash.slice(PREFIX.length).replace(/\/$/, '');
  try {
    slug = decodeURIComponent(slug);
  } catch {
    return null;
  }
  return caseProjects.find((p) => slugOf(p) === slug) || null;
}

// Where the visitor was when they opened a case study, so going back lands
// them on the same card instead of the top of the page.
let origin = null;

export const rememberOrigin = () => {
  origin = { hash: window.location.hash, y: window.scrollY };
};

export const savedOrigin = () => origin;

export function leaveCase() {
  if (origin) window.history.back();
  else window.location.hash = '#projects';
}

// Previous/next links replace the history entry, so "back" still goes to the page list.
export const replaceWith = (href) => (event) => {
  event.preventDefault();
  window.location.replace(href);
};
