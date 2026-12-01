import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { VisibleSlideRange } from "../types/carousel";
import { getAnchorPosition, getScrollAnchor } from "../utils/anchor";
import { getLoopLayout, getRecenterShift } from "../utils/loop";
import { getOffsets } from "../utils/offsets";
import {
  EMPTY_BOUNDS,
  getRangeBounds,
  getVisibleRange,
  getVisibleSlides,
  isWithinBounds,
} from "../utils/range";
import { useElementSize } from "./useElementSize";
import { useWheelMomentum } from "./useWheelMomentum";

const IDLE_DELAY = 150;
const OVERSCAN = 800;

type Options = {
  aspectRatios: readonly number[];
  gap: number;
};

function isSameRange(a: VisibleSlideRange, b: VisibleSlideRange) {
  return a.start === b.start && a.end === b.end;
}

function getRenderedEdges(scrollLeft: number, viewportWidth: number) {
  return {
    fromPosition: scrollLeft - OVERSCAN,
    toPosition: scrollLeft + viewportWidth + OVERSCAN,
  };
}

export function useInfiniteScroll<T extends HTMLElement>({
  aspectRatios,
  gap,
}: Options) {
  const [containerRef, { width: viewportWidth, height }] = useElementSize<T>();
  const appliedOffsetsRef = useRef<readonly number[]>(null);
  const scrollLeftRef = useRef(0);
  const boundsRef = useRef(EMPTY_BOUNDS);
  const idleTimeoutRef = useRef(0);
  const isTouchingRef = useRef(false);
  const [visibleSlidesRange, setVisibleSlidesRange] =
    useState<VisibleSlideRange>({
      start: 0,
      end: -1,
    });
  const [keyOffset, setKeyOffset] = useState(0);

  useWheelMomentum(containerRef);

  const { widths, offsets, lapWidth, loop } = useMemo(() => {
    const widths = aspectRatios.map((ratio) => ratio * height);
    const offsets = getOffsets(widths, gap);
    const lapWidth = offsets[offsets.length - 1];
    const loop = getLoopLayout(lapWidth, widths.length);

    return { widths, offsets, lapWidth, loop };
  }, [aspectRatios, height, gap]);

  const slides = getVisibleSlides(
    offsets,
    widths,
    visibleSlidesRange,
    keyOffset,
  );

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container || height <= 0 || lapWidth <= 0) {
      return;
    }

    const previousOffsets = appliedOffsetsRef.current;
    const anchor = previousOffsets
      ? getScrollAnchor(previousOffsets, scrollLeftRef.current)
      : { lapIndex: Math.floor(loop.lapCount / 2), slideIndex: 0, progress: 0 };
    const scrollLeft = getAnchorPosition(offsets, anchor, loop);
    const { fromPosition, toPosition } = getRenderedEdges(
      scrollLeft,
      viewportWidth,
    );
    const next = getVisibleRange(offsets, fromPosition, toPosition);

    appliedOffsetsRef.current = offsets;
    scrollLeftRef.current = scrollLeft;
    boundsRef.current = getRangeBounds(offsets, next);
    container.scrollLeft = scrollLeft;
    setVisibleSlidesRange((prev) => (isSameRange(prev, next) ? prev : next));
  }, [containerRef, height, offsets, lapWidth, loop, viewportWidth]);

  useEffect(() => {
    return () => window.clearTimeout(idleTimeoutRef.current);
  }, []);

  const recenter = () => {
    const container = containerRef.current;

    if (!container || isTouchingRef.current) {
      return;
    }

    const shift = getRecenterShift(container.scrollLeft, lapWidth, loop);

    if (shift === 0) {
      return;
    }

    const shiftedSlides = Math.round(shift / lapWidth) * widths.length;

    container.scrollLeft += shift;

    const { scrollLeft } = container;
    const { fromPosition, toPosition } = getRenderedEdges(
      scrollLeft,
      viewportWidth,
    );
    const next = getVisibleRange(offsets, fromPosition, toPosition);

    scrollLeftRef.current = scrollLeft;
    boundsRef.current = getRangeBounds(offsets, next);
    flushSync(() => {
      setKeyOffset((prev) => prev - shiftedSlides);
      setVisibleSlidesRange(next);
    });
  };

  const scheduleRecenter = () => {
    window.clearTimeout(idleTimeoutRef.current);
    idleTimeoutRef.current = window.setTimeout(recenter, IDLE_DELAY);
  };

  const onScroll = () => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const { scrollLeft } = container;
    const { fromPosition, toPosition } = getRenderedEdges(
      scrollLeft,
      viewportWidth,
    );

    scrollLeftRef.current = scrollLeft;
    scheduleRecenter();

    if (isWithinBounds(boundsRef.current, fromPosition, toPosition)) {
      return;
    }

    const next = getVisibleRange(offsets, fromPosition, toPosition);

    boundsRef.current = getRangeBounds(offsets, next);
    setVisibleSlidesRange((prev) => (isSameRange(prev, next) ? prev : next));
  };

  const onTouchStart = () => {
    isTouchingRef.current = true;
  };

  const onTouchEnd = () => {
    isTouchingRef.current = false;
    scheduleRecenter();
  };

  return {
    containerRef,
    visibleSlidesRange,
    slides,
    trackWidth: loop.trackWidth,
    handlers: {
      onScroll,
      onTouchStart,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
    },
  };
}
