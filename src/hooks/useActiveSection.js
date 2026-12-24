import { useState, useEffect } from 'react';
import { t } from '../lib/lang';

// Single source of truth for page sections — used by Navbar and SideNav.
export const sections = [
  { id: 'hero',           label: t('About', 'Tentang')            },
  { id: 'projects',       label: t('Projects', 'Proyek')          },
  { id: 'experience',     label: t('Experience', 'Pengalaman')    },
  { id: 'skills',         label: t('Skills', 'Keahlian')          },
  { id: 'certifications', label: t('Certifications', 'Sertifikat') },
  { id: 'contact',        label: t('Contact', 'Kontak')           },
];

// The aquarium has no menu entry of its own; it counts as part of Projects.
const watched = [...sections.map(({ id }) => [id, id]), ['aquarium', 'projects']];

export function useActiveSection() {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const observers = watched.map(([elementId, id]) => {
      const el = document.getElementById(elementId);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        // The section crossing the middle of the screen. A visible-share threshold never
        // fires for sections much taller than the screen, such as Projects.
        { rootMargin: '-45% 0px -45% 0px' }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach(o => o?.disconnect());
  }, []);

  return active;
}
