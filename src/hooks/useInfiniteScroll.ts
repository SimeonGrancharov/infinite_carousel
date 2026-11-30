import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  EMPTY_BOUNDS,
  getAnchorPosition,
  getLoopLayout,
  getOffsets,
  getRangeBounds,
  getRecenterShift,
  getScrollAnchor,
  getVisibleRange,
  getVisibleSlides,
  isWithinBounds,
  type ScrollAnchor,
  type SlideRange,
} from '../utils/carouselLayout'
import { useElementSize } from './useElementSize'
import { useWheelMomentum } from './useWheelMomentum'

const IDLE_DELAY = 150
const OVERSCAN = 800
const START_ANCHOR: ScrollAnchor = { lapIndex: 0, slideIndex: 0, progress: 0 }

type Options = {
  aspectRatios: readonly number[]
  gap: number
}

type AppliedLayout = {
  offsets: readonly number[]
  lapsPerBlock: number
}

function isSameRange(a: SlideRange, b: SlideRange) {
  return a.first === b.first && a.last === b.last
}

function getRenderedEdges(scrollLeft: number, viewportWidth: number) {
  return {
    fromPosition: scrollLeft - OVERSCAN,
    toPosition: scrollLeft + viewportWidth + OVERSCAN,
  }
}

export function useInfiniteScroll<T extends HTMLElement>({ aspectRatios, gap }: Options) {
  const [containerRef, { width: viewportWidth, height }] = useElementSize<T>()
  const appliedLayoutRef = useRef<AppliedLayout>(null)
  const scrollLeftRef = useRef(0)
  const boundsRef = useRef(EMPTY_BOUNDS)
  const idleTimeoutRef = useRef(0)
  const isTouchingRef = useRef(false)
  const [range, setRange] = useState<SlideRange>({ first: 0, last: -1 })

  useWheelMomentum(containerRef)

  const { widths, offsets, lapWidth, loop } = useMemo(() => {
    const widths = aspectRatios.map((ratio) => ratio * height)
    const offsets = getOffsets(widths, gap)
    const lapWidth = offsets[offsets.length - 1]
    const loop = getLoopLayout(lapWidth, viewportWidth + OVERSCAN * 2)

    return { widths, offsets, lapWidth, loop }
  }, [aspectRatios, height, gap, viewportWidth])

  const slides = getVisibleSlides(offsets, widths, range, loop.lapsPerBlock)

  useLayoutEffect(() => {
    const container = containerRef.current

    if (!container || height <= 0 || lapWidth <= 0) {
      return
    }

    const previous = appliedLayoutRef.current
    const anchor = previous
      ? getScrollAnchor(previous.offsets, scrollLeftRef.current, previous.lapsPerBlock)
      : START_ANCHOR
    const scrollLeft = getAnchorPosition(offsets, anchor, loop)
    const { fromPosition, toPosition } = getRenderedEdges(scrollLeft, viewportWidth)
    const next = getVisibleRange(offsets, fromPosition, toPosition)

    appliedLayoutRef.current = { offsets, lapsPerBlock: loop.lapsPerBlock }
    scrollLeftRef.current = scrollLeft
    boundsRef.current = getRangeBounds(offsets, next)
    container.scrollLeft = scrollLeft
    setRange((prev) => (isSameRange(prev, next) ? prev : next))
  }, [containerRef, height, offsets, lapWidth, loop, viewportWidth])

  useEffect(() => {
    return () => window.clearTimeout(idleTimeoutRef.current)
  }, [])

  const recenter = () => {
    const container = containerRef.current

    if (!container || isTouchingRef.current) {
      return
    }

    const shift = getRecenterShift(container.scrollLeft, lapWidth, loop)

    if (shift !== 0) {
      container.scrollLeft += shift
    }
  }

  const scheduleRecenter = () => {
    window.clearTimeout(idleTimeoutRef.current)
    idleTimeoutRef.current = window.setTimeout(recenter, IDLE_DELAY)
  }

  const onScroll = () => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const { scrollLeft } = container
    const { fromPosition, toPosition } = getRenderedEdges(scrollLeft, viewportWidth)

    scrollLeftRef.current = scrollLeft
    scheduleRecenter()

    if (isWithinBounds(boundsRef.current, fromPosition, toPosition)) {
      return
    }

    const next = getVisibleRange(offsets, fromPosition, toPosition)

    boundsRef.current = getRangeBounds(offsets, next)
    setRange((prev) => (isSameRange(prev, next) ? prev : next))
  }

  const onTouchStart = () => {
    isTouchingRef.current = true
  }

  const onTouchEnd = () => {
    isTouchingRef.current = false
    scheduleRecenter()
  }

  return {
    containerRef,
    height,
    slides,
    trackWidth: loop.trackWidth,
    handlers: {
      onScroll,
      onTouchStart,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
    },
  }
}
