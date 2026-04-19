import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { ModuleProps } from './common';
import { fmt, parseNumber } from '../utils/format';
import { solveTVM, TVMTarget } from '../utils/finance';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  target: 'FV',
  pv: '-10000',
  fv: '0',
  nYears: '5',
  iyAnnualPct: '8',
  pmt: '0',
  compounding: '1',
  annuityDue: 'false'
};

export function TVMModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const calculate = () => {
    const target = state.target as TVMTarget;
    const result = solveTVM(
      {
        pv: parseNumber(state.pv),
        fv: parseNumber(state.fv),
        nYears: parseNumber(state.nYears),
        iyAnnualPct: parseNumber(state.iyAnnualPct),
        pmt: parseNumber(state.pmt),
        compounding: Math.max(1, parseNumber(state.compounding)),
        annuityDue: state.annuityDue === 'true'
      },
      target
    );
    onRecord({
      label: `Solve ${target}`,
      result: fmt(result, 8),
      formula: studyMode ? 'TVM identity: PV(1+r)^N + PMT[(1+r)^N-1]/r*(due adj) + FV = 0' : undefined,
      steps: studyMode ? [`Target: ${target}`, `Compounding: ${state.compounding}x`] : undefined,
      inputs: state
    });
  };

  const reset = () => onStateChange(defaults);
  useModuleHotkey(calculate);

  return (
    <CalculatorCard
      title="Time Value of Money"
      description="BA II Plus-style TVM with solve-for-any-variable workflow."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={reset}
      formulaHelp={<p>Use sign convention: cash outflow negative, inflow positive. Supports ordinary annuity and annuity due.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">Solve For</span>
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={state.target} onChange={(e) => set('target', e.target.value)}>
            {['PV', 'FV', 'N', 'IY', 'PMT'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
        <InputField label="PV" value={state.pv} onChange={(v) => set('pv', v)} />
        <InputField label="FV" value={state.fv} onChange={(v) => set('fv', v)} />
        <InputField label="N (Years)" value={state.nYears} onChange={(v) => set('nYears', v)} />
        <InputField label="I/Y (% p.a.)" value={state.iyAnnualPct} onChange={(v) => set('iyAnnualPct', v)} />
        <InputField label="PMT" value={state.pmt} onChange={(v) => set('pmt', v)} />
        <InputField label="Compounding / Year" value={state.compounding} onChange={(v) => set('compounding', v)} />
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">Annuity Mode</span>
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={state.annuityDue} onChange={(e) => set('annuityDue', e.target.value)}>
            <option value="false">Ordinary</option>
            <option value="true">Due</option>
          </select>
        </label>
      </div>
      <div className="flex gap-2">
        <button className="rounded-lg border border-slate-300 px-3 py-1 text-xs" type="button" onClick={() => onStateChange(defaults)}>Preset: Lump Sum FV</button>
        <button
          className="rounded-lg border border-slate-300 px-3 py-1 text-xs"
          type="button"
          onClick={() =>
            onStateChange({
              ...defaults,
              target: 'PMT',
              pv: '-350000',
              fv: '0',
              nYears: '30',
              iyAnnualPct: '6.2',
              compounding: '12'
            })
          }
        >
          Preset: Mortgage PMT
        </button>
      </div>
    </CalculatorCard>
  );
}
