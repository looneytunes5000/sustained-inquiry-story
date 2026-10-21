import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Story from "./Story";

const mocks = vi.hoisted(() => ({
  ready: true,
  user: { name: "Alex Chan", email: "alex@school.edu.hk", subject_area: "Engineering" },
  responses: {} as Record<string, Record<string, string>>,
  saveResponse: vi.fn(),
}));

vi.mock("../session", () => ({
  useSession: () => ({
    ready: mocks.ready,
    user: mocks.user,
    responses: mocks.responses,
    saveResponse: mocks.saveResponse,
  }),
}));

function renderStory() {
  return render(
    <MemoryRouter initialEntries={["/story"]}>
      <Routes>
        <Route path="/story" element={<Story />} />
        <Route path="/" element={<h1>Landing</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Story route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user = { name: "Alex Chan", email: "alex@school.edu.hk", subject_area: "Engineering" };
    mocks.ready = true;
  });

  it("sends an unauthenticated trainee back to the landing page", () => {
    mocks.user = null as never;
    renderStory();
    expect(screen.getByRole("heading", { name: "Landing" })).toBeInTheDocument();
  });

  it("does not render the story while the session is still loading", () => {
    mocks.ready = false;
    renderStory();
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("renders the story shell for an entered trainee", () => {
    renderStory();
    expect(screen.getByRole("heading", { name: /sustained inquiry/i })).toBeInTheDocument();
  });
});
