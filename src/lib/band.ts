// The woven band from the kaftan, as geometry.
// Read off the embroidery: a stepped diamond (outline only, a cross-shaped
// hollow inside) and a short vertical bar, framed by two fine rules. Every
// part sits on one square grid, so it scales cleanly at any size.

/** Outline cells of the stepped diamond: [column, row] on a 5 x 7 grid. */
export const DIAMOND: ReadonlyArray<readonly [number, number]> = [
  [2, 0],
  [1, 1], [3, 1],
  [0, 2], [4, 2],
  [0, 3], [4, 3],
  [0, 4], [4, 4],
  [1, 5], [3, 5],
  [2, 6],
];

/** One repeating tile of the band: 10 cells wide, 10 tall. */
export function bandTile(color: string): string {
  const cells = DIAMOND.map(([c, r]) => `<rect x="${c}" y="${r + 1.5}" width="1" height="1"/>`).join("");
  // The short bar, three cells tall, centred between two diamonds.
  const bar = `<rect x="7" y="3.5" width="1" height="3"/>`;
  const rules = `<rect x="0" y="0" width="10" height="0.5"/><rect x="0" y="9.5" width="10" height="0.5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10" shape-rendering="crispEdges" fill="${color}">${rules}${cells}${bar}</svg>`;
}

/** A CSS `background-image` value for the band in one colour. */
export function bandBackground(color: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(bandTile(color))}")`;
}
