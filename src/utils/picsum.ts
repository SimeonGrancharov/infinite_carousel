import type { CarouselImage, ImageSize } from '../components/InfiniteCarousel/InfiniteCarousel'
import type { PicsumImage } from '../types/picsum'

const API_URL = 'https://picsum.photos'
const SIZE_STEP = 400
const PAGE_SIZE = 100
const TOTAL_PAGES = 10

function shuffle<T>(items: T[]) {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = result[i]

    result[i] = result[j]
    result[j] = temp
  }

  return result
}

async function fetchPage(page: number, signal?: AbortSignal) {
  const response = await fetch(`${API_URL}/v2/list?page=${page}&limit=${PAGE_SIZE}`, { signal })

  if (!response.ok) {
    throw new Error(`Failed to load images (${response.status})`)
  }

  return (await response.json()) as PicsumImage[]
}

export async function fetchPicsumImages(count: number, signal?: AbortSignal) {
  const pageCount = Math.min(Math.ceil(count / PAGE_SIZE), TOTAL_PAGES)
  const firstPage = 1 + Math.floor(Math.random() * (TOTAL_PAGES - pageCount + 1))
  const pages = Array.from({ length: pageCount }, (_, i) => firstPage + i)
  const results = await Promise.all(pages.map((page) => fetchPage(page, signal)))

  return shuffle(results.flat()).slice(0, count)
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
