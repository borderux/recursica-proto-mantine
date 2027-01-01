# Creating a new prototype

This is the process to follow — designer conversation first, then code —
when someone asks for a new prototype. For the file mechanics (what to
create, how routing/discovery works), see AGENT.md's "How to add a
prototype"; this document is about what to ask before writing any of it.

## 1. Name it

Ask for (or propose) a short, kebab-case name. It becomes both the
prototype's folder and its URL: `src/routes/prototypes/<name>/` →
`/prototypes/<name>`.

## 2. Understand the UX

Get the designer's description of what they're prototyping: the flow, the
screens/states involved, and what it needs to demonstrate.

## 3. Ask about data and APIs

Essential questions for every prototype — don't skip these:

- **What mock data does it need?** What shape, roughly how many records,
  which fields matter to the UX being shown.
- **What APIs (if any) does it call?** What each one returns on success.
- **Check what already exists before proposing something new.** List
  `src/data/` and `src/api/` (every entry exports a `description`, so this
  is quick) and reuse a dataset/API instead of duplicating a shape that's
  already there.
- **Mention related existing prototypes**, if any — worth a look before
  building something similar from scratch.

## 4. Ask about stories

Ask whether the designer wants to see this prototype in more than one
state — different data, or different API behavior (success, empty, error,
slow). If so, each state becomes a **story** — see below.

## 5. Ask about roles

Ask who uses it. Does a manager see or do something that others don't? Each
kind of user becomes a **role** — see below.

## 6. Build it

Create `src/routes/prototypes/<name>/index.tsx` per AGENT.md's mechanical
steps, using the data/API entries from step 3, the stories from step 4 and the
roles from step 5.

## The landing page

`/prototypes/<name>` opens the landing page first. It shows:

- the title and description from `meta`,
- **View as**: a button for each role, with a line about what it can do,
- **Versions**: the newest first, each with its date and what changed,
- **Stories**: a link each. It opens the prototype as the role used last, or as
  the first one.

Each part with nothing to show is left out. The roles and the stories open in a
new tab, and each new tab starts with fresh made-up data. Another version opens
in the same tab, since it leads to its own landing page.

### The control on top of a prototype

Inside a prototype, one small dark control stands at the top, in the center. It
says as whom the prototype is looked at, such as "Manager view", or "Prototype"
when there are no roles. Its menu switches to another role in the same tab,
leads back to the landing page, or hides the control until the page is loaded
again. It takes no room from the design, and nothing of the theme reaches it.

### Roles

`src/routes/prototypes/<name>/roles.ts` exports `roles: Role[]` (`Role` from
`src/routes/roles.ts`):

```ts
import type { Role } from "../../roles";

export const roles: Role[] = [
  { id: "employee", name: "Employee", can: "Can reserve a free spot." },
  { id: "manager", name: "Manager", can: "Can free a reserved spot." },
];
```

The prototype reads the chosen one with `usePrototypeRole()` and decides what
it sees. Made-up data that changed stays when the role changes. A reload starts
it fresh.

When `?screen=` names the pages and a role doesn't have all of them, give it
`screens`, the names it can open. Whoever switches to it from another page gets
its first page then.

### Addresses

- `/prototypes/<name>` — the landing page. `?start` shows it too, and keeps
  the role used last.
- `?as=manager&story=2` — the prototype as that role, in that story. A page's
  own params, such as `&screen=waiting-list`, go with it.
- Any other param opens the prototype as well, as the first role.
- `&picture` leaves the control out, for a picture of the design alone.

### Versions

A server that keeps several built versions serves each at
`/<name>/<version>/`, which is Vite's `--base`, and the list at
`/<name>/versions.json`:

```json
{
  "versions": [
    {
      "version": "r1",
      "number": 2,
      "date": "2027-01-01T10:00:00Z",
      "changes": ["Menu: new"]
    }
  ]
}
```

The newest comes first. `number` is what the page calls it, "Version 2". It has
to stay when another version is removed. The page reads the list when it opens, since a built
version can't know the later ones. Without a list it shows only its own
version, and on the dev server none.

See `src/routes/prototypes/parking/` for a complete, working example.

## Stories

A **story** is a named, numbered variant of a prototype: it selects which
mock data and/or which mock API behavior the prototype uses while
rendering — the success case, an empty result, an API error, a different
dataset entirely. Stories let a designer flip between "what does this look
like with data", "what does this look like empty", "what does this look
like when the API fails", without a separate prototype for each.

### Structure

A prototype that has stories adds one file to its own folder:

```
src/routes/prototypes/<name>/
  index.tsx   # page component
  stories.ts  # this prototype's story definitions
```

`stories.ts` exports a `stories: Story[]` array (`Story` from
`src/routes/stories.ts`), each entry with:

- `id` — a number; this is what `?story=<id>` switches on.
- `name` — short label shown in the story picker.
- `description` — from the designer, in plain language: what this story
  does differently (which data, which API behavior).

```ts
import type { Story } from "../../stories";

export const stories: Story[] = [
  { id: 1, name: "Default", description: "Loads normally with sample data." },
  { id: 2, name: "Empty", description: "No records — shows the empty state." },
  { id: 3, name: "API error", description: "The API call fails with a 500." },
];
```

The prototype's `index.tsx` passes these to `<Prototype stories={stories}>`
(`src/routes/Prototype.tsx`), which every prototype's page wraps its
content in, and reads the active one from inside with
`usePrototypeStories()` (`src/routes/stories.ts`). The prototype itself
decides what each story number actually does — which dataset, which
handler set — the same way it already owns everything else about its own
page.

A prototype with no stories still wraps its content in `<Prototype>` (just
without a `stories` prop) — that's what makes the picker panel open via
`?story`/`?stories` for every prototype, not only ones that define stories.

### URL convention

- `?story=1` — selects story `1` directly. Always numeric, so a specific
  story is a plain, shareable link.
- `?story` (no value) or `?stories` (any value, or none) — opens the story
  picker panel instead of selecting a story.
- No `story` param in an address that opens the prototype, or one that doesn't match a known id — falls back to
  the first story in the array.

### The picker panel

`StoriesPanel` slides out from the right, listing every story by name and
description. Clicking one sets `?story=<id>`, closes the panel, and
re-renders the prototype in that story.

See `src/routes/prototypes/demo/` for a complete, working example (three
stories: default, a failed load, and a failed submit).
