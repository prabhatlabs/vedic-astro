export type SouthCell = {
  rashiIndex: number;
  row: number;
  col: number;
};

export const SOUTH_INDIAN_SIZE = 400;
export const SOUTH_INDIAN_CELL = 100;

// Fixed-sign South Indian chart. Meena sits at the top-left, then signs run clockwise.
export const SOUTH_INDIAN_CELLS: SouthCell[] = [
  { rashiIndex: 11, row: 0, col: 0 },
  { rashiIndex: 0, row: 0, col: 1 },
  { rashiIndex: 1, row: 0, col: 2 },
  { rashiIndex: 2, row: 0, col: 3 },
  { rashiIndex: 10, row: 1, col: 0 },
  { rashiIndex: 3, row: 1, col: 3 },
  { rashiIndex: 9, row: 2, col: 0 },
  { rashiIndex: 4, row: 2, col: 3 },
  { rashiIndex: 8, row: 3, col: 0 },
  { rashiIndex: 7, row: 3, col: 1 },
  { rashiIndex: 6, row: 3, col: 2 },
  { rashiIndex: 5, row: 3, col: 3 },
];

export function southIndianCell(rashiIndex: number): SouthCell {
  const found = SOUTH_INDIAN_CELLS.find((cell) => cell.rashiIndex === rashiIndex);
  if (!found) {
    throw new Error(`Unknown South Indian rashi index ${rashiIndex}`);
  }
  return found;
}
