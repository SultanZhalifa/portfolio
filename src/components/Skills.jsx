import { data } from '../data';
import Reveal from './Reveal';
import { t, isId } from '../lib/lang';
import { projectsUsing, showProjectsFor } from '../lib/projectSearch';

const groups = [...data.skills, { category: t('Languages', 'Bahasa'), items: data.languages, plain: true }];

function SkillChip({ item, plain }) {
  const used = plain ? [] : projectsUsing(item);
  if (used.length === 0) return <span className="tag">{item}</span>;
  return (
    <button
      type="button"
      className="tag skill-link"
      onClick={() => showProjectsFor(item)}
      title={t('Used in ', 'Dipakai di ') + used.map(p => p.title).join(', ')}
      aria-label={isId ? `${item}: tampilkan ${used.length} proyek yang memakainya` : `${item}: show the ${used.length} project${used.length === 1 ? '' : 's'} that use it`}
    >
      {item}<span className="skill-link-count" aria-hidden="true">{used.length}</span>
    </button>
  );
}

export default function Skills() {
  return (
    <section id="skills" aria-label={t('Skills', 'Keahlian')} className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">
        <Reveal>
          <h2 className="section-title">{t('Skills', 'Keahlian')}</h2>
          <p className="section-sub">{t('The number is how many projects above use it. Click one to see them.', 'Angkanya adalah jumlah proyek di atas yang memakainya. Klik untuk melihat proyeknya.')}</p>
        </Reveal>

        <div className="skills-grid">
          {groups.map((group, i) => (
            <Reveal delay={i * 0.05} key={group.category} className="skill-group">
              <h3 className="skill-cat-name">{group.category}</h3>
              <div className="skill-tags">
                {group.items.map(item => <SkillChip key={item} item={item} plain={group.plain} />)}
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          column-gap: clamp(24px, 4vw, 48px);
        }
        .skill-group {
          border-top: 1px solid #212121;
          padding: clamp(16px, 2vw, 20px) 0 clamp(18px, 2.4vw, 24px);
        }
        .skill-cat-name {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: #c4c4c4;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 12px;
        }
        .skill-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        .skill-link {
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #d6d6d6;
          border-color: #343434;
          transition: border-color 0.2s, color 0.2s, background 0.2s;
        }
        .skill-link:hover, .skill-link:focus-visible {
          border-color: #6a6a6a;
          color: #ffffff;
          background: #1c1c1c;
        }
        .skill-link-count {
          font-size: 0.9em;
          color: #9a9a9a;
        }
        @media (max-width: 768px) {
          .skills-grid { grid-template-columns: minmax(0, 1fr); }
        }
      `}</style>
    </section>
  );
}
