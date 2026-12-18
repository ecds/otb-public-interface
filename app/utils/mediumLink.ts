import type { TTourMedium } from "~/types";

type Linkable = Pick<TTourMedium, "filename" | "id">;

// The value a link puts in ?image= to open this medium: its filename, or its
// id when it has none (Open Geographies media have a uuid but no filename).
// Undefined when it has neither, so the medium can't be linked.
export const mediumLinkKey = (medium: Linkable) =>
  medium.filename || (medium.id != null ? String(medium.id) : undefined);

// The index of the medium an ?image= value points to, or -1. A filename
// match wins, so links shared before ids were used keep opening the same
// medium.
export const findLinkedMedium = (media: Linkable[], image: string) => {
  const byFilename = media.findIndex((m) => m.filename === image);
  if (byFilename !== -1) return byFilename;
  return media.findIndex((m) => m.id != null && String(m.id) === image);
};
