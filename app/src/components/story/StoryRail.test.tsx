import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import StoryRail from "./StoryRail";

afterEach(cleanup);

describe("StoryRail (Driving Question Board)", () => {
  it("says nothing is on the board at scene 1 and renders no notes", () => {
    render(<StoryRail scene={1} />);
    expect(screen.getByText(/nothing on the board yet/i)).toBeInTheDocument();
    expect(screen.queryByText("Q1")).not.toBeInTheDocument();
    expect(screen.getByText("0 questions")).toBeInTheDocument();
  });

  it("lists the ten QFT questions at scene 2", () => {
    render(<StoryRail scene={2} />);
    for (let n = 1; n <= 10; n++) {
      expect(screen.getByText(`Q${n}`)).toBeInTheDocument();
    }
    expect(screen.queryByText("Q11")).not.toBeInTheDocument();
    expect(screen.getByText("10 questions")).toBeInTheDocument();
  });

  it("shows no RAISED or PARKED stamp — plain notes stay plain", () => {
    render(<StoryRail scene={2} />);
    expect(screen.queryByText(/^raised$/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^parked$/i)).not.toBeInTheDocument();
    // Meaningful stamps still render.
    expect(screen.getAllByText(/^prioritised$/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^reframed$/i).length).toBeGreaterThan(0);
  });

  it("has no pinned block before the questions are chosen", () => {
    render(<StoryRail scene={1} />);
    expect(
      screen.queryByRole("region", { name: /prioritised questions/i }),
    ).not.toBeInTheDocument();
  });

  it("pins the prioritised block from scene 2, the end of the QFT", () => {
    render(<StoryRail scene={2} />);
    const pinned = screen.getByRole("region", { name: /prioritised questions/i });
    expect(within(pinned).getByText("Prioritised Questions")).toBeInTheDocument();
    expect(screen.getByText(/everything else raised/i)).toBeInTheDocument();
  });

  it("renders one board, not a split pair of columns", () => {
    render(<StoryRail scene={2} />);
    expect(screen.getAllByRole("complementary")).toHaveLength(1);
    const board = screen.getByRole("complementary", { name: /driving question board/i });
    for (const id of ["Q1", "Q2", "Q3", "Q4", "Q5"]) {
      expect(within(board).getByText(id)).toBeInTheDocument();
    }
  });

  it("pins Q6, Q3 and Q10 in order, above everything else", () => {
    render(<StoryRail scene={3} />);
    const pinned = screen.getByRole("region", { name: /prioritised questions/i });
    const ids = within(pinned)
      .getAllByRole("article")
      .map((a) => a.querySelector("span")!.textContent);
    expect(ids).toEqual(["Q6", "Q3", "Q10"]);
    expect(within(pinned).queryByText("Q1")).not.toBeInTheDocument();

    const other = screen.getByRole("region", { name: /other questions/i });
    expect(within(other).getByText("Q1")).toBeInTheDocument();
    expect(within(other).getByText("Q7")).toBeInTheDocument();
    expect(within(other).queryByText("Q6")).not.toBeInTheDocument();
  });

  it("shows who owns each prioritised question from scene 3", () => {
    render(<StoryRail scene={3} />);
    const pinned = screen.getByRole("region", { name: /prioritised questions/i });
    expect(within(pinned).getByText("Q6").closest("article")).toHaveTextContent("Tom");
    expect(within(pinned).getByText("Q3").closest("article")).toHaveTextContent("Priya");
    expect(within(pinned).getByText("Q10").closest("article")).toHaveTextContent("Felix");
  });

  it("keeps the prioritised three pinned even after they are answered", () => {
    render(<StoryRail scene={10} />);
    const pinned = screen.getByRole("region", { name: /prioritised questions/i });
    expect(within(pinned).getByText("Q6")).toBeInTheDocument();
    expect(within(pinned).getByText("Q3")).toBeInTheDocument();
    expect(within(pinned).getByText("Q10")).toBeInTheDocument();
  });

  it("strikes through an answered question and shows what settled it", () => {
    render(<StoryRail scene={6} />);
    const q10 = screen.getByText("Q10").closest("article")!;
    expect(q10).toHaveTextContent(/answered/i);
    expect(q10).toHaveTextContent(/five days old/i);
    expect(
      within(q10).getByText("How old is the information a parent sees?"),
    ).toHaveClass("line-through");
  });

  it("keeps an open question un-struck", () => {
    render(<StoryRail scene={10} />);
    const q14 = screen.getByText("Q14").closest("li")!;
    expect(q14).toHaveTextContent(/open/i);
    expect(
      within(q14).getByText("Would the new sign change what parents decide?"),
    ).not.toHaveClass("line-through");
  });

  it("renders an answer in red rather than a muted tone", () => {
    render(<StoryRail scene={5} />);
    const q6 = screen.getByText("Q6").closest("article")!;
    expect(within(q6).getByText(/one spot/i)).toHaveClass("text-marker");
  });

  it("hangs Q12 beneath Q6, the prioritised question that opened it", () => {
    render(<StoryRail scene={8} />);
    const pinned = screen.getByRole("region", { name: /prioritised questions/i });
    expect(within(pinned).getByText("Q12")).toBeInTheDocument();
    expect(within(pinned).getByText("What is the rating missing?")).toBeInTheDocument();
    expect(within(pinned).getByText(/raised by answering Q6/i)).toBeInTheDocument();

    // It does not also appear in the general grid.
    const other = screen.getByRole("region", { name: /other questions/i });
    expect(within(other).queryByText("Q12")).not.toBeInTheDocument();
  });

  it("hangs Q13 beneath Q10 at scene 9", () => {
    render(<StoryRail scene={9} />);
    const pinned = screen.getByRole("region", { name: /prioritised questions/i });
    expect(within(pinned).getByText("Q13")).toBeInTheDocument();
    expect(within(pinned).getByText(/raised by answering Q10/i)).toBeInTheDocument();
  });

  it("shows no child before its parent has been answered", () => {
    render(<StoryRail scene={6} />);
    expect(screen.queryByText("Q12")).not.toBeInTheDocument();
    expect(screen.queryByText("Q13")).not.toBeInTheDocument();
  });

  it("shows lineage for prioritised questions born from another", () => {
    render(<StoryRail scene={2} />);
    expect(screen.getByText(/↳ Q1/)).toBeInTheDocument();
    expect(screen.getByText(/↳ Q5/)).toBeInTheDocument();
  });

  it("never leaks questions from later scenes", () => {
    render(<StoryRail scene={4} />);
    for (const id of ["Q11", "Q12", "Q13", "Q14"]) {
      expect(screen.queryByText(id)).not.toBeInTheDocument();
    }
  });

  it("never removes a note already revealed", () => {
    render(<StoryRail scene={10} />);
    for (let n = 1; n <= 14; n++) {
      expect(screen.getByText(`Q${n}`)).toBeInTheDocument();
    }
    expect(screen.getByText("14 questions")).toBeInTheDocument();
  });
});
