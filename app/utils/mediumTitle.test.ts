import { describe, expect, it } from "vitest";
import { mediumTitle } from "./mediumTitle";

describe("mediumTitle", () => {
  it.each(["garden-1.jpg", "garden-1"])(
    "is empty when the title is the filename: %s",
    (title) => {
      expect(mediumTitle({ title, filename: "garden-1.jpg" })).toBe("");
    },
  );

  it.each(["garden", "Garden gate", "Mid-century"])(
    "keeps a title that isn't the whole filename: %s",
    (title) => {
      expect(mediumTitle({ title, filename: "garden-1.jpg" })).toBe(title);
    },
  );

  it.each(["Fork-Chapel-4", "DSC_8268", "GAD56171", "garden.1-2.jpg"])(
    "without a filename, is empty for a title written like one: %s",
    (title) => {
      expect(mediumTitle({ title, filename: undefined })).toBe("");
    },
  );

  it.each(["Fork Chapel Methodist - 3D Tour", "Communion", "1936"])(
    "without a filename, keeps other titles: %s",
    (title) => {
      expect(mediumTitle({ title, filename: undefined })).toBe(title);
    },
  );

  it("is empty without a title", () => {
    expect(mediumTitle({ title: "", filename: undefined })).toBe("");
  });
});
