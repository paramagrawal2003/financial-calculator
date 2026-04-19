import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { breakevenQty, marginFromRevenueCost, markupFromCostPrice } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  revenue: '150',
  cost: '95',
  price: '150',
  variableCost: '95',
  fixedCost: '20000',
  targetProfit: '12000'
};

export function MarginModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const calculate = () => {
    const margin = marginFromRevenueCost(parseNumber(state.revenue), parseNumber(state.cost));
    const markup = markupFromCostPrice(parseNumber(state.cost), parseNumber(state.price));
    const be = breakevenQty(parseNumber(state.fixedCost), parseNumber(state.price), parseNumber(state.variableCost));
    const targetQ =
      (parseNumber(state.fixedCost) + parseNumber(state.targetProfit)) /
      (parseNumber(state.price) - parseNumber(state.variableCost));
    onRecord({
      label: 'Margin / Breakeven',
      result: `Margin ${fmt(margin, 3)}% | Markup ${fmt(markup, 3)}% | BE Qty ${fmt(be, 2)} | Target Qty ${fmt(targetQ, 2)}`,
      formula: studyMode ? 'Breakeven Qty = Fixed / (Price - Variable). Target Qty adds desired profit to fixed costs.' : undefined,
      inputs: state
    });
  };

  useModuleHotkey(calculate);
  return (
    <CalculatorCard
      title="Profit Margin and Breakeven"
      description="Margin, markup, breakeven quantity, and target profit quantity."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Use per-unit price and variable cost for breakeven analysis.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="Revenue / Unit Price" value={state.revenue} onChange={(v) => { set('revenue', v); set('price', v); }} />
        <InputField label="Cost / Variable Cost" value={state.cost} onChange={(v) => { set('cost', v); set('variableCost', v); }} />
        <InputField label="Fixed Cost" value={state.fixedCost} onChange={(v) => set('fixedCost', v)} />
        <InputField label="Target Profit" value={state.targetProfit} onChange={(v) => set('targetProfit', v)} />
      </div>
    </CalculatorCard>
  );
}
