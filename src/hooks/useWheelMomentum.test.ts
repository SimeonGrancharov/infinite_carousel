import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useWheelMomentum } from "./useWheelMomentum";

function createScroller() {
  const element = document.createElement("div");
  let scrollLeft = 1000;

  Object.defineProperties(element, {
    scrollWidth: { value: 100_000 },
    clientWidth: { value: 1000 },
    scrollLeft: {
      get: () => scrollLeft,
      set: (value: number) => {
        scrollLeft = value;
      },
    },
  });

  return element;
}

function wheel(element: HTMLElement, init: WheelEventInit) {
  const event = new WheelEvent("wheel", { cancelable: true, ...init });

  element.dispatchEvent(event);

  return event;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "performance"] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useWheelMomentum", () => {
  it("turns a vertical wheel into a horizontal glide that slows down", () => {
    const element = createScroller();

    renderHook(() => useWheelMomentum({ current: element }));

    const event = wheel(element, { deltaY: 100 });

    expect(event.defaultPrevented).toBe(true);

    vi.advanceTimersByTime(16);
    const afterFirstFrame = element.scrollLeft;

    vi.advanceTimersByTime(16);
    const secondStep = element.scrollLeft - afterFirstFrame;

    vi.advanceTimersByTime(2000);

    expect(afterFirstFrame).toBeGreaterThan(1000);
    expect(secondStep).toBeLessThan(afterFirstFrame - 1000);
    expect(element.scrollLeft).toBeGreaterThan(1100);
    expect(element.scrollLeft).toBeLessThan(1200);
  });

  it("glides left for a negative delta", () => {
    const element = createScroller();

    renderHook(() => useWheelMomentum({ current: element }));
    wheel(element, { deltaY: -100 });
    vi.advanceTimersByTime(2000);

    expect(element.scrollLeft).toBeLessThan(1000);
  });

  it("leaves horizontal and pinch-zoom gestures to the browser", () => {
    const element = createScroller();

    renderHook(() => useWheelMomentum({ current: element }));

    expect(wheel(element, { deltaX: 50, deltaY: 10 }).defaultPrevented).toBe(
      false,
    );
    expect(wheel(element, { deltaY: 50, ctrlKey: true }).defaultPrevented).toBe(
      false,
    );

    vi.advanceTimersByTime(500);

    expect(element.scrollLeft).toBe(1000);
  });

  it("lets the page scroll when there is nothing to scroll", () => {
    const element = document.createElement("div");

    renderHook(() => useWheelMomentum({ current: element }));

    expect(wheel(element, { deltaY: 100 }).defaultPrevented).toBe(false);
  });

  it("stops gliding when the user touches the carousel", () => {
    const element = createScroller();

    renderHook(() => useWheelMomentum({ current: element }));
    wheel(element, { deltaY: 100 });
    vi.advanceTimersByTime(16);

    const stoppedAt = element.scrollLeft;

    element.dispatchEvent(new Event("touchstart"));
    vi.advanceTimersByTime(1000);

    expect(element.scrollLeft).toBe(stoppedAt);
  });
});
