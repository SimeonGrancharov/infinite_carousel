import type { CarouselImage } from "../components/InfiniteCarousel/InfiniteCarousel";
import type { PicsumImage } from "../types/picsum";

const API_URL = "https://picsum.photos";
const PAGE_SIZE = 100;
const TOTAL_PAGES = 10;

function shuffle<T>(items: T[]) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];

    result[i] = result[j];
    result[j] = temp;
  }

  return result;
}

async function fetchPage(page: number, signal?: AbortSignal) {
  const response = await fetch(
    `${API_URL}/v2/list?page=${page}&limit=${PAGE_SIZE}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Failed to load images (${response.status})`);
  }

  return (await response.json()) as PicsumImage[];
}

export async function fetchPicsumImages(count: number, signal?: AbortSignal) {
  const pageCount = Math.min(Math.ceil(count / PAGE_SIZE), TOTAL_PAGES);
  const firstPage =
    1 + Math.floor(Math.random() * (TOTAL_PAGES - pageCount + 1));
  const pages = Array.from({ length: pageCount }, (_, i) => firstPage + i);
  const results = await Promise.all(
    pages.map((page) => fetchPage(page, signal)),
  );

  const images = shuffle(results.flat());

  if (images.length === 0) {
    return images;
  }

  return Array.from(
    { length: count },
    (_, index) => images[index % images.length],
  );
}

function getImageHeight() {
  return window.devicePixelRatio >= 1.5 ? 1200 : 600;
}

export function toCarouselImage(image: PicsumImage): CarouselImage {
  const height = getImageHeight();
  const width = Math.round((height * image.width) / image.height);

  return {
    src: `${API_URL}/id/${image.id}/${width}/${height}.webp`,
    width: image.width,
    height: image.height,
    alt: `Photo by ${image.author}`,
  };
}
