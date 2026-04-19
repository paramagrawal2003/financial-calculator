import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { amortizationSchedule } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  loan: '350000',
  rate: '6.2',
  years: '30',
  ppy: '12',
  selectedPeriod: '60'
};

export function AmortizationModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const calculate = () => {
    const sched = amortizationSchedule(parseNumber(state.loan), parseNumber(state.rate), parseNumber(state.years), parseNumber(state.ppy));
    const p = Math.max(1, Math.min(sched.length, Math.round(parseNumber(state.selectedPeriod))));
    const row = sched[p - 1];
    const totalInterest = sched.slice(0, p).reduce((a, r) => a + r.interest, 0);
    onRecord({
      label: `Amortization through P${p}`,
      result: `PMT ${fmt(sched[0].payment, 2)} | Interest ${fmt(row.interest, 2)} | Principal ${fmt(row.principal, 2)} | Bal ${fmt(row.balance, 2)} | Cum Int ${fmt(totalInterest, 2)}`,
      formula: studyMode ? 'Payment = Pr/[1-(1+r)^-n]. Each period: interest=balance*r, principal=payment-interest.' : undefined,
      inputs: state
    });
  };

  useModuleHotkey(calculate);
  return (
    <CalculatorCard
      title="Amortization"
      description="Loan schedule with period-level principal/interest detail."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Payment frequency can be monthly, quarterly, annual, etc. Select a period to inspect balance remaining.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="Loan Amount" value={state.loan} onChange={(v) => set('loan', v)} />
        <InputField label="Annual Rate (%)" value={state.rate} onChange={(v) => set('rate', v)} />
        <InputField label="Term (Years)" value={state.years} onChange={(v) => set('years', v)} />
        <InputField label="Payments / Year" value={state.ppy} onChange={(v) => set('ppy', v)} />
        <InputField label="Selected Period" value={state.selectedPeriod} onChange={(v) => set('selectedPeriod', v)} />
      </div>
    </CalculatorCard>
  );
}
