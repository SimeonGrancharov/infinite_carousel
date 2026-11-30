import type { CSSProperties } from 'react'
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
  const height = 400

  return (
    <div
      className={[styles.carousel, className].filter(Boolean).join(' ')}
      style={{ '--carousel-gap': `${gap}px`, ...style } as CSSProperties}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
    >
      {images.map((image) => {
        const width = (image.width / image.height) * height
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
