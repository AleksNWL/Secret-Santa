/** Convert rubles (number, may have kopecks as fraction) to integer kopecks. */
export function rublesToKopecks(rubles: number): number {
  return Math.round(rubles * 100);
}

export function kopecksToRubles(kopecks: number | null | undefined): number | null {
  if (kopecks === null || kopecks === undefined) {
    return null;
  }
  return kopecks / 100;
}
