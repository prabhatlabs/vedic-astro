export function normalizeLongitude(longitude: number): number {
  const wrapped = longitude % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

export function angularDistance(a: number, b: number): number {
  const delta = Math.abs(normalizeLongitude(a) - normalizeLongitude(b));
  return Math.min(delta, 360 - delta);
}

export function reducedArc(delta: number): number {
  const normalized = normalizeLongitude(delta);
  return normalized > 180 ? 360 - normalized : normalized;
}

export function splitDegree(degreeInRashi: number): {
  degree: number;
  minute: number;
  second: number;
} {
  const totalSeconds = degreeInRashi * 3600;
  const degree = Math.floor(totalSeconds / 3600);
  const minute = Math.floor((totalSeconds - degree * 3600) / 60);
  const second = totalSeconds - degree * 3600 - minute * 60;
  return { degree, minute, second };
}
