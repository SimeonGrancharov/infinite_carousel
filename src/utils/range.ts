import type {
  RangeBounds,
  VisibleSlide,
  VisibleSlideRange,
} from "../types/carousel";
import { getGlobalIndex, getGlobalSlideStart } from "./offsets";

export const EMPTY_BOUNDS: RangeBounds = {
  fromMin: Infinity,
  fromMax: -Infinity,
  toMin: Infinity,
  toMax: -Infinity,
};

export function getVisibleRange(
  offsets: readonly number[],
  fromPosition: number,
  toPosition: number,
): VisibleSlideRange {
  const lapWidth = offsets[offsets.length - 1];

  if (offsets.length < 2 || lapWidth <= 0) {
    return { start: 0, end: -1 };
  }

  const startPosition = Math.max(fromPosition, 0);
  const endPosition = Math.max(toPosition, startPosition);

  return {
    start: getGlobalIndex(offsets, startPosition),
    end: getGlobalIndex(offsets, endPosition),
  };
}

export function getRangeBounds(
  offsets: readonly number[],
  range: VisibleSlideRange,
): RangeBounds {
  if (range.end < range.start) {
    return EMPTY_BOUNDS;
  }

  return {
    fromMin: getGlobalSlideStart(offsets, range.start),
    fromMax: getGlobalSlideStart(offsets, range.start + 1),
    toMin: getGlobalSlideStart(offsets, range.end),
    toMax: getGlobalSlideStart(offsets, range.end + 1),
  };
}

export function isWithinBounds(
  bounds: RangeBounds,
  fromPosition: number,
  toPosition: number,
) {
  const isFromInside =
    fromPosition >= bounds.fromMin && fromPosition < bounds.fromMax;
  const isToInside = toPosition >= bounds.toMin && toPosition < bounds.toMax;

  return isFromInside && isToInside;
}

export function getVisibleSlides(
  offsets: readonly number[],
  widths: readonly number[],
  range: VisibleSlideRange,
  keyOffset = 0,
): VisibleSlide[] {
  const slideCount = widths.length;
  const lapWidth = offsets[slideCount];
  const slides: VisibleSlide[] = [];

  if (slideCount === 0 || lapWidth <= 0) {
    return slides;
  }

  for (let globalIndex = range.start; globalIndex <= range.end; globalIndex++) {
    const slideIndex = globalIndex % slideCount;

    slides.push({
      key: globalIndex + keyOffset,
      index: slideIndex,
      left: getGlobalSlideStart(offsets, globalIndex),
      width: widths[slideIndex],
    });
  }

  return slides;
}

export function getPreloadIndexes(
  range: VisibleSlideRange,
  slideCount: number,
  margin: number,
) {
  const indexes = new Set<number>();

  if (slideCount === 0 || range.end < range.start) {
    return [];
  }

  for (
    let globalIndex = range.start - margin;
    globalIndex <= range.end + margin;
    globalIndex++
  ) {
    indexes.add(((globalIndex % slideCount) + slideCount) % slideCount);

    if (indexes.size === slideCount) {
      break;
    }
  }

  return [...indexes];
}
