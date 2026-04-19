import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  start: '2026-04-19',
  end: '2027-04-19',
  addDays: '90',
  mode: 'diff'
};

function dayDiff(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function DateModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const calculate = () => {
    const s = new Date(state.start);
    const e = new Date(state.end);
    const diff = dayDiff(s, e);
    const plus = new Date(s);
    plus.setDate(plus.getDate() + Number(state.addDays));
    const d1 = Math.min(30, s.getDate());
    const d2 = Math.min(30, e.getDate());
    const thirty360 = (e.getFullYear() - s.getFullYear()) * 360 + (e.getMonth() - s.getMonth()) * 30 + (d2 - d1);
    onRecord({
      label: 'Date Tools',
      result: `Actual days ${diff} | 30/360 days ${thirty360} | Start +${state.addDays}d = ${plus.toISOString().slice(0, 10)}`,
      formula: studyMode ? 'ACT count uses calendar days; 30/360 clamps day fields to 30.' : undefined,
      inputs: state
    });
  };

  useModuleHotkey(calculate);
  return (
    <CalculatorCard
      title="Date and Day-Count"
      description="Date difference, date arithmetic, and day-count helper."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Supports quick coupon period checks via actual day and 30/360 day difference.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="Start Date" type="date" value={state.start} onChange={(v) => set('start', v)} />
        <InputField label="End Date" type="date" value={state.end} onChange={(v) => set('end', v)} />
        <InputField label="Add/Subtract Days" value={state.addDays} onChange={(v) => set('addDays', v)} />
      </div>
    </CalculatorCard>
  );
}
