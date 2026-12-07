export const COURSE_CATEGORIES = [
  'Web Development',
  'Computer Science',
  'Data Science',
  'Software Engineering',
  'Database Systems',
  'UI/UX Design',
  'Cybersecurity',
];

/**
 * Masks email PII before rendering student lists in UI labels.
 */
export function maskEmail(email) {
  if (!email || !email.includes('@')) return '—';
  const [localPart, domain] = email.split('@');
  const visible = localPart.slice(0, 2);
  return `${visible}***@${domain}`;
}
