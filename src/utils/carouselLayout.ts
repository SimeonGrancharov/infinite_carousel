const TRACK_SLIDE_COUNT = 4000
const MIN_LAP_COUNT = 5

export type ScrollAnchor = {
  lapIndex: number
  slideIndex: number
  progress: number
}

export type LoopLayout = {
  lapCount: number
  trackWidth: number
  middlePosition: number
}

export type SlideRange = {
  first: number
  last: number
}

export type RangeBounds = {
  fromMin: number
  fromMax: number
  toMin: number
  toMax: number
}

export const EMPTY_BOUNDS: RangeBounds = {
  fromMin: Infinity,
  fromMax: -Infinity,
  toMin: Infinity,
  toMax: -Infinity,
}

export type VisibleSlide = {
  key: number
  index: number
  left: number
  width: number
}

export function getOffsets(widths: readonly number[], gap: number) {
  const offsets = new Array<number>(widths.length + 1)

  offsets[0] = 0

  for (let index = 0; index < widths.length; index++) {
    offsets[index + 1] = offsets[index] + widths[index] + gap
  }

  return offsets
}

export function findSlideIndexAt(offsets: readonly number[], positionInLap: number) {
  let lowIndex = 0
  let highIndex = offsets.length - 2

  while (lowIndex < highIndex) {
    const middleIndex = (lowIndex + highIndex + 1) >> 1

    if (offsets[middleIndex] <= positionInLap) {
      lowIndex = middleIndex
    } else {
      highIndex = middleIndex - 1
    }
  }

  return Math.max(lowIndex, 0)
}

export function getLoopLayout(lapWidth: number, slideCount: number): LoopLayout {
  if (lapWidth <= 0 || slideCount === 0) {
    return { lapCount: 0, trackWidth: 0, middlePosition: 0 }
  }

  const lapCount = Math.max(MIN_LAP_COUNT, Math.floor(TRACK_SLIDE_COUNT / slideCount))

  return {
    lapCount,
    trackWidth: lapCount * lapWidth,
    middlePosition: Math.floor(lapCount / 2) * lapWidth,
  }
}

export function getRecenterShift(scrollLeft: number, lapWidth: number, loop: LoopLayout) {
  const distanceFromMiddle = scrollLeft - loop.middlePosition

  if (lapWidth <= 0 || Math.abs(distanceFromMiddle) < loop.trackWidth / 4) {
    return 0
  }

  return -Math.round(distanceFromMiddle / lapWidth) * lapWidth
}

export function getScrollAnchor(offsets: readonly number[], scrollLeft: number): ScrollAnchor {
  const lapWidth = offsets[offsets.length - 1]

  if (lapWidth <= 0) {
    return { lapIndex: 0, slideIndex: 0, progress: 0 }
  }

  const lapIndex = Math.floor(scrollLeft / lapWidth)
  const positionInLap = scrollLeft - lapIndex * lapWidth
  const slideIndex = findSlideIndexAt(offsets, positionInLap)
  const slotWidth = offsets[slideIndex + 1] - offsets[slideIndex]

  return {
    lapIndex,
    slideIndex,
    progress: slotWidth > 0 ? (positionInLap - offsets[slideIndex]) / slotWidth : 0,
  }
}

export function getAnchorPosition(offsets: readonly number[], anchor: ScrollAnchor, loop: LoopLayout) {
  const lapWidth = offsets[offsets.length - 1]
  const slideIndex = Math.min(anchor.slideIndex, offsets.length - 2)

  if (slideIndex < 0 || lapWidth <= 0) {
    return 0
  }

  const lapIndex = Math.min(Math.max(anchor.lapIndex, 0), loop.lapCount - 1)
  const slotWidth = offsets[slideIndex + 1] - offsets[slideIndex]

  return lapIndex * lapWidth + offsets[slideIndex] + anchor.progress * slotWidth
}

function getGlobalSlideStart(offsets: readonly number[], globalIndex: number) {
  const slideCount = offsets.length - 1
  const lapIndex = Math.floor(globalIndex / slideCount)

  return lapIndex * offsets[slideCount] + offsets[globalIndex - lapIndex * slideCount]
}

function getGlobalIndex(offsets: readonly number[], position: number) {
  const slideCount = offsets.length - 1
  const lapWidth = offsets[slideCount]
  const lapIndex = Math.floor(position / lapWidth)

  return lapIndex * slideCount + findSlideIndexAt(offsets, position - lapIndex * lapWidth)
}

export function getVisibleRange(offsets: readonly number[], fromPosition: number, toPosition: number): SlideRange {
  const lapWidth = offsets[offsets.length - 1]

  if (offsets.length < 2 || lapWidth <= 0) {
    return { first: 0, last: -1 }
  }

  const startPosition = Math.max(fromPosition, 0)
  const endPosition = Math.max(toPosition, startPosition)

  return {
    first: getGlobalIndex(offsets, startPosition),
    last: getGlobalIndex(offsets, endPosition),
  }
}

export function getRangeBounds(offsets: readonly number[], range: SlideRange): RangeBounds {
  if (range.last < range.first) {
    return EMPTY_BOUNDS
  }

  return {
    fromMin: getGlobalSlideStart(offsets, range.first),
    fromMax: getGlobalSlideStart(offsets, range.first + 1),
    toMin: getGlobalSlideStart(offsets, range.last),
    toMax: getGlobalSlideStart(offsets, range.last + 1),
  }
}

export function isWithinBounds(bounds: RangeBounds, fromPosition: number, toPosition: number) {
  const isFromInside = fromPosition >= bounds.fromMin && fromPosition < bounds.fromMax
  const isToInside = toPosition >= bounds.toMin && toPosition < bounds.toMax

  return isFromInside && isToInside
}

export function getVisibleSlides(
  offsets: readonly number[],
  widths: readonly number[],
  range: SlideRange,
): VisibleSlide[] {
  const slideCount = widths.length
  const lapWidth = offsets[slideCount]
  const slides: VisibleSlide[] = []

  if (slideCount === 0 || lapWidth <= 0) {
    return slides
  }

  for (let globalIndex = range.first; globalIndex <= range.last; globalIndex++) {
    const lapIndex = Math.floor(globalIndex / slideCount)
    const slideIndex = globalIndex - lapIndex * slideCount

    slides.push({
      key: globalIndex,
      index: slideIndex,
      left: getGlobalSlideStart(offsets, globalIndex),
      width: widths[slideIndex],
    })
  }

  return slides
}
