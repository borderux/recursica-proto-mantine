import { useEffect, useState } from "react";

/** One built version of a prototype, as `versions.json` lists it. */
export interface Version {
  /** Its folder's name, such as `r2`. */
  version: string;
  /** What people call it: 2 is "Version 2". It stays when another version goes. */
  number?: number;
  /** When it was built, as an ISO date. */
  date?: string;
  /** What changed in it, a sentence or a page's name each. */
  changes: string[];
}

const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * The version this copy of the app was built as, and the folder that holds
 * every version: `/<slug>/<version>/` is Vite's base then. Undefined for an
 * app served any other way, such as the dev server.
 */
export function placeOf(
  slug: string,
  base: string = import.meta.env.BASE_URL,
): { version: string; folder: string } | undefined {
  const parts = base.split("/").filter(Boolean);
  const version = parts.at(-1);
  if (!version || !NAME.test(version) || parts.at(-2) !== slug)
    return undefined;
  return { version, folder: `/${parts.slice(0, -1).join("/")}/` };
}

/** The list in `versions.json`, newest first. Whatever it can't read is left out. */
export function readVersions(json: unknown): Version[] {
  const list = (json as { versions?: unknown } | null)?.versions;
  if (!Array.isArray(list)) return [];
  return list.flatMap((item: Partial<Version> | null): Version[] => {
    if (typeof item?.version !== "string" || !NAME.test(item.version)) {
      return [];
    }
    const { version, number, date, changes } = item;
    return [
      {
        version,
        ...(Number.isInteger(number) ? { number } : {}),
        ...(typeof date === "string" && !Number.isNaN(Date.parse(date))
          ? { date }
          : {}),
        changes: Array.isArray(changes)
          ? changes.filter((x): x is string => typeof x === "string")
          : [],
      },
    ];
  });
}

/**
 * Every version of a prototype, read when the page opens: a built version
 * can't know the ones that came after it. Without the list, only the version
 * shown.
 */
export function useVersions(slug: string): Version[] {
  const place = placeOf(slug);
  const only = place ? [{ version: place.version, changes: [] }] : [];
  const url = place && `${place.folder}versions.json`;
  const [listed, setListed] = useState<Version[]>([]);

  useEffect(() => {
    if (!url) return;
    const stop = new AbortController();
    fetch(url, { signal: stop.signal })
      .then((res) => (res.ok ? res.json() : undefined))
      .then((json) => setListed(readVersions(json)))
      // no list yet, or a server without one: the page does without
      .catch(() => {});
    return () => stop.abort();
  }, [url]);

  return listed.some((x) => x.version === place?.version) ? listed : only;
}
