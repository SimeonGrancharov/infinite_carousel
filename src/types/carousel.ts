export type ScrollAnchor = {
  lapIndex: number;
  slideIndex: number;
  progress: number;
};

export type LoopLayout = {
  lapCount: number;
  trackWidth: number;
  middlePosition: number;
};

export type VisibleSlideRange = {
  start: number;
  end: number;
};

export type RangeBounds = {
  fromMin: number;
  fromMax: number;
  toMin: number;
  toMax: number;
};

export type VisibleSlide = {
  key: number;
  index: number;
  left: number;
  width: number;
};
