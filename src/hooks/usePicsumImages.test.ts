import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PicsumImage } from "../types/picsum";
import { usePicsumImages } from "./usePicsumImages";

function createImage(id: number): PicsumImage {
  return {
    id: String(id),
    author: "Author",
    width: 300,
    height: 200,
    url: "",
    download_url: "",
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("usePicsumImages", () => {
  it("loads the images", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [createImage(1), createImage(2)],
      })),
    );

    const { result } = renderHook(() => usePicsumImages(2));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.images).toHaveLength(2);
    expect(result.current.error).toBeUndefined();
  });

  it("exposes the error when loading fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 503 })),
    );

    const { result } = renderHook(() => usePicsumImages(5));

    await waitFor(() =>
      expect(result.current.error).toBe("Failed to load images (503)"),
    );
    expect(result.current.images).toBeUndefined();
  });

  it("cancels the previous request when the count changes", async () => {
    const signals: AbortSignal[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        signals.push(init.signal as AbortSignal);

        return { ok: true, json: async () => [createImage(1)] };
      }),
    );

    const { result, rerender } = renderHook(
      ({ count }) => usePicsumImages(count),
      { initialProps: { count: 1 } },
    );

    rerender({ count: 2 });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(signals[0].aborted).toBe(true);
    expect(result.current.images).toHaveLength(2);
  });
});
