import type { Role } from "../../roles";

/** Whom this prototype can be looked at as (see `index.tsx` for what each one sees). */
export const roles: Role[] = [
  {
    id: "employee",
    name: "Employee",
    can: "Can reserve a free spot. Can't see who reserved the others.",
    screens: ["spots"],
  },
  {
    id: "manager",
    name: "Manager",
    can: "Can see who reserved a spot, free it, and open the waiting list.",
  },
];
