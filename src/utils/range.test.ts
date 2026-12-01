import { describe, expect, it } from "vitest";
import { getOffsets } from "./offsets";
import {
  EMPTY_BOUNDS,
  getRangeBounds,
  getPreloadIndexes,
  getVisibleRange,
  getVisibleSlides,
  isWithinBounds,
} from "./range";

const widths = [100, 200, 50];
const offsets = getOffsets(widths, 10);

describe("getVisibleRange", () => {
  it("returns the first and last slide touched by the window", () => {
    expect(getVisibleRange(offsets, 100, 400)).toEqual({ start: 0, end: 3 });
    expect(getVisibleRange(offsets, 380, 489)).toEqual({ start: 3, end: 3 });
  });

  it("clamps a window that starts before the track", () => {
    expect(getVisibleRange(offsets, -500, 50)).toEqual({ start: 0, end: 0 });
  });

  it("returns an empty range when there are no slides", () => {
    expect(getVisibleRange([0], 0, 1000)).toEqual({ start: 0, end: -1 });
  });
});

describe("getVisibleSlides", () => {
  it("turns a range into positioned slides", () => {
    expect(getVisibleSlides(offsets, widths, { start: 2, end: 4 })).toEqual([
      { key: 2, index: 2, left: 320, width: 50 },
      { key: 3, index: 0, left: 380, width: 100 },
      { key: 4, index: 1, left: 490, width: 200 },
    ]);
  });

  it("shifts keys by the given offset", () => {
    const slides = getVisibleSlides(
      offsets,
      widths,
      { start: 30, end: 31 },
      -30,
    );

    expect(slides.map((slide) => slide.key)).toEqual([0, 1]);
  });

  it("gives repeated images unique keys", () => {
    const slides = getVisibleSlides(offsets, widths, { start: 0, end: 9 });
    const keys = new Set(slides.map((slide) => slide.key));

    expect(keys.size).toBe(slides.length);
  });

  it("returns nothing without slides or for an empty range", () => {
    expect(getVisibleSlides([0], [], { start: 0, end: 5 })).toEqual([]);
    expect(getVisibleSlides(offsets, widths, { start: 0, end: -1 })).toEqual(
      [],
    );
  });
});

describe("range bounds", () => {
  it("reports when the window is still inside the same range", () => {
    const range = getVisibleRange(offsets, 120, 330);
    const bounds = getRangeBounds(offsets, range);

    expect(isWithinBounds(bounds, 130, 340)).toBe(true);
    expect(isWithinBounds(bounds, 90, 300)).toBe(false);
    expect(isWithinBounds(bounds, 130, 400)).toBe(false);
  });

  it("never matches empty bounds", () => {
    expect(getRangeBounds(offsets, { start: 0, end: -1 })).toBe(EMPTY_BOUNDS);
    expect(isWithinBounds(EMPTY_BOUNDS, 0, 0)).toBe(false);
  });

  it("gives the same result as searching on every scroll", () => {
    const manyWidths = Array.from(
      { length: 50 },
      (_, i) => 200 + ((i * 137) % 400),
    );
    const manyOffsets = getOffsets(manyWidths, 16);
    const viewportWidth = 1200;
    const overscan = 800;
    let bounds = EMPTY_BOUNDS;
    let range = { start: 0, end: -1 };
    let searches = 0;

    for (
      let scrollLeft = 2_000_000;
      scrollLeft < 2_020_000;
      scrollLeft += 7.3
    ) {
      const fromPosition = scrollLeft - overscan;
      const toPosition = scrollLeft + viewportWidth + overscan;

      if (!isWithinBounds(bounds, fromPosition, toPosition)) {
        range = getVisibleRange(manyOffsets, fromPosition, toPosition);
        bounds = getRangeBounds(manyOffsets, range);
        searches++;
      }

      expect(range).toEqual(
        getVisibleRange(manyOffsets, fromPosition, toPosition),
      );
    }

    expect(searches).toBeLessThan(200);
  });
});

describe("getPreloadIndexes", () => {
  it("returns the images around the range on both sides", () => {
    expect(getPreloadIndexes({ start: 102, end: 104 }, 10, 2)).toEqual([
      0, 1, 2, 3, 4, 5, 6,
    ]);
  });

  it("wraps around and never repeats an image", () => {
    const indexes = getPreloadIndexes({ start: 0, end: 4 }, 3, 10);

    expect(indexes.sort()).toEqual([0, 1, 2]);
  });

  it("handles positions before the first lap", () => {
    expect(getPreloadIndexes({ start: 0, end: 0 }, 5, 1)).toEqual([4, 0, 1]);
  });

  it("returns nothing for an empty range or list", () => {
    expect(getPreloadIndexes({ start: 0, end: -1 }, 5, 3)).toEqual([]);
    expect(getPreloadIndexes({ start: 0, end: 5 }, 0, 3)).toEqual([]);
  });
});
