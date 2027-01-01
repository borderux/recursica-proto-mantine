import { Link as RouterLink, useSearchParams } from "react-router";
import { Container, Group, Link, Text } from "@recursica/adapter-mantine-v8";
import type { Prototype } from "./prototypes";
import { RoleContext, roleIn, rolesOf, type Role } from "./roles";
import { StartPage } from "./StartPage";
import { isStart, startSearch } from "./startAddress";

// The same left edge as the app below: the theme's own, and never less than 16
// pixels in all, for a theme that has none.
const EDGE =
  "max(0px, calc(16px - var(--recursica_brand_layer_0_properties_padding, 0px)))";

/**
 * The small control above a prototype, outside its design: as whom it's looked
 * at, and the way back to the landing page. It takes its own line, so it never
 * covers a part of the design.
 */
function BackToStart({ role }: { role: Role | undefined }) {
  const [params] = useSearchParams();
  return (
    <Container fluid px={EDGE} pt="xs" pb="lg">
      <Group gap="md" justify="space-between">
        <Text variant="caption">
          {role ? `Viewing as ${role.name}` : "Prototype"}
        </Text>
        <Link
          renderRoot={(props) => (
            <RouterLink to={startSearch(params)} {...props} />
          )}
        >
          Start page
        </Link>
      </Group>
    </Container>
  );
}

/** A prototype's page: its landing page first, then the prototype as a role. */
export function PrototypePage({ prototype }: { prototype: Prototype }) {
  const [params] = useSearchParams();
  if (isStart(params)) return <StartPage {...prototype} />;

  const { slug, Component } = prototype;
  const roles = rolesOf(slug);
  const role = roleIn(roles, params);
  return (
    <RoleContext.Provider value={role}>
      {/* a picture of a page shows the design alone */}
      {!params.has("picture") && (
        <BackToStart role={roles.length > 1 ? role : undefined} />
      )}
      <Component />
    </RoleContext.Provider>
  );
}
