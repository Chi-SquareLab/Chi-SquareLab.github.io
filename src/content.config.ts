import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

const nonEmpty = z.string().trim().min(1);
const httpUrl = z.url({ protocol: /^https?$/ });

const publicPath = z.string().regex(/^\/(?![/\\])[^\s\\]*$/);
const sectionFragment = z.string().regex(/^#[a-z0-9]+(?:-[a-z0-9]+)*$/);
const workflowStep = z.object({ title: nonEmpty, detail: nonEmpty.optional(), formula: nonEmpty.optional() });
const showcaseContent = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('tool'), eyebrow: nonEmpty.optional(), badge: nonEmpty.optional(),
    input: workflowStep, method: workflowStep, output: workflowStep,
  }),
  z.object({ kind: z.literal('study'), question: nonEmpty, evidence: nonEmpty, interpretation: nonEmpty }),
]);

const modelLink = z.object({ label: nonEmpty, href: httpUrl });
const modelMetaSchema = z.object({
  domain: nonEmpty,
  tasks: z.array(nonEmpty).min(1),
  baseModel: nonEmpty,
  weights: z.union([httpUrl, z.array(modelLink).min(1)]).optional(),
  paper: z.union([httpUrl, modelLink]).optional(),
});

// Product pages and selected worked examples can introduce their research visually.
// Catalog-wide requirements for products (including
// valid memberships, collection-specific metadata, and an in-page walkthrough)
// are checked before each build by scripts/check-catalog.mjs.
export const collections = {
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: ({ image }) => z.object({
        showcase: showcaseContent.and(z.object({
          figure: z.object({ src: image(), alt: nonEmpty, caption: nonEmpty }).optional(),
        })).optional(),
        preview: z.object({
          question: nonEmpty,
          figure: z.object({ src: publicPath, alt: nonEmpty }).optional(),
        }).optional(),
        collections: z.array(z.string()).optional(),
        collectionSection: nonEmpty.optional(),
        delivery: z.array(z.string()).optional(),
        maintainer: z.string().optional(),
        source: z.string().optional(),
        sourceLabel: nonEmpty.optional(),
        resources: z.array(z.object({
          label: nonEmpty,
          href: z.union([httpUrl, sectionFragment, publicPath]),
        })).optional(),
        status: z.enum(['Preview', 'Released', 'Archived']).optional(),
        release: z.string().optional(),
        access: z.string().optional(),
        demo: z.boolean().optional(),
        model: modelMetaSchema.optional(),
      }),
    }),
  }),
};
