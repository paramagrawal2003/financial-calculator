import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { NumberListInput } from '../components/NumberListInput';
import { calculateMIRR, calculateNPV, solveIRR } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { csvToList, listToCsv, normalizeCount, parseStrictNumbers } from '../utils/listFields';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  rate: '10',
  financeRate: '8',
  reinvestRate: '10',
  cfCount: '5',
  cashFlows: '-1000, 200, 300, 400, 500'
};

export function CashFlowModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const count = normalizeCount(state.cfCount, 5);
  const cashFlowList = csvToList(state.cashFlows, count);

  const calculate = () => {
    const parsed = parseStrictNumbers(cashFlowList, 'Cash flow');
    if (!parsed.numbers) {
      onRecord({ label: 'Cash Flow Error', result: parsed.error ?? 'Invalid cash flow input.', inputs: state });
      return;
    }

    const cfs = parsed.numbers;
    const npv = calculateNPV(parseNumber(state.rate), cfs);
    const irr = solveIRR(cfs) * 100;
    const mirr = calculateMIRR(cfs, parseNumber(state.financeRate), parseNumber(state.reinvestRate));

    onRecord({
      label: 'NPV / IRR / MIRR',
      result: `NPV ${fmt(npv, 6)} | IRR ${fmt(irr, 4)}% | MIRR ${fmt(mirr, 4)}%`,
      formula: studyMode ? 'NPV = sum of CF_t/(1+r)^t; IRR solves NPV=0; MIRR uses finance/reinvestment rates.' : undefined,
      inputs: state
    });
  };

  useModuleHotkey(calculate);

  return (
    <CalculatorCard
      title="Cash Flow Analysis"
      description="Uneven cash flows, sign convention support, and schedule-based valuation."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Set number of cash flow entries first, then fill each box from t0 onward.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="Discount Rate (%)" value={state.rate} onChange={(v) => set('rate', v)} />
        <InputField label="Finance Rate (%)" value={state.financeRate} onChange={(v) => set('financeRate', v)} />
        <InputField label="Reinvest Rate (%)" value={state.reinvestRate} onChange={(v) => set('reinvestRate', v)} />
      </div>

      <NumberListInput
        label="Cash Flow Schedule"
        itemPrefix="CF"
        count={count}
        values={cashFlowList}
        hint="Default is 5 boxes. Increase/decrease count as needed."
        onCountChange={(n) => {
          const nextCount = normalizeCount(n, 5);
          const resized = csvToList(state.cashFlows, nextCount);
          onStateChange({ ...state, cfCount: String(nextCount), cashFlows: listToCsv(resized) });
        }}
        onValuesChange={(values) => set('cashFlows', listToCsv(values))}
      />

      <div className="flex gap-2">
        <button className="rounded-lg border border-slate-300 px-3 py-1 text-xs" type="button" onClick={() => onStateChange(defaults)}>Preset: Project A</button>
        <button
          className="rounded-lg border border-slate-300 px-3 py-1 text-xs"
          type="button"
          onClick={() => onStateChange({ ...defaults, cfCount: '6', cashFlows: '-50000, 8000, 12000, 14000, 18000, 22000', rate: '9' })}
        >
          Preset: Uneven 6Y
        </button>
      </div>
    </CalculatorCard>
  );
}
