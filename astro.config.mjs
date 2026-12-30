import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import tailwind from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import productGroups from './src/data/collection-groups.json' with { type: 'json' };

export default defineConfig({
  site: 'https://chi-squarelab.github.io',
  output: 'static',
  markdown: { processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }) },
  vite: { plugins: [tailwind()] },
  integrations: [
    react(),
    starlight({
      title: 'Tabula',
      description: 'Research and tools for tabular models in statistics and science, from Chi-SquareLab.',
      favicon: '/assets/atlas.svg',
      pagination: false,
      customCss: ['katex/dist/katex.min.css', './src/styles/utilities.css', './src/styles/tabula.css'],
      components: {
        Header: './src/components/Header.astro',
        MarkdownContent: './src/components/DocContent.astro',
        Sidebar: './src/components/Sidebar.astro',
      },
      sidebar: [
        { slug: 'overview' },
        // Starlight resolves the module overview; Sidebar adds its projects from frontmatter.
        ...productGroups.map(({ label, slug }) => ({
          label, collapsed: true, items: [{ slug, label: 'Overview' }],
        })),
        { slug: 'playground' },
        {
          label: 'External Links',
          collapsed: true,
          items: [
            { label: 'TabPFN', link: 'https://github.com/PriorLabs/TabPFN' },
            { label: 'TabICL', link: 'https://github.com/soda-inria/tabicl' },
            { label: 'scikit-learn: cross-validation', link: 'https://scikit-learn.org/stable/modules/cross_validation.html' },
          ],
        },
      ],
    }),
  ],
});
