# AngularVoc

A browser-based vocabulary trainer. Vocabulary and progress stay in the browser's
local storage; JSON import/export transfers them between devices.

## Task tracking and commits

Track significant changes (features, bug fixes, dependency upgrades, and
substantial refactoring) in the project's [Notion task database](https://app.notion.com/p/42a107672ce6804dae99cb2c63d05032).
Before starting, find and reuse the relevant task or create one in that database.
Use its automatically assigned `TicktedId` as the task number; do not invent or
manually renumber tickets. Small follow-up changes can stay under the relevant
existing task rather than creating duplicate tasks.

Prefix every commit subject with `#{taskNo}` followed by a short description:

```text
#3 Upgrade dependencies and modernize tooling
```

A task can have multiple commits; reuse the same task-number prefix for each
commit. Keep each commit focused on its associated task. Record each significant
change as a concise bullet point in that Notion task, adding the commit hash or
link once committed. These bullets describe changes, not necessarily one bullet
per commit. Include the task number and Notion link in work summaries and pull
requests, and keep the task's scope, status, and validation results current. Distinguish local verification from
changes that have actually been committed, pushed, or deployed.

## Run locally

Use Node **26** (`.nvmrc`), or another version allowed by `package.json`.
Angular 22 supports Node 22.22.3+, 24.15.0+, and 26+ within its documented ranges.

```bash
cd "/Users/jean/Coding Projects/AngularVoc"
npm ci
npm start -- --open
```

Open http://localhost:4200/. Stop with Ctrl+C. `npm ci` is only needed after
cloning or dependency changes. No globally installed Angular CLI or
`--legacy-peer-deps` flag is required. Commit `package-lock.json` with dependency
changes so clean installations use the tested versions.

## Checks

```bash
npm run lint
npm test
npm run build
npm run e2e
npm audit
```

Unit tests use Angular's Vitest runner. Browser tests use Playwright with the
installed Google Chrome on macOS, checking development and production builds
at desktop and mobile viewport sizes. They use isolated browser contexts and
never access your normal browser's saved vocabulary. In CI, install bundled
Chromium with `npx playwright install --with-deps chromium` and set `CI=true`.

`npm run e2e` builds the Pages bundle and starts temporary servers on ports 4201
and 4173. Tests cover vocabulary creation/editing/deletion, quiz progress,
persistence, CSV/JSON import, JSON export, deep-link refresh, and offline routing.
Screenshots/traces are written to ignored `test-results/`.

## GitHub Pages

The repository includes a tracked `docs/` publication. The build remains
compatible with **Deploy from a branch → master → /docs** in GitHub Settings →
Pages. Confirm those settings before publishing; the local checkout cannot prove
the live Pages configuration.

Build and preview without changing the tracked publication:

```bash
npm run build:pages
npm run preview:pages
```

Open http://127.0.0.1:4173/AngularVoc/. The static preview deliberately returns
the generated `404.html` for deep links, matching branch-based GitHub Pages.
Its 404 HTTP status is expected, while Angular renders the requested route.

To prepare the tracked publication for a future commit/push:

```bash
npm run prepare:docs
git diff --stat
```

This replaces only generated `docs/` files. It does **not** push or deploy.
Review and commit source, lockfile, and generated publication together, then
push to the configured Pages branch when ready. The published URL is
https://juanmigueldiaz.github.io/AngularVoc/.

The Pages build uses `/AngularVoc/` as its base path, generates `404.html` and
`.nojekyll`, and keeps the PWA manifest and service-worker URLs within that
subdirectory. Existing clean URLs and the `quizItems` local-storage format are
preserved. Preview and development run on different origins, so their saved
vocabulary is separate. Service workers may serve an older cached build until
the new version is installed and the page is reopened.

## Dependency modernization (December 2, 2026)

Tracked as [#3 — Update dependencies](https://app.notion.com/p/42a107672ce6806ebf6ad231b1b6958e).

Versions were checked against npm's stable release tags and Angular's peer
requirements. Angular framework 22.3.2 and CLI/build 22.3.0 are the current stable
releases found during this upgrade. TypeScript stays on **6.0.3** because Angular
22 requires `>=6.0 <6.1`; TypeScript 7 is intentionally not installed.

| Previous dependency/tool | Decision |
| --- | --- |
| Angular 17 / Webpack builder | Angular 22 and the current application builder; migrated templates to built-in control flow and retained the app's eager, zone-based change detection. |
| TSLint / Codelyzer | Replaced with ESLint, typescript-eslint, and the Angular template parser. TSLint is deprecated. Existing typing/style choices remain outside this upgrade. |
| Protractor | Replaced with Playwright. Protractor reached end of life in August 2023. |
| Karma / Jasmine / legacy coverage tools | Replaced with Angular's Vitest runner and jsdom; migrated the existing smoke tests. |
| AOS | Replaced the few fade effects with IntersectionObserver/CSS and reduced-motion support. The latest stable AOS package was still 2.3.4, published in 2018. |
| ngx-papaparse | Removed the Angular wrapper; use current Papa Parse directly. Its removal does not assert that the wrapper is abandoned. |
| Tailwind / PostCSS / Autoprefixer | Removed: templates use custom CSS, with no Tailwind utilities or `@apply` rules. |
| core-js, Angular animations, PWA schematics, platform-browser-dynamic, npm-check-updates, old test helpers | Removed unused runtime dependencies and obsolete tooling. Production service-worker support remains. |
| RxJS / tslib / Zone.js | Updated to current compatible releases. |

Sources: [Angular compatibility](https://angular.dev/reference/versions),
[Angular 22 changes](https://blog.angular.dev/announcing-angular-v22-c52bb83a4664),
[Angular testing](https://angular.dev/guide/testing),
[Protractor end-of-life notice](https://github.com/angular/protractor),
[TSLint deprecation](https://github.com/palantir/tslint/issues/4534),
[Papa Parse](https://github.com/mholt/PapaParse), and
[AOS releases](https://github.com/michalsnik/aos/releases).
