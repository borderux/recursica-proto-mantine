/** What this dataset is for, shown by the data registry (`src/data/index.ts`). */
export const description =
  "Parking spots of a made-up office, free or reserved — the dataset behind the Parking prototype, the example for roles.";

/** One parking spot. */
export interface ParkingSpot {
  /** Stable identifier, such as "spot-1". */
  id: string;
  /** What the sign at the spot says, such as "A1". */
  name: string;
  /** The level it's on. */
  level: string;
  /** Who reserved it. `null` while it's free. */
  reservedBy: string | null;
}

/** The good case: some free, one reserved. */
export const spots: ParkingSpot[] = [
  { id: "spot-1", name: "A1", level: "Level 1", reservedBy: null },
  { id: "spot-2", name: "A2", level: "Level 1", reservedBy: "Person A" },
  { id: "spot-3", name: "B1", level: "Level 2", reservedBy: null },
];

/** Bad data: no spots at all. */
export const noSpots: ParkingSpot[] = [];

/** Bad data: records that don't match the schema. */
export const malformedSpots: unknown[] = [{ id: 7 }, { name: null }];
