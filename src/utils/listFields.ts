export function normalizeCount(raw: string | number, fallback = 5, min = 1, max = 30): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function csvToList(csv: string, count: number): string[] {
  const base = csv
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
  return Array.from({ length: count }).map((_, i) => base[i] ?? '');
}

export function listToCsv(values: string[]): string {
  return values.map((v) => v.trim()).join(', ');
}

export function parseStrictNumbers(values: string[], label: string): { numbers?: number[]; error?: string } {
  const out: number[] = [];
  for (let i = 0; i < values.length; i += 1) {
    const raw = values[i].trim();
    if (!raw.length) return { error: `${label} #${i + 1} is empty.` };
    const n = Number(raw);
    if (!Number.isFinite(n)) return { error: `${label} #${i + 1} is invalid.` };
    out.push(n);
  }
  return { numbers: out };
}

export function parseOptionalNumbers(values: string[]): number[] {
  return values
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isFinite(n));
}
