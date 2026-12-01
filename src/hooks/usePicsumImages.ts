import { useEffect, useState } from "react";
import type { CarouselImage } from "../components/InfiniteCarousel/InfiniteCarousel";
import { fetchPicsumImages, toCarouselImage } from "../utils/picsum";

type Result =
  | { count: number; images: CarouselImage[]; error?: undefined }
  | { count: number; images?: undefined; error: string };

export function usePicsumImages(count: number) {
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    const controller = new AbortController();

    fetchPicsumImages(count, controller.signal)
      .then((images) =>
        setResult({ count, images: images.map(toCarouselImage) }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setResult({
          count,
          error:
            error instanceof Error ? error.message : "Something went wrong",
        });
      });

    return () => controller.abort();
  }, [count]);

  const isLoading = result?.count !== count;

  return {
    isLoading,
    images: isLoading ? undefined : result.images,
    error: isLoading ? undefined : result.error,
  };
}
