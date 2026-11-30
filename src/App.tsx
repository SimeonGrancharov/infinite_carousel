import { InfiniteCarousel } from './components/InfiniteCarousel/InfiniteCarousel'
import { usePicsumImages } from './hooks/usePicsumImages'
import { getPicsumSrc } from './utils/picsum'
import styles from './App.module.css'

const IMAGE_COUNT = 30

export default function App() {
  const { isLoading, images, error } = usePicsumImages(IMAGE_COUNT)

  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Infinite Carousel</h1>

      {isLoading && <p className={styles.message}>Loading images...</p>}
      {error && <p className={styles.message}>{error}</p>}
      {images && <InfiniteCarousel images={images} getSrc={getPicsumSrc} />}
    </main>
  )
}
