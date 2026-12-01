# Infinite Carousel

An infinite image carousel in React. It loops in both directions, you move it only by scrolling, and it stays smooth whether you give it 12 images or 5,000.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:5173. The buttons at the top switch between 12, 100, 993 and 5,000 images. Picsum has roughly a thousand images, so the 5,000 option repeats them.

Other scripts:

```bash
npm test          # run the tests once
npm run test:watch
npm run lint
npm run build
```

## Usage

```tsx
const images = [
  { src: "/lake.webp", width: 3000, height: 2000, alt: "Lake at sunrise" },
  { src: "/city.webp", width: 1080, height: 1350, alt: "City at night" },
];

<InfiniteCarousel images={images} gap={16} />;
```

- `images` - what to show. Keep the array stable between renders (state, a constant or `useMemo`), since a new array means a new layout. `width` and `height` only need the right ratio, not the real pixel size. Images without a valid size are shown as squares.
- `gap` - space between slides in px (default `16`).
- `className` / `style` - for the scroll container. Change the height with the `--carousel-height` CSS variable (default `clamp(220px, 55vh, 560px)`).
- `label` - accessible name (default `"Image carousel"`).

The carousel doesn't know where images come from. All the Picsum code lives in the demo.
