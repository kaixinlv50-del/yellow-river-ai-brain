export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

const rand = seededRandom(42);

export function generateTimeSeries(
  count: number,
  baseValue: number,
  variance: number,
  trend: number = 0
): number[] {
  const values: number[] = [];
  let val = baseValue;
  for (let i = 0; i < count; i++) {
    val += (rand() - 0.5) * variance + trend;
    val = Math.max(0, val);
    values.push(Math.round(val * 100) / 100);
  }
  return values;
}

export function generateTimestamps(count: number, hoursBack: number = 24): string[] {
  const now = new Date();
  const stamps: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const t = new Date(now.getTime() - i * (hoursBack / count) * 3600000);
    stamps.push(
      `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}`
    );
  }
  return stamps;
}

export function liveTick(baseValue: number, variance: number): number {
  const delta = (rand() - 0.5) * variance;
  return Math.round((baseValue + delta) * 100) / 100;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}
