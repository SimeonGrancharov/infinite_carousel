import type { LoopLayout, ScrollAnchor } from "../types/carousel";
import { findSlideIndexAt } from "./offsets";

export function getScrollAnchor(
  offsets: readonly number[],
  scrollLeft: number,
): ScrollAnchor {
  const lapWidth = offsets[offsets.length - 1];

  if (lapWidth <= 0) {
    return { lapIndex: 0, slideIndex: 0, progress: 0 };
  }

  const lapIndex = Math.floor(scrollLeft / lapWidth);
  const positionInLap = scrollLeft - lapIndex * lapWidth;
  const slideIndex = findSlideIndexAt(offsets, positionInLap);
  const slotWidth = offsets[slideIndex + 1] - offsets[slideIndex];

  return {
    lapIndex,
    slideIndex,
    progress:
      slotWidth > 0 ? (positionInLap - offsets[slideIndex]) / slotWidth : 0,
  };
}

export function getAnchorPosition(
  offsets: readonly number[],
  anchor: ScrollAnchor,
  loop: LoopLayout,
) {
  const lapWidth = offsets[offsets.length - 1];
  const slideIndex = Math.min(anchor.slideIndex, offsets.length - 2);

  if (slideIndex < 0 || lapWidth <= 0) {
    return 0;
  }

  const lapIndex = Math.min(Math.max(anchor.lapIndex, 0), loop.lapCount - 1);
  const slotWidth = offsets[slideIndex + 1] - offsets[slideIndex];

  return (
    lapIndex * lapWidth + offsets[slideIndex] + anchor.progress * slotWidth
  );
}
