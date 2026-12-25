/** Đỉnh trục tròn số, để vạch giữa trục cũng là số tròn. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const unit = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 4, 5, 6, 8, 10].find((s) => s * unit >= value)!;
  return step * unit;
}
