import { createContext, useContext } from "react";

/**
 * A person the prototype can be looked at as. A prototype lists its roles in
 * a colocated `roles.ts` and decides what each one sees — this file only owns
 * the URL convention (`?as=<id>`) and how a prototype reads the chosen role.
 */
export interface Role {
  /** Switched via `?as=<id>`, such as `manager`. */
  id: string;
  /** Shown on the landing page's button, such as "Manager". */
  name: string;
  /** One line about what this role can do. Leave it out when nobody has
   * decided it. */
  can?: string;
  /** The `?screen=` names this role can open, when some are for others only.
   * Whoever switches to it from another page gets its first page then. */
  screens?: string[];
}

interface RolesModule {
  roles?: Role[];
}

// A prototype without a roles.ts isn't in here: it has no roles.
const modules = import.meta.glob<RolesModule>("./prototypes/*/roles.ts", {
  eager: true,
});

/** The roles of a prototype, in the order its `roles.ts` lists them. */
export const rolesOf = (slug: string): Role[] =>
  modules[`./prototypes/${slug}/roles.ts`]?.roles ?? [];

/** The role `?as=<id>` names, or the first one when it names none. */
export const roleIn = (
  roles: Role[],
  params: URLSearchParams,
): Role | undefined =>
  roles.find((role) => role.id === params.get("as")) ?? roles[0];

export const RoleContext = createContext<Role | undefined>(undefined);

/**
 * The role a prototype is looked at as. `undefined` when the prototype has no
 * roles. Call it from anywhere inside a prototype to decide which menu items,
 * pages and buttons to show.
 */
export const usePrototypeRole = (): Role | undefined => useContext(RoleContext);
