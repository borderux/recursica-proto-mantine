import type { Role } from "./roles";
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

/** The address of the landing page. It keeps the role used last, for the stories. */
export function startSearch(params: URLSearchParams): `?${string}` {
  const out = new URLSearchParams();
  const role = params.get("as");
  if (role) out.set("as", role);
  out.set("start", "1");
  return `?${out}`;
}

/** The address that opens the prototype as a role, in a story or as it normally is. */
export function openSearch(
  role: string | undefined,
  story?: Story,
): `?${string}` {
  const out = new URLSearchParams();
  if (role) out.set("as", role);
  if (story) out.set("story", String(story.id));
  // without either, the address would be the landing page's again
  if (out.size === 0) out.set("open", "1");
  return `?${out}`;
}

/**
 * The address that shows the open page as another role. A role that doesn't
 * have that page gets its own first page, in the same story.
 */
export function roleSearch(params: URLSearchParams, role: Role): `?${string}` {
  const out = new URLSearchParams(params);
  const screen = params.get("screen");
  if (screen && role.screens && !role.screens.includes(screen)) {
    for (const key of params.keys()) if (key !== "story") out.delete(key);
  }
  // a person the address names belongs to the role before
  out.delete("person");
  out.set("as", role.id);
  return `?${out}`;
}
