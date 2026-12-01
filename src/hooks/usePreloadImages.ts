import { useEffect, useRef } from "react";

export function usePreloadImages(sources: readonly string[]) {
  const preloadedRef = useRef(new Set<string>());

  useEffect(() => {
    const preloaded = preloadedRef.current;

    for (const source of sources) {
      if (preloaded.has(source)) {
        continue;
      }

      const image = new Image();

      image.decoding = "async";
      image.src = source;
      preloaded.add(source);
    }
  }, [sources]);
}
