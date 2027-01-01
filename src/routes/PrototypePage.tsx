import { useSearchParams } from "react-router";
import type { Prototype } from "./prototypes";
import { PrototypeControl } from "./PrototypeControl";
import { RoleContext, roleIn, rolesOf } from "./roles";
import { StartPage } from "./StartPage";
import { isStart } from "./startAddress";

/** A prototype's page: its landing page first, then the prototype as a role. */
export function PrototypePage({ prototype }: { prototype: Prototype }) {
  const [params] = useSearchParams();
  if (isStart(params)) return <StartPage {...prototype} />;

  const { slug, Component } = prototype;
  const roles = rolesOf(slug);
  const role = roleIn(roles, params);
  return (
    <RoleContext.Provider value={role}>
      <Component />
      {/* a picture of a page shows the design alone */}
      {!params.has("picture") && <PrototypeControl roles={roles} role={role} />}
    </RoleContext.Provider>
  );
}
