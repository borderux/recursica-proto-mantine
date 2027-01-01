import { Link as RouterLink, useSearchParams } from "react-router";
import {
  Button,
  Container,
  Heading,
  Link,
  Stack,
  Text,
} from "@recursica/adapter-mantine-v8";
import type { Prototype } from "./prototypes";
import { rolesOf } from "./roles";
import { openSearch, startSearch, storiesOf } from "./startAddress";
import { placeOf, useVersions, type Version } from "./versions";

const day = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { dateStyle: "long" });

function VersionEntry({
  entry,
  isShown,
  isNewest,
  href,
}: {
  entry: Version;
  isShown: boolean;
  isNewest: boolean;
  href: string;
}) {
  const name = `Version ${entry.version}${isNewest ? " (newest)" : ""}`;
  return (
    <Stack gap={4}>
      {isShown ? (
        <Text>
          <strong>{name}, chosen</strong>
        </Text>
      ) : (
        <Link href={href}>{name}</Link>
      )}
      {entry.date && <Text variant="caption">{day(entry.date)}</Text>}
      {entry.changes.map((change) => (
        <Text key={change}>{change}</Text>
      ))}
    </Stack>
  );
}

/**
 * A prototype's landing page: what it is, whom it can be looked at as, its
 * versions and its stories. Each part without content is left out. Not a part
 * of the design. See `docs/PROTOTYPE.md`.
 */
export function StartPage({
  slug,
  title,
  description,
}: Pick<Prototype, "slug" | "title" | "description">) {
  const [params] = useSearchParams();
  const roles = rolesOf(slug);
  const stories = storiesOf(slug);
  const versions = useVersions(slug);
  const place = placeOf(slug);
  const story =
    stories.find((x) => String(x.id) === params.get("story")) ?? stories[0];

  return (
    <Container size="sm" py="xl">
      <Stack gap="xl">
        <Stack gap="xs">
          <Heading order={1}>{title}</Heading>
          {description && <Text>{description}</Text>}
        </Stack>

        {roles.length > 0 ? (
          <Stack gap="md">
            <Heading order={2}>View as</Heading>
            {roles.map((role) => (
              <Stack key={role.id} gap={4} align="flex-start">
                <Button
                  renderRoot={(props) => (
                    <RouterLink to={openSearch(role.id, story)} {...props} />
                  )}
                >
                  {role.name}
                </Button>
                <Text>
                  {role.can ?? "Nobody has decided what this role can do."}
                </Text>
              </Stack>
            ))}
          </Stack>
        ) : (
          <Stack align="flex-start">
            <Button
              renderRoot={(props) => (
                <RouterLink to={openSearch(undefined, story)} {...props} />
              )}
            >
              Open prototype
            </Button>
          </Stack>
        )}

        {versions.length > 0 && place && (
          <Stack gap="md">
            <Heading order={2}>Versions</Heading>
            {versions.map((entry, at) => (
              <VersionEntry
                key={entry.version}
                entry={entry}
                isShown={entry.version === place.version}
                isNewest={at === 0 && versions.length > 1}
                href={`${place.folder}${entry.version}/prototypes/${slug}${startSearch(params)}`}
              />
            ))}
          </Stack>
        )}

        {stories.length > 1 && (
          <Stack gap="md">
            <Stack gap={4}>
              <Heading order={2}>Stories</Heading>
              <Text>
                {roles.length > 0
                  ? "Choose a story first, then a role."
                  : "Choose a story, then open the prototype."}
              </Text>
            </Stack>
            {stories.map((x) => (
              <Stack key={x.id} gap={4} align="flex-start">
                <Button
                  variant={x === story ? "solid" : "outline"}
                  aria-pressed={x === story}
                  renderRoot={(props) => (
                    <RouterLink
                      to={startSearch(params, x)}
                      replace
                      preventScrollReset
                      {...props}
                    />
                  )}
                >
                  {x.name}
                </Button>
                <Text>{x.description}</Text>
              </Stack>
            ))}
          </Stack>
        )}

        <Text variant="caption">
          What you change stays when you switch roles. A reload or another
          version starts with fresh made-up data.
        </Text>
      </Stack>
    </Container>
  );
}
