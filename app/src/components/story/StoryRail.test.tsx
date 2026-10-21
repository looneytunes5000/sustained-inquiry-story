import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import StoryRail from "./StoryRail";

// vitest runs without globals, so RTL's auto-cleanup never registers
beforeEach(() => {
  cleanup();
});

describe("StoryRail", () => {
  it("says no questions yet at scene 1, with the big question pinned", () => {
    render(<StoryRail scene={1} />);
    expect(screen.getByText(/design a way to help a parent decide/i)).toBeInTheDocument();
    expect(screen.getByText(/no questions raised yet/i)).toBeInTheDocument();
    expect(screen.queryByText("Q1")).not.toBeInTheDocument();
  });

  it("lists Q1–Q5 at scene 3", () => {
    render(<StoryRail scene={3} />);
    for (const id of ["Q1", "Q2", "Q3", "Q4", "Q5"]) {
      expect(screen.getByText(id)).toBeInTheDocument();
    }
    expect(screen.queryByText("Q6")).not.toBeInTheDocument();
  });

  it("shows the reframed wording under the original number", () => {
    render(<StoryRail scene={4} />);
    expect(
      screen.getByText(/what hours are lifeguards on duty, and on which days\?/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/reframed/i).length).toBeGreaterThan(0);
  });

  it("shows lineage for questions born from another", () => {
    render(<StoryRail scene={4} />);
    expect(screen.getByText(/from Q1/i)).toBeInTheDocument();
    expect(screen.getByText(/from Q5/i)).toBeInTheDocument();
  });

  it("adds the unnumbered parked notes only from scene 5", () => {
    const { rerender } = render(<StoryRail scene={4} />);
    expect(screen.queryByText("costs?")).not.toBeInTheDocument();
    rerender(<StoryRail scene={5} />);
    expect(screen.getByText("costs?")).toBeInTheDocument();
    expect(screen.getByText("branding vs. facts")).toBeInTheDocument();
  });

  it("marks Q4 parked at scene 5", () => {
    render(<StoryRail scene={5} />);
    const q4 = screen.getByText("Q4").closest("article")!;
    expect(q4).toHaveTextContent(/parked/i);
  });

  it("never leaks questions from later scenes", () => {
    render(<StoryRail scene={6} />);
    for (const id of ["Q9", "Q10", "Q11", "Q12", "Q13", "Q14"]) {
      expect(screen.queryByText(id)).not.toBeInTheDocument();
    }
  });
});
