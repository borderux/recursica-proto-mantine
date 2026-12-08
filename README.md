# recursica-proto-template

An app for designers to spin up quick, throwaway UI prototypes with AI
agents, built on the Recursica design system. Home (`/`) lists every
prototype in the project; each one lives at its own `/prototypes/<slug>`
page and can't affect any other.

## Publishing

Publishing is your choice; nothing is published unless you set it up.

- **On your own computer:** `npm run publish:local` builds the app and serves
  the built site at http://localhost:4173. Add `-- --host` to share it on your
  network.
- **On GitHub Pages:** set the repository variable `PUBLISH_TO_GITHUB_PAGES` to
  `true` (Settings → Secrets and variables → Actions → Variables), and turn on
  Pages once (Settings → Pages, source "Deploy from a branch" → `gh-pages`,
  after the first deploy creates that branch). Each push to `main` then
  publishes the app, and each pull request gets its own preview under
  `pr-preview/pr-<number>/`, linked in the PR description. This template's own
  site is at
  [https://borderux.github.io/recursica-proto-mantine](https://borderux.github.io/recursica-proto-mantine/).

## Using Theme Forge to update styles

You can publish new themes by creating pull requests directly from [https://forge.recursica.com](https://forge.recursica.com).
When GitHub Pages is on, your pull request gets a preview build where you can review your style changes.

## Switching the Recursica adapter

To swap the underlying UI library, just update the connected adapter in
`package.json` — everything else should keep working.

## Getting started

```bash
npm install
npm run dev
```

## Adding a prototype

See [docs/PROTOTYPE.md](./docs/PROTOTYPE.md) for the process — what to ask the designer about
data, APIs, and stories before building. Mechanically:

1. Create a folder: `src/routes/prototypes/<slug>/index.tsx`. `<slug>`
   becomes the URL — `demo` → `/prototypes/demo`.
2. Default-export your page component.
3. Optionally add a title/description shown on the Home card:
   ```tsx
   export const meta = { title: "My Prototype", description: "..." };
   ```

That's it — no other files to touch. Home and routing pick it up
automatically. See [src/routes/prototypes/demo/](./src/routes/prototypes/demo/) for an example.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full tooling/infra breakdown, and
[AGENT.md](./AGENT.md) for rules AI agents follow when working in this repo.
