import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import TourCard from "./TourCard";
import type { TTour } from "~/types";

const showCard = (times: Partial<TTour>) =>
  render(
    <MemoryRouter>
      <TourCard
        tour={
          {
            title: "Wilkes County Tour",
            slug: "wilkes-county-tour",
            stop_count: 7,
            published: true,
            mode: { title: "DRIVING" },
            ...times,
          } as TTour
        }
      />
    </MemoryRouter>,
  );

describe("TourCard", () => {
  it("shows the travel and reading times", () => {
    showCard({
      travel_duration: "About 1 hour driving",
      read_duration: "10 minutes reading",
    });
    expect(screen.getByText("About 1 hour driving")).toBeTruthy();
    expect(screen.getByText("10 minutes reading")).toBeTruthy();
  });

  it("leaves out a time the API doesn't have", () => {
    showCard({
      travel_duration: " driving",
      read_duration: "10 minutes reading",
    });
    expect(screen.queryByText(/driving/)).toBeNull();
    expect(screen.getByText("10 minutes reading")).toBeTruthy();
  });
});
