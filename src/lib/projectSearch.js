import { data } from '../data.js';

// Search over a project's text and tech tags; Projects and Skills both use it.
export const matchesQuery = (p, q) =>
  [p.title, p.subtitle, p.summary, p.result, p.role, p.context, ...p.tech]
    .filter(Boolean)
    .some(s => s.toLowerCase().includes(q));

// Skill names that are worded differently from the tech tags on projects.
const ALIASES = {
  'Gemini API': 'Gemini',
  'Claude API': 'Claude',
  'Android (MVVM, Room, Coroutines)': 'Room',
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Does a project use this skill? Whole words only, so "Java" doesn't match "JavaScript".
export const usesSkill = (project, skill) => {
  const re = new RegExp(`(^|[^a-z])${escape(ALIASES[skill] || skill)}([^a-z]|$)`, 'i');
  return project.tech.some(t => re.test(t));
};

export const projectsUsing = (skill) => data.projects.filter(p => usesSkill(p, skill));

// A skill chip asks the Projects section to show the projects that use it.
export const SHOW_PROJECTS_EVENT = 'show-projects-for';
export function showProjectsFor(skill) {
  window.dispatchEvent(new CustomEvent(SHOW_PROJECTS_EVENT, { detail: skill }));
  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
