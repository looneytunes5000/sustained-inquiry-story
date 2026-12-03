import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App";

test("landing renders for a fresh visitor", async () => {
  render(<App />);
  const heading = await screen.findByRole("heading", { name: /sustained inquiry/i });
  expect(heading).toBeInTheDocument();
});
