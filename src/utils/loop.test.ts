import { describe, expect, it } from "vitest";
import { getLoopLayout, getRecenterShift } from "./loop";

describe("getLoopLayout", () => {
  it("returns an empty layout when there is nothing to show", () => {
    const empty = { lapCount: 0, trackWidth: 0, middlePosition: 0 };

    expect(getLoopLayout(0, 5)).toEqual(empty);
    expect(getLoopLayout(1000, 0)).toEqual(empty);
  });

  it("repeats a small set many times and starts at a lap in the middle", () => {
    const loop = getLoopLayout(2000, 5);

    expect(loop.lapCount).toBe(800);
    expect(loop.trackWidth).toBe(1_600_000);
    expect(loop.middlePosition).toBe(400 * 2000);
  });

  it("keeps at least three laps for large sets", () => {
    const loop = getLoopLayout(4_000_000, 5000);

    expect(loop.lapCount).toBe(3);
    expect(loop.middlePosition).toBe(4_000_000);
  });

  it("keeps the lap count when only the lap width changes", () => {
    expect(getLoopLayout(1000, 20).lapCount).toBe(
      getLoopLayout(3000, 20).lapCount,
    );
  });
});

describe("getRecenterShift", () => {
  const lapWidth = 1000;
  const loop = getLoopLayout(lapWidth, 10);

  it("does nothing close to the middle", () => {
    expect(getRecenterShift(loop.middlePosition, lapWidth, loop)).toBe(0);
    expect(
      getRecenterShift(
        loop.middlePosition + loop.trackWidth / 5,
        lapWidth,
        loop,
      ),
    ).toBe(0);
  });

  it.each([
    ["the end", (trackWidth: number) => trackWidth - 1500],
    ["the start", () => 1500],
  ])("jumps back by whole laps near %s", (_, getPosition) => {
    const position = getPosition(loop.trackWidth);
    const shift = getRecenterShift(position, lapWidth, loop);

    expect(shift).not.toBe(0);
    expect(Math.abs(shift % lapWidth)).toBe(0);
    expect(
      Math.abs(position + shift - loop.middlePosition),
    ).toBeLessThanOrEqual(lapWidth / 2);
  });

  it("does nothing without a layout", () => {
    expect(getRecenterShift(500, 0, getLoopLayout(0, 0))).toBe(0);
  });
});
