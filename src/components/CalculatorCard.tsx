import { ReactNode } from 'react';

interface CalculatorCardProps {
  title: string;
  description: string;
  result: string;
  onCalculate: () => void;
  onReset: () => void;
  formulaHelp: ReactNode;
  children: ReactNode;
}

export function CalculatorCard({
  title,
  description,
  result,
  onCalculate,
  onReset,
  formulaHelp,
  children
}: CalculatorCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
        <div className="min-w-[220px] rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-right text-slate-50">
          <p className="text-xs uppercase tracking-wide text-slate-300">Display</p>
          <p className="mt-1 text-2xl font-semibold">{result}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4">{children}</div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={onCalculate} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-50 hover:bg-slate-800">
          Calculate (Enter)
        </button>
        <button type="button" onClick={onReset} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
          Reset
        </button>
      </div>

      <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        <summary className="cursor-pointer font-semibold text-slate-800">Formula / Help</summary>
        <div className="mt-2">{formulaHelp}</div>
      </details>
    </section>
  );
}
