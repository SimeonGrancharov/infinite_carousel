import { describe, expect, it } from "vitest";
import {
  findSlideIndexAt,
  getGlobalIndex,
  getGlobalSlideStart,
  getOffsets,
} from "./offsets";

const offsets = getOffsets([100, 200, 50], 10);

describe("getOffsets", () => {
  it("returns the start of every slide plus the lap width", () => {
    expect(offsets).toEqual([0, 110, 320, 380]);
  });

  it("returns a single zero for an empty list", () => {
    expect(getOffsets([], 10)).toEqual([0]);
  });
});

describe("findSlideIndexAt", () => {
  it.each([
    [0, 0],
    [109, 0],
    [110, 1],
    [319, 1],
    [320, 2],
    [379, 2],
  ])("finds the slide at position %d", (position, expected) => {
    expect(findSlideIndexAt(offsets, position)).toBe(expected);
  });

  it("works with a single slide", () => {
    expect(findSlideIndexAt(getOffsets([300], 0), 150)).toBe(0);
  });

  it("stays fast and correct for thousands of slides", () => {
    const manyOffsets = getOffsets(
      Array.from({ length: 5000 }, (_, index) => 100 + (index % 7) * 30),
      16,
    );

    expect(findSlideIndexAt(manyOffsets, manyOffsets[4321] + 1)).toBe(4321);
  });
});

describe("getGlobalSlideStart", () => {
  it("places slides of later laps after whole laps", () => {
    expect(getGlobalSlideStart(offsets, 0)).toBe(0);
    expect(getGlobalSlideStart(offsets, 2)).toBe(320);
    expect(getGlobalSlideStart(offsets, 3)).toBe(380);
    expect(getGlobalSlideStart(offsets, 4)).toBe(490);
  });
});

describe("getGlobalIndex", () => {
  it("maps a track position to a slide index across laps", () => {
    expect(getGlobalIndex(offsets, 0)).toBe(0);
    expect(getGlobalIndex(offsets, 380)).toBe(3);
    expect(getGlobalIndex(offsets, 489)).toBe(3);
    expect(getGlobalIndex(offsets, 490)).toBe(4);
    expect(getGlobalIndex(offsets, 2 * 380 + 330)).toBe(8);
  });

  it("is the inverse of getGlobalSlideStart", () => {
    for (let globalIndex = 0; globalIndex < 30; globalIndex++) {
      const start = getGlobalSlideStart(offsets, globalIndex);

      expect(getGlobalIndex(offsets, start)).toBe(globalIndex);
    }
  });
});
