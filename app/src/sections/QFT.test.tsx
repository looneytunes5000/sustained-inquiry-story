import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import QFT from "./QFT";

describe("QFT page", () => {
  afterEach(cleanup);

  it("names the technique and the five steps in order", () => {
    render(<QFT />);
    expect(screen.getByRole("heading", { level: 1, name: /question formulation technique/i })).toBeTruthy();
    for (const step of ["Step 1: Design the QFocus","Step 2: Produce questions","Step 3: Improve questions","Step 4: Prioritise questions","Step 5: Report and reflect"]) {
      expect(screen.getByRole("heading", { level: 2, name: step })).toBeTruthy();
    }
  });

  it("gives every step a poster card that stands in for the clip", () => {
    const { container } = render(<QFT />);
    const triggers = Array.from(container.querySelectorAll('button[aria-label^="Play video:"]'));
    expect(triggers).toHaveLength(5);
    for (const trigger of triggers) {
      expect(trigger.querySelector("img")?.getAttribute("src")).toMatch(/\/qft\/step-\d-.+\.jpg$/);
    }
  });

  it("plays a step's clip in place, and can close it again", async () => {
    const user = userEvent.setup();
    render(<QFT />);
    expect(screen.queryByTitle("Video: Design the QFocus")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Play video: Design the QFocus" }));

    const frame = screen.getByTitle("Video: Design the QFocus");
    expect(frame.tagName).toBe("IFRAME");
    expect(frame.getAttribute("src")).toMatch(
      /^https:\/\/vtc\.ap\.panopto\.com\/Panopto\/Pages\/Embed\.aspx\?id=4c113573-5cd1-43b7-bd9f-b5190032e89d/,
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Close video: Design the QFocus" }));
    expect(screen.queryByTitle("Video: Design the QFocus")).toBeNull();
    expect(screen.getByRole("button", { name: "Play video: Design the QFocus" })).toBeTruthy();
  });

  it("links every step reference to a real in-page target", () => {
    const { container } = render(<QFT />);
    const links = Array.from(container.querySelectorAll('a[href^="#qft-step-"]'));
    expect(links.length).toBeGreaterThanOrEqual(15);
    for (const link of links) {
      const href = link.getAttribute("href")!;
      expect(container.querySelector(href), `missing target for ${href}`).not.toBeNull();
    }
  });

  it("offers a named step index for jumping around the page", () => {
    render(<QFT />);
    const nav = screen.getByRole("navigation", { name: /the five steps/i });
    expect(nav.querySelectorAll("a")).toHaveLength(5);
  });

  it("closes on a recap a facilitator can run from", () => {
    const { container } = render(<QFT />);
    expect(screen.getByRole("heading", { level: 2, name: /you can run this tomorrow/i })).toBeTruthy();
    const recap = container.querySelector('#qft-recap')?.closest("section");
    expect(recap?.querySelectorAll('a[href^="#qft-step-"]')).toHaveLength(5);
  });

  it("hands off to SIFT and back to the activities", () => {
    render(<QFT />);
    expect(screen.getByRole("link", { name: /practise sift/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /all activities/i })).toBeTruthy();
  });
});
