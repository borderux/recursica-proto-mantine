import type { Story } from "./stories";

interface StoriesModule {
  stories?: Story[];
}

// A prototype without a stories.ts isn't in here: it has no stories.
const modules = import.meta.glob<StoriesModule>("./prototypes/*/stories.ts", {
  eager: true,
});

export const storiesOf = (slug: string): Story[] =>
  modules[`./prototypes/${slug}/stories.ts`]?.stories ?? [];

/**
 * Whether an address shows the prototype's landing page: the plain address, or
 * one with `?start`. Any other parameter, such as `?as=manager` or `?story=2`,
 * opens the prototype itself, so a link can name one exact view.
 */
export const isStart = (params: URLSearchParams): boolean =>
  params.size === 0 || params.has("start");

/** What the landing page keeps in the address: the role and the story. */
function kept(params: URLSearchParams): URLSearchParams {
  const out = new URLSearchParams();
  for (const name of ["as", "story"]) {
    const value = params.get(name);
    if (value) out.set(name, value);
  }
  return out;
}

/** The address of the landing page, with the role and the story as they are. */
export function startSearch(
  params: URLSearchParams,
  story?: Story,
): `?${string}` {
  const out = kept(params);
  if (story) out.set("story", String(story.id));
  out.set("start", "1");
  return `?${out}`;
}

/** The address that opens the prototype as a role, with a story. */
export function openSearch(
  role: string | undefined,
  story: Story | undefined,
): `?${string}` {
  const out = new URLSearchParams();
  if (role) out.set("as", role);
  if (story) out.set("story", String(story.id));
  // without either, the address would be the landing page's again
  if (out.size === 0) out.set("open", "1");
  return `?${out}`;
}
