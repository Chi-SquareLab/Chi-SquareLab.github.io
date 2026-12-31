import groups from '../data/collection-groups.json';

export const researchLinks = groups.map(({ label, slug }) => ({ label, href: `/${slug}/` }));
export const referenceLinks = [
  { label: 'Model Architecture', href: '/reference/model-architecture/' },
  { label: 'Reading List', href: '/reference/reading-list/' },
];
