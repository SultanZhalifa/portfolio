import { isId, otherHomePath } from '../lib/lang';

// Link to the same spot on the other language's copy. The hash comes along, so an open
// case study or a section stays open after the switch.
export default function LangSwitch({ className = '' }) {
  const go = (e) => {
    e.preventDefault();
    window.location.href = otherHomePath + window.location.hash;
  };
  return (
    <a
      href={otherHomePath}
      onClick={go}
      hrefLang={isId ? 'en' : 'id'}
      lang={isId ? 'en' : 'id'}
      className={`lang-switch ${className}`}
      aria-label={isId ? 'Read this page in English' : 'Baca halaman ini dalam Bahasa Indonesia'}
    >
      <span aria-hidden="true" className={isId ? '' : 'is-current'}>EN</span>
      <span aria-hidden="true" className="lang-switch-sep">/</span>
      <span aria-hidden="true" className={isId ? 'is-current' : ''}>ID</span>
    </a>
  );
}
