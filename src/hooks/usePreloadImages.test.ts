import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePreloadImages } from "./usePreloadImages";

let requested: string[] = [];

class FakeImage {
  decoding = "";

  set src(value: string) {
    requested.push(value);
  }
}

beforeEach(() => {
  requested = [];
  vi.stubGlobal("Image", FakeImage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("usePreloadImages", () => {
  it("starts a download for every source", () => {
    renderHook(() => usePreloadImages(["a.webp", "b.webp"]));

    expect(requested).toEqual(["a.webp", "b.webp"]);
  });

  it("downloads each source only once across updates", () => {
    const { rerender } = renderHook(
      ({ sources }) => usePreloadImages(sources),
      { initialProps: { sources: ["a.webp", "b.webp"] } },
    );

    rerender({ sources: ["b.webp", "c.webp"] });
    rerender({ sources: ["a.webp", "c.webp"] });

    expect(requested).toEqual(["a.webp", "b.webp", "c.webp"]);
  });
});
