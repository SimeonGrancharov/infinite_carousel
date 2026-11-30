export type ScrollAnchor = {
  index: number
  progress: number
}

export function getOffsets(widths: readonly number[], gap: number) {
  const offsets = new Array<number>(widths.length + 1)

  offsets[0] = 0

  for (let i = 0; i < widths.length; i++) {
    offsets[i + 1] = offsets[i] + widths[i] + gap
  }

  return offsets
}

export function findIndexAt(offsets: readonly number[], position: number) {
  let low = 0
  let high = offsets.length - 2

  while (low < high) {
    const mid = (low + high + 1) >> 1

    if (offsets[mid] <= position) {
      low = mid
    } else {
      high = mid - 1
    }
  }

  return Math.max(low, 0)
}

export function getScrollAnchor(offsets: readonly number[], scrollLeft: number): ScrollAnchor {
  const index = findIndexAt(offsets, scrollLeft)
  const size = offsets[index + 1] - offsets[index]

  return {
    index,
    progress: size > 0 ? (scrollLeft - offsets[index]) / size : 0,
  }
}

export function getAnchorPosition(offsets: readonly number[], anchor: ScrollAnchor) {
  const index = Math.min(anchor.index, offsets.length - 2)

  if (index < 0) {
    return 0
  }

  return offsets[index] + anchor.progress * (offsets[index + 1] - offsets[index])
}
