import { FiGithub, FiArrowUpRight } from 'react-icons/fi';
import Reveal from './Reveal';
import { data } from '../data';
import { isId } from '../lib/lang';

// A plain pointer to the code. It used to list "recently updated" repos from the GitHub API,
// but bulk Dependabot pushes made every repo look updated "today", which said nothing.
const withSource = data.projects.filter(p => p.github);
const privateCount = data.projects.length - withSource.length;

export default function GitHubActivity() {
  return (
    <Reveal className="gh-note">
      <a href={data.github} target="_blank" rel="noreferrer" className="gh-plain-link">
        <FiGithub size={14} aria-hidden="true" /> github.com/SultanZhalifa <FiArrowUpRight size={12} aria-hidden="true" />
      </a>
      <p className="gh-note-text">
        {isId
          ? `Kode ${withSource.length} dari ${data.projects.length} proyek ini terbuka untuk umum, dan link-nya ada di masing-masing kartu.${privateCount > 0 ? ` ${privateCount} lainnya ada di repo private.` : ''}`
          : `Source for ${withSource.length} of these ${data.projects.length} projects is public, each linked from its card.${privateCount > 0 ? ` The other ${privateCount} are in private repos.` : ''}`}
      </p>

      <style>{`
        .gh-note {
          margin-top: clamp(40px, 6vw, 56px);
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 8px 20px;
          padding-top: 20px;
          border-top: 1px solid #212121;
        }
        .gh-plain-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: var(--font-mono);
          font-size: 0.85rem;
          color: #c4c4c4;
          text-decoration: none;
          transition: color 0.2s;
        }
        .gh-plain-link:hover { color: #ededed; }
        .gh-note-text {
          font-size: 0.9rem;
          color: #a0a0a0;
        }
      `}</style>
    </Reveal>
  );
}
