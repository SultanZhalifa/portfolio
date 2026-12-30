import { useLayoutEffect } from 'react';
import './index.css';
import Navbar         from './components/Navbar';
import Hero           from './components/Hero';
import Skills         from './components/Skills';
import Projects       from './components/Projects';
import Aquarium       from './components/Aquarium';
import Experience     from './components/Experience';
import Certifications from './components/Certifications';
import Contact        from './components/Contact';
import Footer         from './components/Footer';
import SideNav        from './components/SideNav';
import BackToTop      from './components/BackToTop';
import CaseStudyPage  from './components/CaseStudyPage';
import { useCaseStudy, savedOrigin } from './lib/route';
import { t } from './lib/lang';

// Same as <title> in index.html. A share link opens with the project's title, so it can't be read from the page.
const siteTitle = 'Sultan Zhalifunnas | Full-Stack & AI Developer';

export default function App() {
  const project = useCaseStudy();

  useLayoutEffect(() => {
    document.title = project ? `${project.title} | Sultan Zhalifunnas Musyaffa` : siteTitle;
    if (project) return;
    // Back from a case study: return to the spot the visitor left, or to the section they asked for.
    const saved = savedOrigin();
    const hash = window.location.hash;
    if (saved && saved.hash === hash) {
      window.scrollTo({ top: saved.y, behavior: 'instant' });
    } else if (hash.length > 1) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, [project]);

  return (
    <>
      {/* Moves focus instead of changing the hash, which would leave an open case study. */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}
      >
        {t('Skip to content', 'Langsung ke konten')}
      </a>
      {!project && <SideNav />}
      <BackToTop />
      <Navbar />
      <main id="main-content" tabIndex={-1} style={{ outline: 'none' }}>
        {project && <CaseStudyPage key={project.id} project={project} />}
        {/* Stays mounted behind a case study so filters, search and scroll position survive the round trip. */}
        <div hidden={Boolean(project)}>
          <Hero />
          <Projects />
          <Aquarium />
          <Experience />
          <Skills />
          <Certifications />
          <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}
