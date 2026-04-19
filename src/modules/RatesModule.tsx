import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { NumberListInput } from '../components/NumberListInput';
import { bootstrapSpotRate, effectiveToNominal, forwardRate, nominalToEffective } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { csvToList, listToCsv, normalizeCount, parseOptionalNumbers } from '../utils/listFields';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  nominal: '8',
  effective: '8.3',
  m: '12',
  s1: '3.1',
  s2: '4.0',
  t1: '1',
  t2: '2',
  bondPrice: '97',
  coupon: '4',
  years: '2',
  knownSpotCount: '5',
  knownSpots: '2.8'
};

export function RatesModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const spotCount = normalizeCount(state.knownSpotCount, 5);
  const knownSpotList = csvToList(state.knownSpots, spotCount);

  const calculate = () => {
    const m = parseNumber(state.m);
    const nomEff = nominalToEffective(parseNumber(state.nominal), m);
    const effNom = effectiveToNominal(parseNumber(state.effective), m);
    const fwd = forwardRate(parseNumber(state.s1), parseNumber(state.s2), parseNumber(state.t1), parseNumber(state.t2));
    const known = parseOptionalNumbers(knownSpotList);
    const boot = bootstrapSpotRate(parseNumber(state.bondPrice), parseNumber(state.coupon), parseNumber(state.years), known) * 100;

    onRecord({
      label: 'Rate Toolkit',
      result: `Nom->Eff ${fmt(nomEff, 4)}% | Eff->Nom ${fmt(effNom, 4)}% | Fwd ${fmt(fwd, 4)}% | Bootstrapped Spot ${fmt(boot, 4)}%`,
      formula: studyMode ? 'Forward f(t1,t2)=((1+s2)^t2/(1+s1)^t1)^(1/(t2-t1))-1; convert nominal/effective by compounding.' : undefined,
      inputs: state
    });
  };

  useModuleHotkey(calculate);

  return (
    <CalculatorCard
      title="Interest Rate / Term Structure"
      description="Conversion, forwards, and quick bootstrapping helper."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Bootstrapping helper assumes annual coupon bond and uses whatever known spots you fill.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InputField label="Nominal (%)" value={state.nominal} onChange={(v) => set('nominal', v)} />
        <InputField label="Effective (%)" value={state.effective} onChange={(v) => set('effective', v)} />
        <InputField label="Compounding m" value={state.m} onChange={(v) => set('m', v)} />
        <InputField label="Spot s1 (%)" value={state.s1} onChange={(v) => set('s1', v)} />
        <InputField label="Spot s2 (%)" value={state.s2} onChange={(v) => set('s2', v)} />
        <InputField label="t1" value={state.t1} onChange={(v) => set('t1', v)} />
        <InputField label="t2" value={state.t2} onChange={(v) => set('t2', v)} />
        <InputField label="Bond Price" value={state.bondPrice} onChange={(v) => set('bondPrice', v)} />
        <InputField label="Coupon (%)" value={state.coupon} onChange={(v) => set('coupon', v)} />
        <InputField label="Years" value={state.years} onChange={(v) => set('years', v)} />
      </div>

      <NumberListInput
        label="Known Spot Rates (%)"
        itemPrefix="Spot"
        count={spotCount}
        values={knownSpotList}
        hint="Default 5 boxes. You can leave extra boxes blank."
        onCountChange={(n) => {
          const nextCount = normalizeCount(n, 5);
          onStateChange({
            ...state,
            knownSpotCount: String(nextCount),
            knownSpots: listToCsv(csvToList(state.knownSpots, nextCount))
          });
        }}
        onValuesChange={(values) => set('knownSpots', listToCsv(values))}
      />
    </CalculatorCard>
  );
}
