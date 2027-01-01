import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  Button,
  Container,
  Group,
  Heading,
  Stack,
  Table,
  Text,
} from "@recursica/adapter-mantine-v8";
import type { PrototypeMeta } from "..";
import { emptyHandlers, errorHandlers, handlers } from "../../../api/parking";
import { worker } from "../../../api/worker";
import type { ParkingSpot } from "../../../data/parking";
import { Prototype } from "../../Prototype";
import { usePrototypeRole } from "../../roles";
import { usePrototypeStories } from "../../stories";
import { stories } from "./stories";

export const meta: PrototypeMeta = {
  title: "Parking",
  description:
    "Employees reserve a parking spot at the office, and a manager keeps the overview.",
};

const HANDLERS_BY_STORY: Record<number, typeof handlers> = {
  1: handlers,
  2: emptyHandlers,
  3: errorHandlers,
};

/** Who the employee is in the made-up data. */
const ME = "Person B";

type Loaded =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ok"; spots: ParkingSpot[] };

function Spots({ isManager }: { isManager: boolean }) {
  const { activeStory } = usePrototypeStories();
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  // counts the saved changes, so that each one loads the list again
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    if (!activeStory) return;
    let isGone = false;
    worker.use(...HANDLERS_BY_STORY[activeStory.id]);
    fetch("/api/parking")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ParkingSpot[]>;
      })
      .then((spots) => !isGone && setLoaded({ status: "ok", spots }))
      .catch(() => !isGone && setLoaded({ status: "error" }));
    return () => {
      isGone = true;
      worker.resetHandlers();
    };
  }, [activeStory, saved]);

  const set = (id: string, reservedBy: string | null) =>
    fetch(`/api/parking/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reservedBy }),
    }).then(() => setSaved((n) => n + 1));

  if (loaded.status === "loading") return <Text>Loading the spots.</Text>;
  if (loaded.status === "error") {
    return <Text role="alert">The spots couldn&apos;t be loaded.</Text>;
  }
  if (loaded.spots.length === 0) return <Text>There are no spots yet.</Text>;
  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th sorted="asc">Spot</Table.Th>
          <Table.Th>Level</Table.Th>
          <Table.Th>{isManager ? "Reserved by" : "Status"}</Table.Th>
          <Table.Th>Action</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {loaded.spots.map(({ id, name, level, reservedBy }) => (
          <Table.Tr key={id}>
            <Table.Td>{name}</Table.Td>
            <Table.Td>{level}</Table.Td>
            <Table.Td>
              {isManager
                ? (reservedBy ?? "Free")
                : reservedBy === ME
                  ? "Reserved by you"
                  : reservedBy
                    ? "Reserved"
                    : "Free"}
            </Table.Td>
            <Table.Td>
              {isManager && reservedBy && (
                <Button variant="outline" onClick={() => set(id, null)}>
                  Free spot
                </Button>
              )}
              {!isManager && !reservedBy && (
                <Button variant="outline" onClick={() => set(id, ME)}>
                  Reserve spot
                </Button>
              )}
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}

function ParkingContent() {
  const role = usePrototypeRole();
  const isManager = role?.id === "manager";
  const [params, setSearchParams] = useSearchParams();
  // only a manager has the waiting list, also when the address names it
  const isWaitingList = isManager && params.get("screen") === "waiting-list";

  const open = (screen: string) =>
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("screen", screen);
      return next;
    });

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        {isManager && (
          <Group gap="md" role="navigation" aria-label="Main">
            <Button
              variant="text"
              aria-current={isWaitingList ? undefined : "page"}
              onClick={() => open("spots")}
            >
              Spots
            </Button>
            <Button
              variant="text"
              aria-current={isWaitingList ? "page" : undefined}
              onClick={() => open("waiting-list")}
            >
              Waiting list
            </Button>
          </Group>
        )}
        <Heading order={1}>{isWaitingList ? "Waiting list" : "Spots"}</Heading>
        {isWaitingList ? (
          <Text>Nobody is waiting for a spot.</Text>
        ) : (
          <Spots isManager={isManager} />
        )}
      </Stack>
    </Container>
  );
}

function ParkingPrototype() {
  return (
    <Prototype stories={stories}>
      <ParkingContent />
    </Prototype>
  );
}

export default ParkingPrototype;
