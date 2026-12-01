import { describe, expect, it } from "vitest";
import { getAnchorPosition, getScrollAnchor } from "./anchor";
import { getLoopLayout } from "./loop";
import { getOffsets } from "./offsets";

const offsets = getOffsets([100, 200, 50], 10);
const loop = getLoopLayout(380, 3);

describe("getScrollAnchor", () => {
  it("describes a position as lap, slide and progress inside the slide", () => {
    const scrollLeft = 5 * 380 + 110 + 105;

    expect(getScrollAnchor(offsets, scrollLeft)).toEqual({
      lapIndex: 5,
      slideIndex: 1,
      progress: 0.5,
    });
  });

  it("returns the start for an empty layout", () => {
    expect(getScrollAnchor([0], 500)).toEqual({
      lapIndex: 0,
      slideIndex: 0,
      progress: 0,
    });
  });
});

describe("getAnchorPosition", () => {
  it("restores the exact position in the same layout", () => {
    const scrollLeft = 42 * 380 + 333;
    const anchor = getScrollAnchor(offsets, scrollLeft);

    expect(getAnchorPosition(offsets, anchor, loop)).toBeCloseTo(scrollLeft);
  });

  it("keeps the same slide in view when the layout is resized", () => {
    const anchor = getScrollAnchor(offsets, 10 * 380 + 110 + 105);
    const resizedOffsets = getOffsets([50, 100, 25], 10);
    const resizedLoop = getLoopLayout(resizedOffsets[3], 3);

    expect(getAnchorPosition(resizedOffsets, anchor, resizedLoop)).toBe(
      10 * 205 + 60 + 0.5 * 110,
    );
  });

  it("clamps the lap to the track", () => {
    const anchor = { lapIndex: 1_000_000, slideIndex: 0, progress: 0 };

    expect(getAnchorPosition(offsets, anchor, loop)).toBe(
      (loop.lapCount - 1) * 380,
    );
  });

  it("clamps the slide when the list got shorter", () => {
    const anchor = { lapIndex: 2, slideIndex: 10, progress: 0 };

    expect(getAnchorPosition(offsets, anchor, loop)).toBe(2 * 380 + 320);
  });

  it("returns zero for an empty layout", () => {
    const anchor = { lapIndex: 2, slideIndex: 1, progress: 0.5 };

    expect(getAnchorPosition([0], anchor, getLoopLayout(0, 0))).toBe(0);
  });
});
