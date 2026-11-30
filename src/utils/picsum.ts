import type { CarouselImage, ImageSize } from '../components/InfiniteCarousel/InfiniteCarousel'
import type { PicsumImage } from '../types/picsum'

const API_URL = 'https://picsum.photos'
const SIZE_STEP = 400
const PAGE_SIZE = 100

export async function fetchPicsumImages(count: number, signal?: AbortSignal) {
  const pages = Math.ceil(count / PAGE_SIZE)

  const results = await Promise.all(
    Array.from({ length: pages }, async (_, page) => {
      const response = await fetch(`${API_URL}/v2/list?page=${page + 1}&limit=${PAGE_SIZE}`, { signal })

      if (!response.ok) {
        throw new Error(`Failed to load images (${response.status})`)
      }

      return (await response.json()) as PicsumImage[]
    }),
  )

  return results.flat().slice(0, count)
}

export function toCarouselImage(image: PicsumImage): CarouselImage {
  return {
    id: image.id,
    src: image.download_url,
    width: image.width,
    height: image.height,
    alt: `Photo by ${image.author}`,
  }
}

export function getPicsumSrc(image: CarouselImage, size: ImageSize) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const height = Math.ceil((size.height * dpr) / SIZE_STEP) * SIZE_STEP
  const width = Math.round((height * image.width) / image.height)

  return `${API_URL}/id/${image.id}/${width}/${height}.webp`
}
