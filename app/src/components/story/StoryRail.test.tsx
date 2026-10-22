import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import StoryRail from "./StoryRail";

afterEach(cleanup);

describe("StoryRail (flanking note columns)", () => {
  it("says no questions yet at scene 1 and renders no notes", () => {
    render(<StoryRail scene={1} />);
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

  it("deals the notes alternately so the two columns stay balanced", () => {
    render(<StoryRail scene={3} />);
    const [left, right] = screen.getAllByRole("complementary");
    // Q1, Q3, Q5 land on the left; Q2, Q4 on the right.
    expect(within(left as HTMLElement).getByText("Q1")).toBeInTheDocument();
    expect(within(left as HTMLElement).getByText("Q3")).toBeInTheDocument();
    expect(within(left as HTMLElement).getByText("Q5")).toBeInTheDocument();
    expect(within(right as HTMLElement).getByText("Q2")).toBeInTheDocument();
    expect(within(right as HTMLElement).getByText("Q4")).toBeInTheDocument();
    expect(within(right as HTMLElement).queryByText("Q1")).not.toBeInTheDocument();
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

  it("never leaks questions from later scenes", () => {
    render(<StoryRail scene={6} />);
    for (const id of ["Q9", "Q10", "Q11", "Q12", "Q13", "Q14"]) {
      expect(screen.queryByText(id)).not.toBeInTheDocument();
    }
  });

  it("never removes a note already revealed", () => {
    render(<StoryRail scene={6} />);
    for (const id of ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8"]) {
      expect(screen.getByText(id)).toBeInTheDocument();
    }
  });
});
