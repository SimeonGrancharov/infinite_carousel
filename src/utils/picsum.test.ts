import { afterEach, describe, expect, it, vi } from "vitest";
import type { PicsumImage } from "../types/picsum";
import { fetchPicsumImages, toCarouselImage } from "./picsum";

function createImage(id: number): PicsumImage {
  return {
    id: String(id),
    author: `Author ${id}`,
    width: 3000,
    height: 2000,
    url: `https://unsplash.com/photos/${id}`,
    download_url: `https://picsum.photos/id/${id}/3000/2000`,
  };
}

function mockPages(pageSizes: Record<number, number>) {
  const fetchMock = vi.fn(async (url: string) => {
    const page = Number(new URL(url).searchParams.get("page"));
    const size = pageSizes[page] ?? 0;
    const images = Array.from({ length: size }, (_, index) =>
      createImage(page * 1000 + index),
    );

    return { ok: true, json: async () => images };
  });

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("toCarouselImage", () => {
  it("requests a size for regular screens that keeps the aspect ratio", () => {
    vi.stubGlobal("devicePixelRatio", 1);

    expect(toCarouselImage(createImage(7)).src).toBe(
      "https://picsum.photos/id/7/900/600.webp",
    );
  });

  it("requests a bigger size for high density screens", () => {
    vi.stubGlobal("devicePixelRatio", 2);

    expect(toCarouselImage(createImage(7))).toEqual({
      src: "https://picsum.photos/id/7/1800/1200.webp",
      width: 3000,
      height: 2000,
      alt: "Photo by Author 7",
    });
  });
});

describe("fetchPicsumImages", () => {
  it("fetches only the pages it needs", async () => {
    const fetchMock = mockPages({ 1: 100, 2: 100, 3: 100 });

    vi.spyOn(Math, "random").mockReturnValue(0);

    const images = await fetchPicsumImages(250);

    expect(images).toHaveLength(250);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("repeats the images when more are requested than exist", async () => {
    mockPages({ 1: 3 });
    vi.spyOn(Math, "random").mockReturnValue(0);

    const images = await fetchPicsumImages(7);
    const ids = images.map((image) => image.id);

    expect(images).toHaveLength(7);
    expect(new Set(ids).size).toBe(3);
  });

  it("throws when a page fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 500 })),
    );

    await expect(fetchPicsumImages(10)).rejects.toThrow(
      "Failed to load images (500)",
    );
  });
});
