import { http, HttpResponse } from "msw";
import { noSpots, spots, type ParkingSpot } from "../../data/parking";
import { mockDelay } from "../delay";

/** What this mock API is for, shown by the API registry (`src/api/index.ts`). */
export const description =
  "Serves the Parking prototype's spots, and reserves or frees one.";

const DELAY_MS = 300;

/**
 * In-memory copy of the dataset. It outlives a change of the role, so a spot
 * reserved as one role is reserved for the other. It resets when the page
 * reloads.
 */
const store: ParkingSpot[] = spots.map((spot) => ({ ...spot }));

const change = http.patch("/api/parking/:id", async ({ params, request }) => {
  await mockDelay(DELAY_MS);
  const spot = store.find((x) => x.id === params.id);
  if (!spot) return HttpResponse.json({ error: "Not found" }, { status: 404 });
  const body = (await request.json()) as Pick<ParkingSpot, "reservedBy">;
  spot.reservedBy = body.reservedBy;
  return HttpResponse.json<ParkingSpot>(spot);
});

/** The default: the spots load, and a change is saved. */
export const handlers = [
  http.get("/api/parking", async () => {
    await mockDelay(DELAY_MS);
    return HttpResponse.json<ParkingSpot[]>(store);
  }),
  change,
];

/** The list comes back with no spots. */
export const emptyHandlers = [
  http.get("/api/parking", async () => {
    await mockDelay(DELAY_MS);
    return HttpResponse.json<ParkingSpot[]>(noSpots);
  }),
  change,
];

/** The list returns a 500. */
export const errorHandlers = [
  http.get("/api/parking", async () => {
    await mockDelay(DELAY_MS);
    return HttpResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }),
  change,
];
