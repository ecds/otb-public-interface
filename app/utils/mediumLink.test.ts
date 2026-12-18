import { describe, it, expect } from "vitest";
import { findLinkedMedium, mediumLinkKey } from "./mediumLink";

const uuid = "bb4df2e7-9868-45f1-a831-9aa355fdf987";

describe("mediumLinkKey", () => {
  it("uses the filename when there is one", () => {
    expect(mediumLinkKey({ filename: "garden.jpg", id: 12 })).toBe(
      "garden.jpg",
    );
  });

  it("uses the id when there is no filename", () => {
    expect(mediumLinkKey({ filename: undefined, id: uuid })).toBe(uuid);
  });

  it("is undefined when there is neither", () => {
    expect(mediumLinkKey({ filename: undefined })).toBeUndefined();
    expect(mediumLinkKey({ filename: "", id: null })).toBeUndefined();
  });
});

describe("findLinkedMedium", () => {
  const media = [
    { filename: "garden.jpg", id: 12 },
    { filename: undefined, id: uuid },
  ];

  it("finds a medium by its filename", () => {
    expect(findLinkedMedium(media, "garden.jpg")).toBe(0);
  });

  it("finds a medium by its id", () => {
    expect(findLinkedMedium(media, uuid)).toBe(1);
  });

  it("prefers a filename match to an id match", () => {
    expect(
      findLinkedMedium(
        [{ filename: undefined, id: 7 }, { filename: "7" }],
        "7",
      ),
    ).toBe(1);
  });

  it("is -1 when nothing matches", () => {
    expect(findLinkedMedium(media, "missing.jpg")).toBe(-1);
  });
});
