import { useState, useRef, useCallback, useEffect } from 'react';
import Reveal from './Reveal';
import { FiSend, FiGithub, FiLinkedin, FiMail, FiCheck, FiCopy, FiFileText, FiLoader } from 'react-icons/fi';
import emailjs from '@emailjs/browser';
import { data } from '../data';
import { t } from '../lib/lang';

const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

// One message per browser per minute, so a stuck key or a quick script can't burn the
// free monthly quota. The public key is in the page, so this can't stop someone calling
// the EmailJS API directly; it only slows down repeat sends from one browser.
const RATE_LIMIT_ID = 'contact-form-last-sent';
const RATE_LIMIT_MS = 60_000;

// The SDK keeps the send time here. If the browser blocks storage, the form still sends
// and the limit just doesn't apply.
const limitStorage = {
  get: async (key) => { try { return localStorage.getItem(key); } catch { return null; } },
  set: async (key, value) => { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } },
  remove: async (key) => { try { localStorage.removeItem(key); } catch { /* storage blocked */ } },
};

// The phone number is left off the page on purpose (scrapers pick it up); it is in the CV.
// Location is in the intro text.
const contacts = [
  { Icon: FiMail,          label: 'Email',            value: data.email,                     href: `mailto:${data.email}`,                           copy: data.email },
  { Icon: FiLinkedin,      label: 'LinkedIn',         value: 'in/sultanzhalifunnasmusyaffa', href: data.linkedin },
  { Icon: FiGithub,        label: 'GitHub',           value: 'github.com/SultanZhalifa',     href: data.github },
];

export default function Contact() {
  const [form, setForm]       = useState({ name: '', email: '', message: '', website: '' });
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [copied, setCopied]   = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => { if (copyTimerRef.current) clearTimeout(copyTimerRef.current); };
  }, []);

  const copyToClipboard = useCallback((value, label) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(label);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(null), 2200);
    });
  }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    // The form is noValidate, so check here and say what's wrong instead of doing nothing.
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError(t('Please fill in your name, email and message.', 'Isi dulu nama, email, dan pesan kamu.'));
      return;
    }
    // The address becomes the Reply-To of the email, so a typo means I can't answer.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError(t("That email address doesn't look right. Please check it so I can reply.", 'Alamat email itu sepertinya salah. Cek lagi ya, supaya saya bisa membalas.'));
      return;
    }

    // Honeypot: real visitors never see or fill this field. Bots do.
    // Pretend it worked so they don't retry, but send nothing.
    if (form.website) {
      setSent(true);
      return;
    }

    setLoading(true);
    setError('');

    // Without EmailJS credentials nothing can be delivered. Say so,
    // instead of showing a fake "sent" screen and losing the message.
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      setError(t(`The form isn't set up right now, so your message was not sent. Please email me directly at ${data.email}.`, `Formulir ini sedang tidak aktif, jadi pesan kamu belum terkirim. Silakan email langsung ke ${data.email}.`));
      setLoading(false);
      return;
    }

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        { name: form.name.trim(), email: form.email.trim(), message: form.message.trim() },
        {
          publicKey: EMAILJS_PUBLIC_KEY,
          blockHeadless: true,
          limitRate: { id: RATE_LIMIT_ID, throttle: RATE_LIMIT_MS },
          storageProvider: limitStorage,
        },
      );
      setSent(true);
    } catch (err) {
      if (err?.status === 429) {
        setError(t(`You just sent a message. Please wait a minute before sending another, or email me directly at ${data.email}.`, `Kamu baru saja mengirim pesan. Tunggu satu menit sebelum mengirim lagi, atau email langsung ke ${data.email}.`));
      } else {
        // The SDK records the time before sending, so clear it: only a delivered message should count.
        await limitStorage.remove(RATE_LIMIT_ID);
        setError(t(`Your message was not sent. Please try again, or email me directly at ${data.email}.`, `Pesan kamu belum terkirim. Coba lagi, atau email langsung ke ${data.email}.`));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      aria-label={t('Contact', 'Kontak')}
      className="section"
      style={{
        borderTop: '1px solid #212121',
        background: '#0c0c0c',
        zIndex: 1,
        position: 'relative',
      }}
    >
      <div className="container">
        {/* Header */}
        <Reveal>
          <h2 className="section-title">{t('Contact', 'Kontak')}</h2>
          <p className="section-sub">{t('Open to internships (on-site, hybrid or remote), part-time work, and projects together. Full-time after I graduate (Dec 2027). Based in Kab. Bekasi, Jawa Barat (UTC+7).', 'Terbuka untuk magang (onsite, hybrid, atau remote), kerja paruh waktu, dan kolaborasi proyek. Full-time setelah saya lulus (Des 2027). Domisili Kab. Bekasi, Jawa Barat (WIB).')}</p>
        </Reveal>

        <div className="contact-grid">
          {/* Contact Direct Links Column */}
          <Reveal
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* CV downloads: English and Indonesian */}
            {[
              { href: '/Sultan_CV.pdf', label: 'Curriculum Vitae · EN', text: 'Download CV (English)', lang: 'en' },
              { href: '/Sultan_CV_ID.pdf', label: 'Curriculum Vitae · ID', text: 'Unduh CV (Bahasa Indonesia)', lang: 'id' },
            ].map(({ href, label, text, lang }) => (
              <a
                key={href}
                href={href}
                hrefLang={lang}
                target="_blank"
                rel="noreferrer"
                className="contact-item contact-item-link"
                style={{ borderColor: '#2b2b2b', background: '#121212' }}
              >
                <div className="contact-icon-box"><FiFileText size={14} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#808080', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</div>
                  <div lang={lang} style={{ fontSize: '0.85rem', color: '#ededed', fontWeight: 600 }}>{text}</div>
                </div>
              </a>
            ))}

            {/* Contacts list */}
            {contacts.map(({ Icon, label, value, href, copy }) => (
              <div key={label} style={{ position: 'relative' }}>
                {href ? (
                  <>
                    <a
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      id={`contact-${label.toLowerCase()}-link`}
                      className="contact-item contact-item-link"
                      style={copy ? { paddingRight: '48px' } : undefined}
                    >
                      <div className="contact-icon-box"><Icon size={14} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#808080', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</div>
                        <div style={{ fontSize: copy ? 'clamp(0.7rem, 3.1vw, 0.84rem)' : '0.84rem', color: '#b0b0b0', overflowWrap: 'break-word' }}>{value}</div>
                      </div>
                    </a>
                    {copy && (
                      <button
                        onClick={() => copyToClipboard(copy, label)}
                        title={t(`Copy ${label} to clipboard`, `Salin ${label}`)}
                        aria-label={t(`Copy ${label} to clipboard`, `Salin ${label}`)}
                        className="contact-copy-btn"
                        style={{ color: copied === label ? '#ededed' : '#a0a0a0' }}
                      >
                        {copied === label ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: '#ededed' }}>
                            <FiCheck size={13} />
                          </span>
                        ) : (
                          <FiCopy size={13} />
                        )}
                      </button>
                    )}
                  </>
                ) : (
                  <div className="contact-item">
                    <div className="contact-icon-box"><Icon size={14} /></div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#808080', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</div>
                      <div style={{ fontSize: '0.84rem', color: '#888888' }}>{value}</div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </Reveal>

          {/* Interactive Contact Form Column */}
          <Reveal delay={0.1}
            className="card contact-form-card">
            {sent ? (
              <div style={{ textAlign: 'center', padding: ' clamp(32px, 6vh, 48px) 0' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  border: '1px solid #3a3a3a',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  color: '#ededed',
                  background: '#191919',
                }}>
                  <FiCheck size={22} />
                </div>
                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  marginBottom: '8px',
                  color: '#ededed',
                }}>
                  {t('Message sent', 'Pesan terkirim')}
                </h3>
                <p style={{ color: '#888888', fontSize: '0.88rem', maxWidth: '320px', margin: '0 auto 24px', lineHeight: 1.6 }}>
                  {t("Thanks for writing. I'll reply as soon as I can.", 'Terima kasih sudah menulis. Saya akan balas secepatnya.')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', message: '', website: '' });
                  }}
                  className="btn btn-ghost"
                  style={{ padding: '8px 18px', fontSize: '0.78rem' }}
                >
                  {t('Send another message', 'Kirim pesan lain')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} id="contact-form" noValidate>
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="contact-name" style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: '#808080',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}>
                    {t('Your Name', 'Nama')}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t('Your name', 'Nama kamu')}
                    className="input-field"
                  />
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="contact-email" style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: '#808080',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}>
                    {t('Email Address', 'Alamat Email')}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={handleChange}
                    placeholder={t('your@email.com', 'kamu@email.com')}
                    className="input-field"
                  />
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label htmlFor="contact-message" style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: '#808080',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}>
                    {t('Message', 'Pesan')}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    maxLength={5000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder={t('Tell me about the role or project...', 'Ceritakan soal posisi atau proyeknya...')}
                    rows={5}
                    className="input-field"
                    style={{ resize: 'vertical', minHeight: '110px' }}
                  />
                </div>

                {/* Honeypot (hidden from people and screen readers) */}
                <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
                  <label htmlFor="contact-website">Leave this empty</label>
                  <input
                    id="contact-website"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                {error && (
                  <p role="alert" style={{ color: '#ff6b6b', fontSize: '0.8rem', marginBottom: '14px', fontFamily: 'var(--font-mono)', lineHeight: 1.5 }}>
                    {error}
                  </p>
                )}

                <button
                  id="contact-submit-btn"
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '12px 20px', fontSize: '0.88rem' }}
                  disabled={loading}
                >
                  {loading ? (
                    <><FiLoader className="animate-spin" size={15} /> <span>{t('Sending...', 'Mengirim...')}</span></>
                  ) : (
                    <><FiSend size={13} /> <span>{t('Send Message', 'Kirim Pesan')}</span></>
                  )}
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>

      <style>{`
        .contact-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
          gap: clamp(28px, 4.5vw, 48px);
          align-items: start;
        }
        .contact-form-card {
          padding: clamp(20px, 3.5vw, 36px);
        }
        .contact-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border: 1px solid #212121;
          border-radius: 10px;
          background: #0f0f0f;
          transition: border-color 0.2s, background 0.2s, transform 0.2s;
        }
        .contact-item-link {
          text-decoration: none;
          cursor: pointer;
        }
        .contact-item-link:hover {
          border-color: #383838;
          background: #161616;
          transform: translateY(-1px);
        }
        .contact-icon-box {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #292929;
          border-radius: 8px;
          color: #888888;
          flex-shrink: 0;
          background: #121212;
        }
        .contact-copy-btn {
          position: absolute;
          top: 50%;
          right: 12px;
          transform: translateY(-50%);
          background: #191919;
          border: 1px solid #2b2b2b;
          border-radius: 6px;
          cursor: pointer;
          padding: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .contact-copy-btn:hover {
          border-color: #4a4a4a;
          background: #212121;
        }

        @media (max-width: 480px) {
          .contact-item { padding: 12px 14px; }
        }
      `}</style>
    </section>
  );
}

