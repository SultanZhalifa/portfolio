import { useState, useEffect } from 'react';
import { FiMenu, FiX, FiGithub } from 'react-icons/fi';
import { data } from '../data';
import { sections, useActiveSection } from '../hooks/useActiveSection';
import { useCaseStudy } from '../lib/route';
import { t } from '../lib/lang';
import LangSwitch from './LangSwitch';

const links = sections.map(({ id, label }) => ({ label, href: `#${id}`, id }));

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const observed = useActiveSection(0.25);
  // A case study belongs to Projects, and the hidden page list can't report a section.
  const activeSection = useCaseStudy() ? 'projects' : observed;

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 40);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <nav
      id="navbar"
      aria-label={t('Main navigation', 'Navigasi utama')}
      className="nav-enter"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: scrolled ? '12px 0' : '20px 0',
        background: scrolled ? 'rgba(11, 11, 11, 0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(8px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(8px)' : 'none',
        borderBottom: scrolled ? '1px solid #232323' : '1px solid transparent',
        transition: 'padding 0.3s var(--ease-out), background 0.3s var(--ease-out), border-color 0.3s var(--ease-out)',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
        {/* Brand Logo */}
        <a href="#hero" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: '1.1rem', color: '#ededed', letterSpacing: '-0.03em' }}>
            Sultan<span style={{ color: '#808080' }}>.</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <ul className="desktop-nav" style={{ display: 'flex', gap: '32px', listStyle: 'none', alignItems: 'center', margin: 0, padding: 0 }}>
          {links.map(({ label, href, id }) => {
            const isActive = activeSection === id;
            return (
              <li key={label}>
                <a
                  href={href}
                  style={{
                    color: isActive ? '#ededed' : '#888888',
                    textDecoration: 'none',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 500,
                    letterSpacing: '0.04em',
                    transition: 'color 0.2s ease',
                    position: 'relative',
                    padding: '6px 2px',
                    display: 'inline-block',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#ededed'}
                  onMouseLeave={e => e.currentTarget.style.color = isActive ? '#ededed' : '#888888'}
                >
                  {label}
                  {isActive && (
                    <span
                      className="nav-underline"
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '2px',
                        background: '#ededed',
                        borderRadius: '2px',
                      }}
                    />
                  )}
                </a>
              </li>
            );
          })}
          <li>
            <LangSwitch />
          </li>
          <li>
            <a
              href={data.github}
              target="_blank"
              rel="noreferrer"
              id="navbar-github-btn"
              className="btn btn-ghost"
              style={{ padding: '7px 15px', fontSize: '0.78rem', gap: '6px' }}
            >
              <FiGithub size={13} />
              <span>GitHub</span>
            </a>
          </li>
        </ul>

        {/* Mobile Hamburger */}
        <div className="mobile-nav-actions">
          <LangSwitch />
          <button
            id="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? t('Close menu', 'Tutup menu') : t('Open menu', 'Buka menu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu-drawer"
            className="mobile-menu-btn"
          >
            {menuOpen ? <FiX size={19} /> : <FiMenu size={19} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
          <div
            id="mobile-menu-drawer"
            className="mobile-drawer"
            style={{
              background: '#101010',
              borderTop: '1px solid #232323',
              borderBottom: '1px solid #232323',
              overflow: 'hidden',
            }}
          >
            <div className="container" style={{ padding: '14px 20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {links.map(({ label, href, id }) => {
                  const isActive = activeSection === id;
                  return (
                    <a
                      key={label}
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        color: isActive ? '#ededed' : '#9a9a9a',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        background: isActive ? '#1c1c1c' : 'transparent',
                        fontSize: '0.88rem',
                        fontFamily: 'var(--font-mono)',
                        transition: 'background 0.2s, color 0.2s',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.color = '#ededed';
                        e.currentTarget.style.background = '#191919';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.color = isActive ? '#ededed' : '#9a9a9a';
                        e.currentTarget.style.background = isActive ? '#1c1c1c' : 'transparent';
                      }}
                    >
                      <span>{label}</span>
                      {isActive && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ededed' }} />}
                    </a>
                  );
                })}
                <div style={{ paddingTop: '8px', marginTop: '6px', borderTop: '1px solid #1e1e1e' }}>
                  <a
                    href={data.github}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '0.78rem', gap: '6px' }}
                    onClick={() => setMenuOpen(false)}
                  >
                    <FiGithub size={13} /> GitHub
                  </a>
                </div>
              </div>
            </div>
          </div>
      )}

      <style>{`
        .nav-enter { animation: nav-in 0.5s var(--ease-out); }
        @keyframes nav-in { from { transform: translateY(-60px); opacity: 0; } }
        .nav-underline { animation: underline-in 0.25s var(--ease-out); transform-origin: left; }
        @keyframes underline-in { from { transform: scaleX(0); } }
        .mobile-drawer { animation: drawer-in 0.25s var(--ease-out); }
        @keyframes drawer-in { from { opacity: 0; transform: translateY(-8px); } }
        @media (prefers-reduced-motion: reduce) {
          .nav-enter, .nav-underline, .mobile-drawer { animation: none; }
        }
        .mobile-nav-actions {
          display: none;
          align-items: center;
          gap: 10px;
        }
        .lang-switch {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          letter-spacing: 0.04em;
          color: #8a8a8a;
          text-decoration: none;
          padding: 6px 4px;
          display: inline-flex;
          gap: 4px;
          transition: color 0.2s;
        }
        .lang-switch .is-current { color: #ededed; }
        @media (max-width: 768px) { .lang-switch { min-height: 40px; align-items: center; padding: 0 6px; } }
        .lang-switch-sep { color: #555; }
        .lang-switch:hover { color: #bdbdbd; }
        .mobile-menu-btn {
          background: #121212;
          border: 1px solid #2b2b2b;
          border-radius: 6px;
          color: #ededed;
          cursor: pointer;
          padding: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: border-color 0.2s, background 0.2s;
        }
        .mobile-menu-btn:hover {
          border-color: #4a4a4a;
          background: #1c1c1c;
        }

        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-actions { display: inline-flex !important; }
        }
      `}</style>
    </nav>
  );
}
