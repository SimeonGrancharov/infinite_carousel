import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InfiniteCarousel, type CarouselImage } from "./InfiniteCarousel";

class FakeResizeObserver {
  observe() {}
  disconnect() {}
}

class FakeImage {
  src = "";
  decoding = "";
}

function createImages(count: number): CarouselImage[] {
  return Array.from({ length: count }, (_, index) => ({
    src: `https://images.test/${index}.webp`,
    width: index % 2 === 0 ? 1500 : 800,
    height: 1000,
    alt: `Photo ${index}`,
  }));
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  vi.stubGlobal("Image", FakeImage);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("InfiniteCarousel", () => {
  it("renders an accessible scroll region", () => {
    render(
      <InfiniteCarousel images={createImages(12)} label="Holiday photos" />,
    );

    expect(screen.getByRole("region", { name: "Holiday photos" })).toBeTruthy();
  });

  it("renders only the slides around the viewport for thousands of images", () => {
    render(<InfiniteCarousel images={createImages(5000)} />);

    const images = screen.getAllByRole("img");

    expect(images.length).toBeGreaterThan(0);
    expect(images.length).toBeLessThan(20);
  });

  it("sizes each slide from the image aspect ratio and the measured height", () => {
    render(<InfiniteCarousel images={createImages(12)} />);

    const wideSlide = screen.getAllByAltText("Photo 0")[0].parentElement;
    const tallSlide = screen.getAllByAltText("Photo 1")[0].parentElement;

    expect(wideSlide?.style.width).toBe("600px");
    expect(tallSlide?.style.width).toBe("320px");
  });

  it("repeats the images to fill the viewport when there are only a few", () => {
    render(<InfiniteCarousel images={createImages(2)} />);

    expect(screen.getAllByAltText("Photo 0").length).toBeGreaterThan(1);
  });

  it("marks an image as loaded so it can fade in", () => {
    render(<InfiniteCarousel images={createImages(3)} />);

    const image = screen.getAllByAltText("Photo 0")[0];

    expect(image.dataset.loaded).toBeUndefined();

    fireEvent.load(image);

    expect(image.dataset.loaded).toBe("true");
  });

  it("falls back to a square slide when an image has no valid size", () => {
    const images = [
      { src: "zero.webp", width: 0, height: 0, alt: "Zero" },
      { src: "infinite.webp", width: Infinity, height: 1000, alt: "Infinite" },
      { src: "missing.webp", width: Number.NaN, height: 500, alt: "Missing" },
    ];

    render(<InfiniteCarousel images={images} />);

    for (const alt of ["Zero", "Infinite", "Missing"]) {
      expect(screen.getAllByAltText(alt)[0].parentElement?.style.width).toBe(
        "400px",
      );
    }
  });

  it("renders nothing for an empty list", () => {
    render(<InfiniteCarousel images={[]} />);

    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });
});
