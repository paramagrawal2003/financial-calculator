export function round(value: number, digits = 6): number {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function fmt(value: number, digits = 6): string {
  if (!Number.isFinite(value)) return 'Invalid';
  const rounded = round(value, digits);
  return rounded.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export function parseNumber(input: string): number {
  const n = Number(input);
  return Number.isFinite(n) ? n : NaN;
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n');
}
