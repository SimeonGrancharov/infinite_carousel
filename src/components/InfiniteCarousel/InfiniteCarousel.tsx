import { useMemo, type CSSProperties, type SyntheticEvent } from 'react'
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll'
import { usePreloadImages } from '../../hooks/usePreloadImages'
import { getPreloadIndexes } from '../../utils/range'
import styles from './InfiniteCarousel.module.css'

const PRELOAD_SLIDES = 12

export type CarouselImage = {
  src: string
  width: number
  height: number
  alt: string
}

export type InfiniteCarouselProps = {
  /** Images to loop through. `width` and `height` are used for the aspect ratio. */
  images: readonly CarouselImage[]
  /** Space between slides in px. Defaults to `16`. */
  gap?: number
  /** Class for the scroll container. Set `--carousel-height` on it to change the height. */
  className?: string
  style?: CSSProperties
  /** Accessible name for the carousel. Defaults to `'Image carousel'`. */
  label?: string
}

function getAspectRatio(image: CarouselImage) {
  if (image.width > 0 && image.height > 0) {
    return image.width / image.height
  }

  return 1
}

function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.dataset.loaded = 'true'
}

export function InfiniteCarousel({
  images,
  gap = 16,
  className,
  style,
  label = 'Image carousel',
}: InfiniteCarouselProps) {
  const aspectRatios = useMemo(
    () => images.map(getAspectRatio),
    [images],
  )
  const { containerRef, visibleSlidesRange, slides, trackWidth, handlers } = useInfiniteScroll<HTMLDivElement>({ aspectRatios, gap })
  const preloadSources = useMemo(
    () =>
      getPreloadIndexes(visibleSlidesRange, images.length, PRELOAD_SLIDES).map(
        (index) => images[index].src,
      ),
    [visibleSlidesRange, images],
  )

  usePreloadImages(preloadSources)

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

          return (
            <div
              key={slide.key}
              className={styles.slide}
              style={{ width: slide.width, transform: `translateX(${slide.left}px)` }}
            >
              <img
                className={styles.image}
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                decoding="async"
                draggable={false}
                onLoad={handleImageLoad}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
