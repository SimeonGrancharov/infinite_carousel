import type { LoopLayout } from "../types/carousel";

const TRACK_SLIDE_COUNT = 4000;
const MIN_LAP_COUNT = 3;

export function getLoopLayout(
  lapWidth: number,
  slideCount: number,
): LoopLayout {
  if (lapWidth <= 0 || slideCount === 0) {
    return { lapCount: 0, trackWidth: 0, middlePosition: 0 };
  }

  const lapCount = Math.max(
    MIN_LAP_COUNT,
    Math.floor(TRACK_SLIDE_COUNT / slideCount),
  );

  return {
    lapCount,
    trackWidth: lapCount * lapWidth,
    middlePosition: Math.floor(lapCount / 2) * lapWidth,
  };
}

export function getRecenterShift(
  scrollLeft: number,
  lapWidth: number,
  loop: LoopLayout,
) {
  const distanceFromMiddle = scrollLeft - loop.middlePosition;

  if (lapWidth <= 0 || Math.abs(distanceFromMiddle) < loop.trackWidth / 4) {
    return 0;
  }

  return -Math.round(distanceFromMiddle / lapWidth) * lapWidth;
}
