interface NumberListInputProps {
  label: string;
  count: number;
  values: string[];
  onCountChange: (count: number) => void;
  onValuesChange: (values: string[]) => void;
  itemPrefix?: string;
  min?: number;
  max?: number;
  hint?: string;
}

export function NumberListInput({
  label,
  count,
  values,
  onCountChange,
  onValuesChange,
  itemPrefix = 'Value',
  min = 1,
  max = 30,
  hint
}: NumberListInputProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">{label}</p>
          {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          Count
          <input
            type="number"
            min={min}
            max={max}
            className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900"
            value={count}
            onChange={(e) => onCountChange(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
        {Array.from({ length: count }).map((_, i) => (
          <label key={`${label}-${i}`} className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{itemPrefix} {i + 1}</span>
            <input
              type="number"
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900"
              value={values[i] ?? ''}
              onChange={(e) => {
                const next = [...values];
                next[i] = e.target.value;
                onValuesChange(next);
              }}
            />
          </label>
        ))}
      </div>
    </section>
  );
}
