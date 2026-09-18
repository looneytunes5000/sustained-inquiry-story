import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { useAutosave } from "./session";

vi.mock("./api", () => ({
  api: {
    config: vi.fn().mockResolvedValue({
      session: { title: "t", date: "d", time: "t", venue: "v", deadline: "d" },
      video: { enabled: false },
      seed_enabled: true,
    }),
    state: vi.fn().mockRejectedValue(new Error("no session")),
    entry: vi.fn().mockResolvedValue({
      user: { name: "T", email: "t@x.com", subject_area: "" },
      progress: {},
      responses: {},
      quiz: {},
    }),
    response: vi.fn().mockResolvedValue({ ok: true }),
    progress: vi.fn().mockResolvedValue({ ok: true }),
    quiz: vi.fn().mockResolvedValue({ ok: true }),
    admin: {
      overview: vi.fn(),
      responses: vi.fn(),
      seed: vi.fn(),
      exportUrl: (p: string) => `/api/admin/export.csv?p=${p}`,
    },
  },
}));

describe("useAutosave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves after the debounce delay while dirty", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { rerender } = renderHook(({ v }) => useAutosave(v, onSave), {
      initialProps: { v: "" },
    });
    rerender({ v: "hello" });
    expect(onSave).not.toHaveBeenCalled();
    await act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(onSave).toHaveBeenCalledWith("hello");
  });

  it("flushes immediately on demand (blur)", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { result, rerender } = renderHook(({ v }) => useAutosave(v, onSave), {
      initialProps: { v: "" },
    });
    rerender({ v: "typed" });
    await act(async () => {
      await result.current.flush();
    });
    expect(onSave).toHaveBeenCalledWith("typed");
  });

  it("does not save when unchanged", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderHook(() => useAutosave("same", onSave));
    await act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(onSave).not.toHaveBeenCalled();
  });
});
