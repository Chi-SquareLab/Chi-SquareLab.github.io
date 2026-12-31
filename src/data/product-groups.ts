import { getCollection } from 'astro:content';
import registry from './collection-groups.json';

type GroupLabel = { id: string; label: string };
const groups: Array<GroupLabel & { slug: string; showOverviewItem?: boolean; sections?: GroupLabel[] }> = registry;

/** The sidebar and Overview share product placement and ordering. */
export async function getProductGroups() {
  const products = await getCollection('docs', ({ id, data }) =>
    id.startsWith('products/') && (import.meta.env.MODE !== 'production' || !data.draft)
  );
  products.sort((a, b) =>
    (a.data.sidebar.order ?? Infinity) - (b.data.sidebar.order ?? Infinity)
    || a.data.title.localeCompare(b.data.title, 'en') || a.id.localeCompare(b.id)
  );

  return groups.map(({ id, label, slug, showOverviewItem = true, sections = [] }) => {
    const members = products
      .filter(({ data }) => data.collections?.includes(id))
      .map(product => ({
        ...product,
        label: product.data.sidebar.label ?? product.data.title,
        // A shared product has one page; the URL records which group the reader followed.
        href: (product.data.collections?.length ?? 0) > 1
          ? `/${product.id}/?group=${encodeURIComponent(id)}` : `/${product.id}/`,
      }));
    const branches = sections.map(section => ({
      ...section,
      products: members.filter(({ data }) => data.collectionSection === section.id),
    })).filter(section => section.products.length > 0);
    const standalone = members.filter(({ data }) => !branches.some(branch => branch.id === data.collectionSection));

    return { id, label, slug, showOverviewItem, href: `/${slug}/`, products: members, branches, standalone };
  });
}
