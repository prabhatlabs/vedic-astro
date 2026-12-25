export type ChartStyle = "north" | "south";

export type HouseGeometry = {
  house: number;
  points: string;
  sign: { x: number; y: number };
  planets: { x: number; y: number };
};

const SIZE = 400;

function poly(points: Array<[number, number]>): string {
  return points.map(([x, y]) => `${x},${y}`).join(" ");
}

export const NORTH_INDIAN_SIZE = SIZE;

// North Indian kundli: house 1 is the top diamond, then houses run counterclockwise.
// Kendras 1, 4, 7, 10 are diamonds; the other houses are corner or side triangles.
export const NORTH_INDIAN_LAYOUT: HouseGeometry[] = [
  {
    house: 1,
    points: poly([
      [200, 0],
      [300, 100],
      [200, 200],
      [100, 100],
    ]),
    sign: { x: 200, y: 70 },
    planets: { x: 200, y: 122 },
  },
  {
    house: 2,
    points: poly([
      [0, 0],
      [200, 0],
      [100, 100],
    ]),
    sign: { x: 88, y: 28 },
    planets: { x: 72, y: 58 },
  },
  {
    house: 3,
    points: poly([
      [0, 0],
      [100, 100],
      [0, 200],
    ]),
    sign: { x: 28, y: 88 },
    planets: { x: 56, y: 112 },
  },
  {
    house: 4,
    points: poly([
      [0, 200],
      [100, 100],
      [200, 200],
      [100, 300],
    ]),
    sign: { x: 70, y: 200 },
    planets: { x: 92, y: 228 },
  },
  {
    house: 5,
    points: poly([
      [0, 200],
      [100, 300],
      [0, 400],
    ]),
    sign: { x: 28, y: 312 },
    planets: { x: 56, y: 288 },
  },
  {
    house: 6,
    points: poly([
      [0, 400],
      [100, 300],
      [200, 400],
    ]),
    sign: { x: 88, y: 372 },
    planets: { x: 72, y: 342 },
  },
  {
    house: 7,
    points: poly([
      [200, 400],
      [100, 300],
      [200, 200],
      [300, 300],
    ]),
    sign: { x: 200, y: 330 },
    planets: { x: 200, y: 278 },
  },
  {
    house: 8,
    points: poly([
      [200, 400],
      [300, 300],
      [400, 400],
    ]),
    sign: { x: 312, y: 372 },
    planets: { x: 328, y: 342 },
  },
  {
    house: 9,
    points: poly([
      [400, 400],
      [300, 300],
      [400, 200],
    ]),
    sign: { x: 372, y: 312 },
    planets: { x: 344, y: 288 },
  },
  {
    house: 10,
    points: poly([
      [400, 200],
      [300, 300],
      [200, 200],
      [300, 100],
    ]),
    sign: { x: 330, y: 200 },
    planets: { x: 308, y: 228 },
  },
  {
    house: 11,
    points: poly([
      [400, 200],
      [300, 100],
      [400, 0],
    ]),
    sign: { x: 372, y: 88 },
    planets: { x: 344, y: 112 },
  },
  {
    house: 12,
    points: poly([
      [400, 0],
      [300, 100],
      [200, 0],
    ]),
    sign: { x: 312, y: 28 },
    planets: { x: 328, y: 58 },
  },
];

export function northIndianHouse(house: number): HouseGeometry {
  const found = NORTH_INDIAN_LAYOUT.find((entry) => entry.house === house);
  if (!found) {
    throw new Error(`Unknown North Indian house ${house}`);
  }
  return found;
}

export function rashiForHouse(lagnaRashiIndex: number, house: number): number {
  return ((lagnaRashiIndex + house - 1) % 12) + 1;
}
