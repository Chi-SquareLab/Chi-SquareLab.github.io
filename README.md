# Tabula

Tabula is the research platform of **Chi-SquareLab** ([GitHub](https://github.com/Chi-SquareLab/About-Us)), built with Astro, Starlight, and MDX. The lab homepage at `/` presents News, Research Vision, and Team. **Explore Tabula** opens `/overview/` with a site overview of Research, Playground, and Reference. The top navigation links to Overview, Research, Playground, and Reference. Each research module has its own overview, and every project has a **Walkthrough**.

To edit the welcome page or research news, add an article or product, or update a worked example and its notebook, follow the [website editing reference (繁體中文)](docs/code-map.md).

## Run locally

Use Node.js 22.23.4+ and npm. Python is only needed to run the downloadable demos or notebooks.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. To check the catalog, generate the production pages and preview the search index:

```sh
npm run build
npm run preview
```

## Current catalog

| Project | Module | Task |
| --- | --- | --- |
| [SurvTFM](src/content/docs/products/survtfm.mdx) | Models | Frozen 27.6M-parameter continuous-time tabular survival foundation model and local workspace. |
| [Neu](src/content/docs/products/neu.mdx) | Models | Compact looped Transformer for classification and quantile regression, with separate 500K checkpoints and CPU examples using the pip-installable `neu` package. |
| [Function Approximation](src/content/docs/products/nonparametric-function-approximation.mdx) | Properties | Compare function recovery with Gaussian, Cauchy, or no noise. |
| [Convergence](src/content/docs/products/point-prediction-convergence.mdx) | Properties | Compare finite-sample error rates and the sampling distribution of point predictions. |
| [Conditional Distributions](src/content/docs/products/conditional-distribution-recovery.mdx) | Properties | Compare conditional quantiles when the noise law changes with the features. |
| [Derivative Estimation](src/content/docs/products/function-slope-recovery.mdx) | Properties | Check whether accurate function estimates also recover local slopes. |
| [Variable Selection](src/content/docs/products/false-discovery-rate.mdx) | Tools | Compare empirical false discovery rates and power for variable selection. |
| [Response Distillation](src/content/docs/products/response-distillation.mdx) | Tools | Replace training labels with Kumo predictions and compare regression and classification results. |
| [Treatment Effect Estimation](src/content/docs/products/treatment-effect-estimation.mdx) | Tools | Compare six treatment effect estimators on synthetic, ACIC, and StatArena benchmarks. |
| [Zero-Inflated Outcomes](src/content/docs/products/zero-inflated-outcomes.mdx) | Tools | Predict whether a result is positive and how large it is when trial counts vary. |
| [Typhoon Forecasting](src/content/docs/products/typhoon-lab.mdx) | Scientific Applications | Replay archived typhoon forecasts to compare center errors, prediction region areas, and coverage before and after residual correction. |

In the sidebar, click a module name to open its overview or the adjacent arrow to toggle its projects. Test a direct project URL and reload: the module should open with the project highlighted. External Links starts collapsed. The separate **Playground** entry opens the interactive exercise at `/playground/`. Legacy collection links still lead to `/overview/#collections`. The [Iris quickstart](src/content/docs/reference/quickstart.mdx) now lives at `/examples/quickstart/`, linked from the Reading List and Model Architecture. Old `/quickstart/`, `/#quickstart`, and `/overview/#quickstart` links still work, including the old section IDs (`s0`, `s1`, `s2`, `sources`). The notebook is available at `/downloads/quickstart.ipynb`.

## Publish research news

The welcome page's **News** section reads [src/data/research-news.json](src/data/research-news.json). Append one object per verified update (`cta` defaults to “Read more”; `cover` is optional):

```json
{
  "date": "YYYY-MM-DD",
  "kind": "Paper",
  "title": "…",
  "summary": "…",
  "url": "https://…",
  "cover": {
    "src": "/assets/news/example.png",
    "alt": "…",
    "caption": "Fig. 1 · Overview",
    "fit": "contain"
  }
}
```

`date` is `YYYY-MM-DD`, `kind` is a short label such as `Paper`, `Code` or `Docs`, and `url` links to the paper, repository or docs page behind the update (an external `https://` URL or an internal path starting with `/`). The optional `cover` object lets each featured story supply its own image (`src` as a local path under `public/` or an `https://` URL, `alt` text, optional `caption`, and `fit`: `"cover"` default or `"contain"` for uncropped diagrams); omitting `cover` falls back to the default editorial graphic. Entries and local cover paths are validated and sorted newest-first at build time; the newest entry replaces the empty state shown while the array is empty. There is no news client or service — the list is rendered statically at build time.

## Author a product

1. Check the [product protocol](docs/product-protocol.md). Copy the [English template](docs/templates/product.mdx) to `src/content/docs/products/<stable-id>.mdx`. Keep the filename when updating the name or release.
2. Set `collections` to every applicable group ID from the [collection registry](src/data/collection-groups.json) (`models`, `heuristic-properties`, `tasks`, `applications`). Optionally set `collectionSection` to a registered subsection in one of those groups. Fill in the maintainer, source, release, delivery format and access terms. Use `sidebar.label` for a short navigation title and `sidebar.order` for display order. Add `preview.question` and, when available, `preview.figure` with a public path (`src`) and `alt` text.
3. In `## Walkthrough`, walk through access, a concrete input, the operation and its expected output. Run the example before submitting it. Link supplementary downloads from the same page.
4. Run `npm run check:catalog` to check membership against the registry, metadata, local source paths and walkthrough presence. Run `npm run build`, then check the rendered page and its entry under each listed group in the research directory, module overview, and sidebar.

To add a module, register `id`, `label`, and `slug` in [collection-groups.json](src/data/collection-groups.json). Create the corresponding MDX page under [research/](src/content/docs/research/) using [properties.mdx](src/content/docs/research/properties.mdx) as a template. The page description appears in the main directory. [ModuleProjects.astro](src/components/ModuleProjects.astro) and [Sidebar.astro](src/components/Sidebar.astro) read project membership from `collections` via [product-groups.ts](src/data/product-groups.ts).

## Where to make changes

| Location | Responsibility |
| --- | --- |
| [src/content/docs](src/content/docs/) | The site overview at `/overview/`, the four module overviews at `/research/{models,properties,tools,applications}/`, the Playground at `/playground/`, product pages, reference pages, and worked method examples — source files in `reference/`, still served at `/examples/<id>/` through an explicit `slug`. |
| [src/components](src/components/) | Navigation, sidebar, product directory, product details, the reusable worked-example markup, the Playground’s interactive pretraining comparison, and the welcome page's animation and news components in `welcome/`. |
| [src/content.config.ts](src/content.config.ts), [scripts/check-catalog.mjs](scripts/check-catalog.mjs) | Starlight metadata schema and cross-file catalog checks against the collection registry. |
| [src/data](src/data/), [src/pages](src/pages/) | The welcome page at `/`, collection registry and product grouping, structured mission content (`mission.json`), research news records (`research-news.json`), the shared source for the Quickstart and method examples with their downloadable Python notebooks, and redirects for legacy collection, Quickstart and old homepage bookmark addresses. |
| [public](public/), [src/styles](src/styles/) | Files served unchanged (including research figures and CSVs, diagrams, and the Chi-SquareLab mark), and site styles (the Starlight theme plus the standalone welcome page stylesheet). |

## Deploy to GitHub Pages

In **Settings → Pages → Build and deployment**, select **GitHub Actions** when switching from the old root-site deployment. The [Pages workflow](.github/workflows/pages.yml) builds on `main` and deploys **`dist/`** to [chi-squarelab.github.io](https://chi-squarelab.github.io/). No application server is required. Search runs against the Pagefind index created at build time. The [architecture notes](docs/architecture.md) describe the content boundaries; the [project charter](AGENTS.md) records provenance and maintenance decisions.
