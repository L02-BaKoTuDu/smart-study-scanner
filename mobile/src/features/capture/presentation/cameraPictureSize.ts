/** Match the bounded OCR input contract without resizing a saved master. */
export function cameraPictureSize(sizes: readonly string[]): string | undefined {
  return sizes.map(value => {
    const match = /^(\d{1,6})x(\d{1,6})$/.exec(value);
    return { value, pixels: match ? Number(match[1]) * Number(match[2]) : 0 };
  }).filter(size => size.pixels > 0 && size.pixels <= 16_000_000)
    .sort((a,b) => b.pixels - a.pixels)[0]?.value;
}
