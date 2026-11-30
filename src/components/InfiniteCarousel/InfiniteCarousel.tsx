import type { CSSProperties } from 'react'
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll'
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
  /** Images to loop through. `width` and `height` are used for the aspect ratio. */
  images: readonly CarouselImage[]
  /** Builds the image URL for the rendered size. Defaults to `image.src`. */
  getSrc?: (image: CarouselImage, size: ImageSize) => string
  /** Space between slides in px. Defaults to `16`. */
  gap?: number
  /** Class for the scroll container. Use it to override the height. */
  className?: string
  style?: CSSProperties
  /** Accessible name for the carousel. Defaults to `'Image carousel'`. */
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
  const aspectRatios = images.map((image) => image.width / image.height)
  const { containerRef, height, slides, trackWidth, handlers } = useInfiniteScroll<HTMLDivElement>({ aspectRatios, gap })

  return (
    <div
      ref={containerRef}
      className={[styles.carousel, className].filter(Boolean).join(' ')}
      style={style}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      {...handlers}
    >
      <div className={styles.track} style={{ width: trackWidth }}>
        {slides.map((slide) => {
          const image = images[slide.index]
          const size = { width: slide.width, height }
          const src = getSrc ? getSrc(image, size) : image.src

          return (
            <div
              key={slide.key}
              className={styles.slide}
              style={{ width: slide.width, transform: `translateX(${slide.left}px)` }}
            >
              <img
                className={styles.image}
                src={src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                decoding="async"
                draggable={false}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
