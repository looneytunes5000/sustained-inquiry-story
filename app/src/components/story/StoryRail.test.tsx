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

  it("shows no RAISED or PARKED stamp — plain notes stay plain", () => {
    // Scene 4 has raised notes and a parked note; scene 5 adds the
    // prioritised stamp, so both cases are covered.
    const { rerender } = render(<StoryRail scene={4} />);
    expect(screen.queryByText(/^raised$/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^parked$/i)).not.toBeInTheDocument();

    rerender(<StoryRail scene={5} />);
    // A meaningful stamp still renders.
    expect(screen.getAllByText(/^prioritised$/i).length).toBeGreaterThan(0);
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

  it("strikes through an answered question and shows what settled it", () => {
    render(<StoryRail scene={8} />);
    const q3 = screen.getByText("Q3").closest("article")!;
    expect(q3).toHaveTextContent(/answered/i);
    expect(q3).toHaveTextContent(/bacteria/i);
    expect(within(q3).getByText("Safe from what?")).toHaveClass("line-through");
  });

  it("keeps an open question un-struck", () => {
    render(<StoryRail scene={14} />);
    const q14 = screen.getByText("Q14").closest("article")!;
    expect(q14).toHaveTextContent(/open/i);
    expect(within(q14).getByText(/would a sign showing test date/i)).not.toHaveClass(
      "line-through",
    );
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
