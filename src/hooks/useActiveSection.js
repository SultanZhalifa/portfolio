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

export function useActiveSection(threshold = 0.3) {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const observers = sections.map(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        { threshold }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach(o => o?.disconnect());
  }, [threshold]);

  return active;
}
