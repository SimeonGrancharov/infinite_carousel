import { useState } from "react";
import { InfiniteCarousel } from "./components/InfiniteCarousel/InfiniteCarousel";
import { usePicsumImages } from "./hooks/usePicsumImages";
import styles from "./App.module.css";

const IMAGE_COUNTS = [12, 100, 993, 5000];

export default function App() {
  const [imageCount, setImageCount] = useState(IMAGE_COUNTS[0]);
  const { isLoading, images, error } = usePicsumImages(imageCount);

  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Infinite Carousel</h1>

      <div className={styles.toggle} role="group" aria-label="Number of images">
        {IMAGE_COUNTS.map((count) => (
          <button
            key={count}
            type="button"
            className={styles.option}
            aria-pressed={count === imageCount}
            onClick={() => setImageCount(count)}
          >
            {count.toLocaleString()}
          </button>
        ))}
      </div>

      {isLoading && <p className={styles.message}>Loading images...</p>}
      {error && <p className={styles.message}>{error}</p>}
      {images && <InfiniteCarousel images={images} />}
    </main>
  );
}
