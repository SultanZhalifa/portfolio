import { useEffect, useRef, useState } from 'react';
import { FiMaximize2, FiX } from 'react-icons/fi';
import { data } from '../data';
import { caseHref, rememberOrigin } from '../lib/route';
import { t } from '../lib/lang';
import Reveal from './Reveal';
import '../aquarium/aquarium.css';

// Which project each kind of fish stands for (engine species key, fish name, project id).
const FISH = [
  ['arwana', t('Arowana', 'Arwana'), 7],
  ['cupangMerah', t('Red betta', 'Cupang merah'), 14],
  ['cupangBiru', t('Blue betta', 'Cupang biru'), 10],
  ['gurame', t('Gourami', 'Gurame'), 2],
  ['neonPapua', t('Neon rainbowfish', 'Pelangi neon'), 6],
  ['boesemani', t('Boeseman\'s rainbowfish', 'Pelangi Boeseman'), 4],
  ['lele', t('Catfish', 'Lele'), 1],
  ['botia', t('Clown loach', 'Botia'), 3],
  ['sumatra', t('Tiger barb', 'Sumatra'), 13],
].map(([key, fish, id]) => ({ key, fish, project: data.projects.find((p) => p.id === id) }))
  .filter((f) => f.project);

function ProjectCard({ fish, project, onClose }) {
  return (
    <div className="aqua-card" role="status">
      <button type="button" className="aqua-close" onClick={onClose} aria-label={t('Close', 'Tutup')}><FiX /></button>
      <span className="aqua-fish">{fish}</span>
      <h3>{project.title}</h3>
      <p>{project.subtitle}</p>
      <div className="aqua-links">
        {project.caseStudy && <a className="btn btn-primary" href={caseHref(project)} onClick={rememberOrigin}>{t('Case study', 'Studi kasus')}</a>}
        {project.demo && <a className="btn btn-ghost" href={project.demo} target="_blank" rel="noreferrer">{t('Live demo', 'Demo live')}</a>}
        {project.github && <a className="btn btn-ghost" href={project.github} target="_blank" rel="noreferrer">{t('Source', 'Kode')}</a>}
      </div>
    </div>
  );
}

// The engine starts once per page and finds its elements by id.
let engine;

// Static markup: the engine owns these nodes after it starts, so React must not re-render them.
const stage = (
  <>
    <div id="tank" />
    <div id="tag" aria-live="polite" />
    <div id="bar" role="group" aria-label={t('Aquarium controls', 'Kontrol akuarium')}>
      <button type="button" id="bFeed" aria-label={t('Feed the fish', 'Beri makan ikan')} title={t('Feed', 'Beri makan')}><svg viewBox="0 0 24 24"><path d="M12 3v3M7 6v2M17 5v3M9.5 11v2M15 11v3M5 13v2M19 12v2" /><path d="M4 19c3-2 5 1.5 8 0s5-2 8 0" /></svg></button>
      <i />
      <button type="button" className="mood" data-m="day" style={{ '--c': 'linear-gradient(#7fe3f2,#0a6d96)' }} aria-label={t('Day', 'Siang')} title={t('Day', 'Siang')} />
      <button type="button" className="mood" data-m="golden" style={{ '--c': 'linear-gradient(#ffc46b,#c2402f 60%,#4b1b46)' }} aria-label={t('Golden hour', 'Sore')} title={t('Golden hour', 'Sore')} />
      <button type="button" className="mood" data-m="night" style={{ '--c': 'linear-gradient(#2b46c9,#0a0f3a 65%,#22e0c8)' }} aria-label={t('Night glow', 'Malam')} title={t('Night glow', 'Malam')} />
      <i />
      <button type="button" id="bFollow" aria-pressed="false" aria-label={t('Follow a fish', 'Ikuti seekor ikan')} title={t('Follow a fish', 'Ikuti seekor ikan')}><svg viewBox="0 0 24 24"><path d="M3 12c3-5 9-6.5 13-2.5L21 6v12l-5-3.5C12 18.5 6 17 3 12z" /><path d="M8 11.5h.01" /></svg></button>
      <button type="button" id="bSound" aria-pressed="false" aria-label={t('Water sound', 'Suara air')} title={t('Water sound', 'Suara air')}><svg viewBox="0 0 24 24"><path d="M4 10v4h3l5 4V6L7 10zM16 9.5a4 4 0 0 1 0 5M18.5 7a7.5 7.5 0 0 1 0 10" /></svg></button>
      <button type="button" id="bPause" aria-pressed="false" aria-label={t('Pause motion', 'Jeda gerakan')} title={t('Pause', 'Jeda')}><svg viewBox="0 0 24 24"><path className="on" d="M9 6v12M15 6v12" /><path className="off" d="M8 5.5v13l11-6.5z" /></svg></button>
      <button type="button" id="bReset" aria-label={t('Reset the view', 'Kembalikan tampilan')} title={t('Reset view', 'Kembalikan tampilan')}><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5" /></svg></button>
    </div>
    <div id="msg" role="img" aria-label={t('A planted aquarium with Indonesian freshwater fish', 'Akuarium bertanaman berisi ikan air tawar Indonesia')} hidden />
  </>
);

export default function Aquarium() {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(null);
  const current = FISH.find((f) => f.key === picked);
  const [expanded, setExpanded] = useState(false);
  const tank = useRef(null);
  const toggle = useRef(null);

  // Large view: the same tank moves above the page, so the 3D scene never restarts.
  useEffect(() => {
    if (!expanded) return;
    const root = document.documentElement;
    const opener = toggle.current;
    const close = () => setExpanded(false);
    const onKey = (event) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      // Keep keyboard focus inside the tank while the page behind it is covered.
      const items = [...tank.current.querySelectorAll('button, a[href], [tabindex="0"]')];
      const edge = event.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement !== edge && tank.current.contains(document.activeElement)) return;
      event.preventDefault();
      (event.shiftKey ? items.at(-1) : items[0]).focus();
    };
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', close); // a case study opened from the card
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', close);
      opener?.focus({ preventScroll: true });
    };
  }, [expanded]);

  useEffect(() => {
    const onFish = (event) => setPicked(event.detail);
    window.addEventListener('aquarium:fish', onFish);
    return () => window.removeEventListener('aquarium:fish', onFish);
  }, []);

  useEffect(() => {
    if (!open) return;
    engine ??= import('../aquarium/engine.js').then((m) => m.default());
    let live = true;
    // In the page, swipes and the wheel scroll the page; the large view hands them to the tank.
    engine.then(
      () => live && window.aquarium.embed(!expanded),
      () => { setExpanded(false); setOpen(false); setFailed(true); },
    );
    return () => { live = false; };
  }, [open, expanded]);

  return (
    <section id="aquarium" aria-label={t('Interactive aquarium', 'Akuarium interaktif')} className="section" style={expanded ? { zIndex: 1001 } : undefined}>
      <div className="container">
        <Reveal>
          <h2 className="section-title">{t('Aquarium', 'Akuarium')}</h2>
          <p className="section-sub">{t('A 3D tank of Indonesian freshwater fish, drawn entirely in code. Each kind of fish stands for one of my projects. Tap one, or pick from the list.', 'Akuarium 3D berisi ikan air tawar Indonesia, semuanya digambar dengan kode. Setiap jenis ikan mewakili satu proyek saya. Ketuk ikannya, atau pilih dari daftar.')}</p>
        </Reveal>

        <div className="aqua-slot">
          {expanded && <div className="aqua-backdrop" onClick={() => setExpanded(false)} />}
          <div
            ref={tank}
            className={expanded ? 'aqua aqua-expanded' : 'aqua'}
            {...(expanded && { role: 'dialog', 'aria-modal': true, 'aria-label': t('Aquarium, large view', 'Akuarium, tampilan besar') })}
          >
            {open && stage}
            {failed && <img className="aqua-still" src="/aquarium-poster.jpg" alt={t('The aquarium, still picture', 'Gambar diam akuarium')} />}
            {!open && !failed && (
              <button type="button" className="aqua-poster" onClick={() => setOpen(true)}>
                <img src="/aquarium-poster.jpg" alt="" loading="lazy" />
                <span className="btn btn-primary">{t('Open the aquarium', 'Buka akuarium')}</span>
              </button>
            )}
            {current && <ProjectCard fish={current.fish} project={current.project} onClose={() => setPicked(null)} />}
            {open && (
              <button
                type="button"
                ref={toggle}
                className="aqua-expand"
                onClick={() => setExpanded(!expanded)}
                aria-label={expanded ? t('Close large view', 'Tutup tampilan besar') : t('Open large view', 'Buka tampilan besar')}
                title={expanded ? t('Close (Esc)', 'Tutup (Esc)') : t('Large view', 'Tampilan besar')}
              >
                {expanded ? <FiX size={20} /> : <FiMaximize2 size={17} />}
              </button>
            )}
          </div>
        </div>
        {failed && <p className="aqua-note" role="alert">{t('The 3D view could not start here, so this is a still picture. Reload the page to try again.', 'Tampilan 3D tidak bisa dijalankan di sini, jadi ini gambar diam. Muat ulang halaman untuk mencoba lagi.')}</p>}
        <ul className="aqua-legend">
          {FISH.map((f) => (
            <li key={f.key}>
              <button type="button" aria-pressed={picked === f.key} onClick={() => setPicked(f.key)}>
                {f.fish} <span>{f.project.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
