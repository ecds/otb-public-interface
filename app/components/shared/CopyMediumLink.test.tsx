import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import CopyMediumLink from "./CopyMediumLink";

const uuid = "bb4df2e7-9868-45f1-a831-9aa355fdf987";

describe("CopyMediumLink", () => {
  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("copies the page address with ?image= and the given value", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    window.history.replaceState({}, "", "/wilkes-county-tour");
    const { protocol, host } = window.location;

    render(
      <CopyMediumLink
        medium={{ filename: undefined, id: uuid }}
        path="wilkes-county-tour"
      />,
    );
    await user.click(await screen.findByRole("button", { name: /Copy Link/ }));

    expect(writeText).toHaveBeenCalledWith(
      `${protocol}//${host}/wilkes-county-tour?image=${uuid}`,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Link copied");
  });

  it("keeps using the filename for media that have one", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    window.history.replaceState({}, "", "/wilkes-county-tour");

    render(
      <CopyMediumLink
        medium={{ filename: "garden.jpg", id: 12 }}
        path="wilkes-county-tour"
      />,
    );
    await user.click(await screen.findByRole("button", { name: /Copy Link/ }));

    expect(writeText).toHaveBeenCalledWith(
      expect.stringMatching(/\/wilkes-county-tour\?image=garden\.jpg$/),
    );
  });

  it("renders nothing for a medium with neither a filename nor an id", () => {
    const { container } = render(
      <CopyMediumLink
        medium={{ filename: undefined }}
        path="wilkes-county-tour"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
