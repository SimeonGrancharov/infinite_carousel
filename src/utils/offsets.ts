export function getOffsets(widths: readonly number[], gap: number) {
  const offsets = new Array<number>(widths.length + 1);

  offsets[0] = 0;

  for (let index = 0; index < widths.length; index++) {
    offsets[index + 1] = offsets[index] + widths[index] + gap;
  }

  return offsets;
}

export function findSlideIndexAt(
  offsets: readonly number[],
  positionInLap: number,
) {
  let lowIndex = 0;
  let highIndex = offsets.length - 2;

  while (lowIndex < highIndex) {
    const middleIndex = (lowIndex + highIndex + 1) >> 1;

    if (offsets[middleIndex] <= positionInLap) {
      lowIndex = middleIndex;
    } else {
      highIndex = middleIndex - 1;
    }
  }

  return Math.max(lowIndex, 0);
}

export function getGlobalSlideStart(
  offsets: readonly number[],
  globalIndex: number,
) {
  const slideCount = offsets.length - 1;
  const lapIndex = Math.floor(globalIndex / slideCount);

  return lapIndex * offsets[slideCount] + offsets[globalIndex % slideCount];
}

export function getGlobalIndex(offsets: readonly number[], position: number) {
  const slideCount = offsets.length - 1;
  const lapWidth = offsets[slideCount];
  const lapIndex = Math.floor(position / lapWidth);

  return (
    lapIndex * slideCount +
    findSlideIndexAt(offsets, position - lapIndex * lapWidth)
  );
}
