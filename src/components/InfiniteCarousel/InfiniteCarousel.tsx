import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useElementSize } from '../../hooks/useElementSize'
import { useWheelMomentum } from '../../hooks/useWheelMomentum'
import { getAnchorPosition, getOffsets, getScrollAnchor, type ScrollAnchor } from '../../utils/carouselLayout'
import styles from './InfiniteCarousel.module.css'

export type CarouselImage = {
  id: string
  src: string
  width: number
  height: number
  alt: string
}

export type ImageSize = {
  width: number
  height: number
}

export type InfiniteCarouselProps = {
  images: readonly CarouselImage[]
  getSrc?: (image: CarouselImage, size: ImageSize) => string
  gap?: number
  overscan?: number
  className?: string
  style?: CSSProperties
  label?: string
}

export function InfiniteCarousel({
  images,
  getSrc,
  gap = 16,
  className,
  style,
  label = 'Image carousel',
}: InfiniteCarouselProps) {
  const [containerRef, { height }] = useElementSize<HTMLDivElement>()
  const anchorRef = useRef<ScrollAnchor>({ index: 0, progress: 0 })

  useWheelMomentum(containerRef)

  const widths = images.map((image) => (image.width / image.height) * height)
  const offsets = getOffsets(widths, gap)

  useLayoutEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    container.scrollLeft = getAnchorPosition(offsets, anchorRef.current)
  }, [containerRef, offsets])

  const handleScroll = () => {
    const container = containerRef.current

    if (!container) {
      return
    }

    anchorRef.current = getScrollAnchor(offsets, container.scrollLeft)
  }

  return (
    <div
      ref={containerRef}
      className={[styles.carousel, className].filter(Boolean).join(' ')}
      style={{ '--carousel-gap': `${gap}px`, ...style } as CSSProperties}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onScroll={handleScroll}
    >
      {images.map((image, index) => {
        const width = widths[index]
        const src = getSrc ? getSrc(image, { width, height }) : image.src

        return (
          <div key={image.id} className={styles.slide} style={{ width }}>
            <img
              className={styles.image}
              src={src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
        )
      })}
    </div>
  )
}
