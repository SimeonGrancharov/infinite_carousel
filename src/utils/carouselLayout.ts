const MAX_TRACK_WIDTH = 5_000_000
const MIN_BLOCK_COUNT = 5

export type ScrollAnchor = {
  lapIndex: number
  slideIndex: number
  progress: number
}

export type LoopLayout = {
  lapsPerBlock: number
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

export function getLoopLayout(lapWidth: number, renderedWidth: number): LoopLayout {
  if (lapWidth <= 0) {
    return { lapsPerBlock: 1, lapCount: 0, trackWidth: 0, middlePosition: 0 }
  }

  const lapsPerBlock = Math.ceil(renderedWidth / lapWidth) + 1
  const blockWidth = lapsPerBlock * lapWidth
  const blockCount = Math.max(MIN_BLOCK_COUNT, Math.floor(MAX_TRACK_WIDTH / blockWidth))

  return {
    lapsPerBlock,
    lapCount: blockCount * lapsPerBlock,
    trackWidth: blockCount * blockWidth,
    middlePosition: Math.floor(blockCount / 2) * blockWidth,
  }
}

export function getRecenterShift(scrollLeft: number, lapWidth: number, loop: LoopLayout) {
  if (lapWidth <= 0) {
    return 0
  }

  const lapIndex = Math.floor(scrollLeft / lapWidth)
  const isNearStart = lapIndex < loop.lapsPerBlock
  const isNearEnd = lapIndex >= loop.lapCount - 2 * loop.lapsPerBlock

  if (!isNearStart && !isNearEnd) {
    return 0
  }

  const blockWidth = loop.lapsPerBlock * lapWidth

  return loop.middlePosition - Math.floor(scrollLeft / blockWidth) * blockWidth
}

export function getScrollAnchor(offsets: readonly number[], scrollLeft: number, lapsPerBlock: number): ScrollAnchor {
  const lapWidth = offsets[offsets.length - 1]

  if (lapWidth <= 0) {
    return { lapIndex: 0, slideIndex: 0, progress: 0 }
  }

  const lapIndex = Math.floor(scrollLeft / lapWidth)
  const positionInLap = scrollLeft - lapIndex * lapWidth
  const slideIndex = findSlideIndexAt(offsets, positionInLap)
  const slotWidth = offsets[slideIndex + 1] - offsets[slideIndex]

  return {
    lapIndex: lapIndex % lapsPerBlock,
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

  const lapIndex = anchor.lapIndex % loop.lapsPerBlock
  const slotWidth = offsets[slideIndex + 1] - offsets[slideIndex]

  return loop.middlePosition + lapIndex * lapWidth + offsets[slideIndex] + anchor.progress * slotWidth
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
  lapsPerBlock: number,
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
      key: (lapIndex % lapsPerBlock) * slideCount + slideIndex,
      index: slideIndex,
      left: getGlobalSlideStart(offsets, globalIndex),
      width: widths[slideIndex],
    })
  }

  return slides
}
