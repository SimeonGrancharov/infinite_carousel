import { useEffect, type RefObject } from "react";

const FRICTION = 0.92;
const GAIN = 0.1;
const MAX_VELOCITY = 120;
const MIN_VELOCITY = 0.1;
const FRAME_DURATION = 1000 / 60;
const LINE_HEIGHT = 16;

function getWheelDelta(event: WheelEvent, element: HTMLElement) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
    return event.deltaY * LINE_HEIGHT;
  }

  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    return event.deltaY * element.clientWidth;
  }

  return event.deltaY;
}

export function useWheelMomentum(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    let velocity = 0;
    let position = 0;
    let lastWritten = 0;
    let lastTime = 0;
    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      velocity = 0;
    };

    const step = (time: number) => {
      const frames =
        Math.max(0, Math.min(time - lastTime, 100)) / FRAME_DURATION;
      const maxPosition = element.scrollWidth - element.clientWidth;
      const externalShift = element.scrollLeft - lastWritten;

      if (Math.abs(externalShift) > 1) {
        position += externalShift;
      }

      lastTime = time;
      position = Math.min(
        Math.max(position + velocity * frames, 0),
        maxPosition,
      );
      velocity *= FRICTION ** frames;
      element.scrollLeft = position;
      lastWritten = element.scrollLeft;

      const hitStart = position === 0 && velocity < 0;
      const hitEnd = position === maxPosition && velocity > 0;

      if (Math.abs(velocity) < MIN_VELOCITY || hitStart || hitEnd) {
        stop();

        return;
      }

      frame = requestAnimationFrame(step);
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || element.scrollWidth <= element.clientWidth) {
        return;
      }

      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
        stop();

        return;
      }

      event.preventDefault();

      const delta = getWheelDelta(event, element);

      if (Math.sign(delta) !== Math.sign(velocity)) {
        velocity = 0;
      }

      velocity = Math.min(
        Math.max(velocity + delta * GAIN, -MAX_VELOCITY),
        MAX_VELOCITY,
      );

      if (!frame) {
        position = element.scrollLeft;
        lastWritten = position;
        lastTime = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    element.addEventListener("touchstart", stop, { passive: true });
    element.addEventListener("pointerdown", stop);

    return () => {
      stop();
      element.removeEventListener("wheel", handleWheel);
      element.removeEventListener("touchstart", stop);
      element.removeEventListener("pointerdown", stop);
    };
  }, [ref]);
}
