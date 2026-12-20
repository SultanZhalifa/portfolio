import { FiArrowUpRight } from 'react-icons/fi';
import Reveal from './Reveal';
import { data } from '../data';
import { t } from '../lib/lang';

export default function Certifications() {

  return (
    <section
      id="certifications"
      aria-label={t('Certifications', 'Sertifikat')}
      className="section"
      style={{
        borderTop: '1px solid #212121',
        borderBottom: '1px solid #212121',
        background: '#0d0d0d',
        zIndex: 1,
        position: 'relative',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <Reveal>
          <h2 className="section-title">{t('Certifications', 'Sertifikat')}</h2>
          <p className="section-sub">{t('Courses and certificates I have finished.', 'Kursus dan sertifikat yang sudah saya selesaikan.')}</p>
        </Reveal>

        {/* Credentials Table / List */}
        <div style={{ borderTop: '1px solid #212121' }}>
          {data.certifications.map((cert, i) => (
            <Reveal delay={i * 0.06}
              key={i}
              className="cert-row">
              {/* Issuer + Date Column */}
              <div className="cert-left">
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.94rem',
                  fontWeight: 700,
                  color: '#ededed',
                  letterSpacing: '-0.01em',
                  marginBottom: '4px',
                }}>
                  {cert.issuer}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: '#808080',
                  letterSpacing: '0.06em',
                }}>
                  {cert.date}
                </div>
              </div>

              {/* Items, inline so 17 certificates don't take a whole screen */}
              <ul className="cert-right">
                {cert.items.map((item) => {
                  // An item is a name, or { name, url } when the certificate has a public verification page.
                  const { name, url } = typeof item === 'string' ? { name: item } : item;
                  return (
                    <li key={name} className="cert-item">
                      {url ? (
                        <a href={url} target="_blank" rel="noreferrer" className="cert-link" aria-label={t(`${name}: verify the certificate`, `${name}: cek keaslian sertifikat`)}>
                          {name} <FiArrowUpRight size={11} aria-hidden="true" />
                        </a>
                      ) : name}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`
        .cert-link {
          color: inherit;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .cert-link:hover { color: #ffffff; text-decoration: underline; text-underline-offset: 3px; }
        .cert-row {
          display: flex;
          align-items: flex-start;
          gap: clamp(24px, 4vw, 40px);
          padding: clamp(18px, 2.5vw, 26px) 0;
          border-bottom: 1px solid #1c1c1c;
          transition: background 0.2s ease;
        }
        .cert-row:hover {
          background: rgba(255, 255, 255, 0.015);
        }
        .cert-left {
          min-width: 220px;
          flex-shrink: 0;
          padding-top: 2px;
        }
        .cert-right {
          flex: 1;
          min-width: 0;
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .cert-item {
          font-size: 0.84rem;
          color: #b0b0b0;
          line-height: 1.4;
          padding: 5px 10px;
          border: 1px solid #272727;
          border-radius: 6px;
          background: #111111;
        }
        @media (max-width: 680px) {
          .cert-row {
            flex-direction: column;
            gap: 12px;
            padding: 18px 0;
          }
          .cert-left {
            min-width: unset;
          }
        }
        @media (max-width: 360px) {
          .cert-row {
            padding: 14px 0;
            gap: 10px;
          }
        }
      `}</style>
    </section>
  );
}

