// These retired category IDs still appear in both /collections/<id>/ URLs
// and the prototype's /#<id> and /#<id>/<section> bookmarks.
export const legacyCollectionIds: readonly string[] = ['domain', 'statistics', 'science'];
export const overviewPath = '/overview/';
export const quickstartPath = '/examples/quickstart/';
const architecturePath = '/reference/model-architecture/';

// Sections that moved off the site overview.
export const overviewRedirects = new Map([
  ['quickstart', quickstartPath],
  ['example', quickstartPath],
  ...['s0', 's1', 's2', 'sources'].map(id => [id, `${quickstartPath}#${id}`] as const),
  ['what-is-a-tfm', architecturePath],
  ['what-can-a-tfm-do', `${architecturePath}#read-the-prediction`],
  ['core-capabilities', `${architecturePath}#read-the-prediction`],
]);

// Content anchors from the Overview that previously lived at /.
const overviewAnchors = new Set([
  '_top',
  'research',
  'playground',
  'reference',
  'our-products',
  'collections',
  'research-stack',
  'tabula-directory-models',
  'tabula-directory-heuristic-properties',
  'tabula-directory-tasks',
  'tabula-directory-applications',
  'next-steps',
]);

const pages: Record<string, string> = {
  overview: overviewPath,
  architecture: architecturePath,
  references: '/reference/reading-list/',
};

export function legacyBookmarkTarget(route: string, section?: string): string | undefined {
  if (route === 'quickstart') {
    return section ? `${quickstartPath}#${encodeURIComponent(section)}` : quickstartPath;
  }
  const moved = overviewRedirects.get(route === 'overview' && section ? section : route);
  if (moved) return moved;
  if (legacyCollectionIds.includes(route)) {
    return section ? `/examples/${route}/#${encodeURIComponent(section)}` : `${overviewPath}#collections`;
  }
  if (!Object.hasOwn(pages, route)) return undefined;
  const path = pages[route];
  return section ? `${path}#${encodeURIComponent(section)}` : path;
}

/** Resolve old root bookmarks while leaving the welcome page's own anchors in place. */
export function welcomeBookmarkTarget(hash: string): string | undefined {
  if (!hash.startsWith('#')) return undefined;
  const [rawRoute, rawSection] = hash.slice(1).split('/', 2);
  try {
    const route = decodeURIComponent(rawRoute);
    const section = rawSection ? decodeURIComponent(rawSection) : undefined;
    if (!section && overviewAnchors.has(route)) return `${overviewPath}#${route}`;
    return legacyBookmarkTarget(route, section);
  } catch {
    return undefined;
  }
}
