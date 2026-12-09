import { getCollection } from 'astro:content';
import registry from './collection-groups.json';

type GroupLabel = { id: string; label: string };
const groups: Array<GroupLabel & { sections?: GroupLabel[] }> = registry;

/** The sidebar and Overview share product placement and ordering. */
export async function getProductGroups() {
  const products = await getCollection('docs', ({ id, data }) =>
    id.startsWith('products/') && (import.meta.env.MODE !== 'production' || !data.draft)
  );
  products.sort((a, b) => a.data.title.localeCompare(b.data.title, 'en') || a.id.localeCompare(b.id));

  return groups.map(({ id, label, sections = [] }) => {
    const members = products
      .filter(({ data }) => data.collections?.includes(id))
      .map(product => ({
        ...product,
        // A shared product has one page; the URL records which group the reader followed.
        href: `/${product.id}/` + ((product.data.collections?.length ?? 0) > 1
          ? `?group=${encodeURIComponent(id)}` : ''),
      }));
    const branches = sections.map(section => ({
      ...section,
      products: members.filter(({ data }) => data.collectionSection === section.id),
    })).filter(section => section.products.length > 0);
    const standalone = members.filter(({ data }) => !branches.some(branch => branch.id === data.collectionSection));

    return { id, label, products: members, branches, standalone };
  });
}
