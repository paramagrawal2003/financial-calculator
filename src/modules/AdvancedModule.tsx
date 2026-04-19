import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { NumberListInput } from '../components/NumberListInput';
import { convexity, macaulayDuration, modifiedDuration, optionPayoff } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { csvToList, listToCsv, normalizeCount, parseStrictNumbers } from '../utils/listFields';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  cfCount: '5',
  cashFlows: '5, 5, 5, 5, 105',
  ytm: '4.2',
  freq: '1',
  shockBp: '50',
  price0: '100',
  priceUp: '97.9',
  priceDown: '102.3',
  spot: '115',
  strike: '100',
  optionType: 'call',
  spread: '0.8'
};

export function AdvancedModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const count = normalizeCount(state.cfCount, 5);
  const cashFlowList = csvToList(state.cashFlows, count);

  const calculate = () => {
    const parsed = parseStrictNumbers(cashFlowList, 'Cash flow');
    if (!parsed.numbers) {
      onRecord({ label: 'Level III Error', result: parsed.error ?? 'Invalid cash flow input.', inputs: state });
      return;
    }

    const cfs = parsed.numbers;
    const ytm = parseNumber(state.ytm);
    const freq = parseNumber(state.freq);
    const mac = macaulayDuration(cfs, ytm, freq);
    const mod = modifiedDuration(cfs, ytm, freq);
    const conv = convexity(cfs, ytm, freq);
    const shift = parseNumber(state.shockBp) / 10000;
    const eff = (parseNumber(state.priceDown) - parseNumber(state.priceUp)) / (2 * parseNumber(state.price0) * shift);
    const krdProxy = eff * 0.6;
    const oasProxy = ytm - parseNumber(state.spread);
    const payoff = optionPayoff(state.optionType as 'call' | 'put', parseNumber(state.spot), parseNumber(state.strike));

    onRecord({
      label: 'Level III Toolkit',
      result: `MacD ${fmt(mac, 4)} | ModD ${fmt(mod, 4)} | Conv ${fmt(conv, 4)} | EffD ${fmt(eff, 4)} | KRD~ ${fmt(krdProxy, 4)} | OAS~ ${fmt(oasProxy, 4)}% | ${state.optionType} payoff ${fmt(payoff, 2)}`,
      formula: studyMode ? 'EffDur=(P- - P+)/(2*P0*dy). OAS helper shown as spread-adjusted yield proxy for intuition.' : undefined,
      inputs: state
    });
  };

  useModuleHotkey(calculate);

  return (
    <CalculatorCard
      title="CFA Level III Advanced Tools"
      description="Duration, convexity, effective duration, key-rate proxy, OAS helper, and option payoff."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Choose the number of bond cash flows, then fill each cash flow value.</p>}
    >
      <NumberListInput
        label="Bond Cash Flows"
        itemPrefix="CF"
        count={count}
        values={cashFlowList}
        hint="Default is 5 boxes."
        onCountChange={(n) => {
          const nextCount = normalizeCount(n, 5);
          onStateChange({
            ...state,
            cfCount: String(nextCount),
            cashFlows: listToCsv(csvToList(state.cashFlows, nextCount))
          });
        }}
        onValuesChange={(values) => set('cashFlows', listToCsv(values))}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="YTM (%)" value={state.ytm} onChange={(v) => set('ytm', v)} />
        <InputField label="Frequency" value={state.freq} onChange={(v) => set('freq', v)} />
        <InputField label="Shock (bp)" value={state.shockBp} onChange={(v) => set('shockBp', v)} />
        <InputField label="P0" value={state.price0} onChange={(v) => set('price0', v)} />
        <InputField label="P+" value={state.priceUp} onChange={(v) => set('priceUp', v)} />
        <InputField label="P-" value={state.priceDown} onChange={(v) => set('priceDown', v)} />
        <InputField label="Spread Input (%)" value={state.spread} onChange={(v) => set('spread', v)} />
        <InputField label="Spot (Option)" value={state.spot} onChange={(v) => set('spot', v)} />
        <InputField label="Strike (Option)" value={state.strike} onChange={(v) => set('strike', v)} />
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">Option Type</span>
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={state.optionType} onChange={(e) => set('optionType', e.target.value)}>
            <option value="call">Call</option>
            <option value="put">Put</option>
          </select>
        </label>
      </div>
    </CalculatorCard>
  );
}
