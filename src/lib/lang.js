// The site has two copies: English at / and Indonesian at /id/. The language is fixed for a
// page load, so it is read once here. The build renders each copy with SITE_LANG set
// (scripts/prerender.mjs), and in the browser the address decides.
export const lang =
  typeof window !== 'undefined'
    ? (/^\/id(\/|$)/.test(window.location.pathname) ? 'id' : 'en')
    : (globalThis.process?.env?.SITE_LANG === 'id' ? 'id' : 'en');

export const isId = lang === 'id';

// t('English', 'Indonesia') picks the text for this page.
export const t = (en, id) => (isId ? id : en);

// Home of this language's copy, and of the other one.
export const homePath = isId ? '/id/' : '/';
export const otherHomePath = isId ? '/' : '/id/';
