import Reveal from './Reveal';
import { FiBriefcase, FiBook, FiUsers, FiExternalLink } from 'react-icons/fi';
import { data } from '../data';
import { t } from '../lib/lang';

function TimelineItem({ item, index, type, isLast }) {
  const Icon = type === 'work' ? FiBriefcase : FiBook;
  return (
    <Reveal delay={index * 0.08}
      style={{ display: 'flex', gap: '18px' }}>
      {/* Timeline indicator */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '8px',
          border: '1px solid #292929',
          background: '#111111',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#888888',
          position: 'relative',
          zIndex: 1,
          flexShrink: 0,
        }}>
          <Icon size={13} />
        </div>
        {!isLast && (
          <div style={{ width: '1px', flex: 1, background: '#212121', marginTop: '6px', minHeight: '24px' }} />
        )}
      </div>

      {/* Content */}
      <div style={{ paddingBottom: isLast ? '0' : '36px', flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '6px',
        }}>
          <div style={{ flex: '1 1 200px', minWidth: 0 }}>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.98rem',
              fontWeight: 700,
              color: '#ededed',
              marginBottom: '2px',
              letterSpacing: '-0.01em',
              overflowWrap: 'break-word',
            }}>
              {type === 'work' ? item.role : item.degree}
            </h3>
            <div style={{ fontSize: '0.84rem', color: '#909090', fontWeight: 500, overflowWrap: 'break-word' }}>
              {type === 'work' ? item.company : item.school}
            </div>
          </div>
          <div className="exp-meta" style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              color: '#808080',
              letterSpacing: '0.04em',
              marginBottom: '2px',
            }}>
              {item.period}
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              color: '#808080',
              letterSpacing: '0.02em',
            }}>
              {item.location}
            </div>
          </div>
        </div>

        <ul style={{
          marginTop: '12px',
          paddingLeft: '0',
          listStyle: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          {(item.points || []).map((pt, pi) => (
            <li key={pi} style={{ display: 'flex', gap: '10px', fontSize: '0.94rem', color: '#9a9a9a', lineHeight: 1.75 }}>
              <span style={{ color: '#808080', flexShrink: 0, marginTop: '3px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>—</span>
              <span className="text-break">{pt}</span>
            </li>
          ))}
        </ul>

        {item.links && item.links.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
            {item.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
                style={{ padding: '8px 16px', fontSize: '0.78rem', gap: '6px' }}
              >
                <FiExternalLink size={13} /> {l.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </Reveal>
  );
}

export default function Experience() {

  return (
    <section
      id="experience"
      aria-label={t('Experience and education', 'Pengalaman dan pendidikan')}
      className="section"
      style={{
        borderTop: '1px solid #212121',
        borderBottom: '1px solid #212121',
        background: '#0c0c0c',
        zIndex: 1,
        position: 'relative',
      }}
    >
      <div className="container">
        <Reveal>
          <h2 className="section-title">{t('Experience & Education', 'Pengalaman & Pendidikan')}</h2>
          <p className="section-sub">{t('An internship at Kementerian PANRB, freelance work since 2025, and Informatics at President University.', 'Magang di Kementerian PANRB, kerja freelance sejak 2025, dan kuliah Informatika di President University.')}</p>
                  </Reveal>

        <div className="exp-grid">
          {/* Work Experience */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
              <FiBriefcase size={14} style={{ color: '#888888' }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: '#a0a0a0',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}>
                {t('Work Experience', 'Pengalaman Kerja')}
              </span>
              <div style={{ flex: 1, height: '1px', background: '#212121' }} />
            </div>
            {data.experience.map((exp, i) => (
              <TimelineItem
                key={i}
                item={exp}
                index={i}
                type="work"
                isLast={i === data.experience.length - 1}
              />
            ))}
          </div>

          {/* Education */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
              <FiBook size={14} style={{ color: '#888888' }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: '#a0a0a0',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}>
                {t('Education', 'Pendidikan')}
              </span>
              <div style={{ flex: 1, height: '1px', background: '#212121' }} />
            </div>
            {data.education.map((edu, i) => (
              <TimelineItem
                key={i}
                item={edu}
                index={i}
                type="edu"
                isLast={i === data.education.length - 1}
              />
            ))}
          </div>
        </div>

        {/* Organizations & Activities */}
        {data.activities && data.activities.length > 0 && (
          <div style={{ marginTop: 'clamp(48px, 7vw, 64px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
              <FiUsers size={14} style={{ color: '#888888' }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: '#a0a0a0',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}>
                {t('Organizations & Activities', 'Organisasi & Kegiatan')}
              </span>
              <div style={{ flex: 1, height: '1px', background: '#212121' }} />
            </div>
            {data.activities.map((act, i) => (
              <Reveal delay={i * 0.1}
                key={i}
                style={{ display: 'flex', gap: '18px', marginBottom: i === data.activities.length - 1 ? 0 : '28px' }}>
                <div style={{ flexShrink: 0 }}>
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    border: '1px solid #292929',
                    background: '#111111',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#888888',
                    flexShrink: 0,
                  }}>
                    <FiUsers size={13} />
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '4px',
                  }}>
                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                      <h3 style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '0.98rem',
                        fontWeight: 700,
                        color: '#ededed',
                        marginBottom: '2px',
                        letterSpacing: '-0.01em',
                        overflowWrap: 'break-word',
                      }}>
                        {act.title}
                      </h3>
                      <div style={{ fontSize: '0.84rem', color: '#909090', fontWeight: 500 }}>
                        {act.role}{act.org ? ` — ${act.org}` : ''}
                      </div>
                    </div>
                    <div className="exp-meta" style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.78rem',
                        color: '#808080',
                        letterSpacing: '0.04em',
                      }}>
                        {act.date}
                      </div>
                    </div>
                  </div>
                  <ul style={{
                    marginTop: '12px',
                    paddingLeft: '0',
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}>
                    {(act.points || []).map((pt, pi) => (
                      <li key={pi} style={{ display: 'flex', gap: '10px', fontSize: '0.94rem', color: '#9a9a9a', lineHeight: 1.75 }}>
                        <span style={{ color: '#808080', flexShrink: 0, marginTop: '3px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>—</span>
                        <span className="text-break">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .exp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
          gap: clamp(36px, 5vw, 64px);
        }
        /* The two columns are too narrow for a date beside the title, so it goes under it. */
        .exp-grid .exp-meta { text-align: left !important; flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 0 14px; }
        @media (max-width: 640px) {
          .exp-grid { gap: 36px; }
          .exp-meta { text-align: left !important; flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 0 10px; }
          .exp-meta > div { margin-bottom: 0 !important; }
        }
      `}</style>
    </section>
  );
}

