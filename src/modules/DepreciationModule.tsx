import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { decliningBalanceDep, straightLineDep, sumOfYearsDigitsDep } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  cost: '120000',
  salvage: '10000',
  life: '5'
};

export function DepreciationModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const calculate = () => {
    const cost = parseNumber(state.cost);
    const salvage = parseNumber(state.salvage);
    const life = parseNumber(state.life);
    const sl = straightLineDep(cost, salvage, life);
    const db = decliningBalanceDep(cost, salvage, life);
    const syd = sumOfYearsDigitsDep(cost, salvage, life);
    onRecord({
      label: 'Depreciation (Year 1)',
      result: `SL ${fmt(sl, 2)} | DB ${fmt(db[0], 2)} | SYD ${fmt(syd[0], 2)}`,
      formula: studyMode ? 'SL=(Cost-Salvage)/Life; DB uses declining rate; SYD allocates by remaining-life fraction.' : undefined,
      inputs: state
    });
  };
  useModuleHotkey(calculate);

  return (
    <CalculatorCard
      title="Depreciation"
      description="Straight-line, declining balance, and sum-of-years-digits."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Returns the Year 1 depreciation for each method to compare front-loading effects.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="Asset Cost" value={state.cost} onChange={(v) => set('cost', v)} />
        <InputField label="Salvage Value" value={state.salvage} onChange={(v) => set('salvage', v)} />
        <InputField label="Useful Life (Years)" value={state.life} onChange={(v) => set('life', v)} />
      </div>
    </CalculatorCard>
  );
}
