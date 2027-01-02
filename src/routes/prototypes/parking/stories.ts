import type { Story } from "../../stories";

/** Each story swaps in a handler set of `src/api/parking/` (see `index.tsx`). */
export const stories: Story[] = [
  {
    id: 1,
    name: "Default",
    description: "The spots load, and a change is saved.",
  },
  { id: 2, name: "Empty", description: "There are no spots yet." },
  { id: 3, name: "Load fails", description: "The spots can't be loaded." },
];
