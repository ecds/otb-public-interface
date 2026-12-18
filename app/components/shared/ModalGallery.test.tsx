import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import Gallery from "./ModalGallery";
import type { TTourMedium } from "~/types";

const uuid = "bb4df2e7-9868-45f1-a831-9aa355fdf987";

const medium = (title: string, extra: Partial<TTourMedium>) =>
  ({
    title,
    caption: "",
    filename: undefined,
    files: {
      lqip: "",
      mobile: `https://example.org/${title}-m.jpg`,
      tablet: `https://example.org/${title}-t.jpg`,
      desktop: `https://example.org/${title}.jpg`,
      original: `https://example.org/${title}.jpg`,
    },
    ...extra,
  }) as TTourMedium;

const media = [
  medium("Garden", { filename: "garden.jpg", id: 12 }),
  medium("Sanctuary", { id: uuid }),
  medium("Bell", {}),
];

const open = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/wilkes-county-tour${search}`]}>
      <Gallery media={media} path="wilkes-county-tour" />
    </MemoryRouter>,
  );

describe("Gallery", () => {
  it("opens the viewer on the medium whose id is in ?image=", async () => {
    open(`?image=${uuid}`);
    const viewer = await screen.findByRole("dialog");
    expect(
      within(viewer).getByRole("heading", { name: "Sanctuary" }),
    ).toBeInTheDocument();
  });

  it("opens the viewer on the medium whose filename is in ?image=", async () => {
    open("?image=garden.jpg");
    const viewer = await screen.findByRole("dialog");
    expect(
      within(viewer).getByRole("heading", { name: "Garden" }),
    ).toBeInTheDocument();
  });

  it("stays closed when ?image= matches nothing", () => {
    open("?image=missing.jpg");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers Copy Link for media with a filename or an id, but not neither", async () => {
    open(`?image=${uuid}`);
    const viewer = await screen.findByRole("dialog");
    // One slide per medium; only the two that can be linked get the button.
    expect(
      await within(viewer).findAllByRole("button", { name: /Copy Link/ }),
    ).toHaveLength(2);
  });
});
