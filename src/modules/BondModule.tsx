import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { InputField } from '../components/InputField';
import { accruedInterest, bondPrice, bondYTM, DayCount } from '../utils/finance';
import { fmt, parseNumber } from '../utils/format';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  mode: 'price',
  ytm: '5.25',
  coupon: '4.5',
  years: '7',
  freq: '2',
  par: '1000',
  cleanPrice: '980',
  settlement: '2026-04-19',
  lastCoupon: '2026-01-15',
  nextCoupon: '2026-07-15',
  dayCount: '30/360'
};

export function BondModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const calculate = () => {
    const freq = parseNumber(state.freq);
    const par = parseNumber(state.par);
    const coupon = parseNumber(state.coupon);
    const years = parseNumber(state.years);
    const ytm = parseNumber(state.ytm);

    const ai = accruedInterest(
      coupon,
      par,
      freq,
      new Date(state.lastCoupon),
      new Date(state.settlement),
      new Date(state.nextCoupon),
      state.dayCount as DayCount
    );

    if (state.mode === 'price') {
      const dirty = bondPrice(ytm, coupon, years, freq, par);
      const clean = dirty - ai;
      onRecord({
        label: 'Bond Pricing',
        result: `Clean ${fmt(clean, 4)} | Dirty ${fmt(dirty, 4)} | Accrued ${fmt(ai, 4)}`,
        formula: studyMode ? 'Price = PV(coupons) + PV(par); Clean = Dirty - Accrued.' : undefined,
        inputs: state
      });
    } else {
      const dirtyInput = parseNumber(state.cleanPrice) + ai;
      const solvedYtm = bondYTM(dirtyInput, coupon, years, freq, par);
      onRecord({
        label: 'Yield to Maturity',
        result: `${fmt(solvedYtm, 6)}%`,
        formula: studyMode ? 'Solve YTM from bond price iteratively with coupon discounting.' : undefined,
        inputs: state
      });
    }
  };

  useModuleHotkey(calculate);
  return (
    <CalculatorCard
      title="Bond Calculator"
      description="Bond price, YTM, accrued interest, and clean/dirty conversion."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Use settlement/coupon dates for accrued interest under 30/360 or ACT/ACT.</p>}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">Mode</span>
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={state.mode} onChange={(e) => set('mode', e.target.value)}>
            <option value="price">Price from YTM</option>
            <option value="ytm">YTM from Price</option>
          </select>
        </label>
        <InputField label="YTM (%)" value={state.ytm} onChange={(v) => set('ytm', v)} />
        <InputField label="Coupon Rate (%)" value={state.coupon} onChange={(v) => set('coupon', v)} />
        <InputField label="Years to Maturity" value={state.years} onChange={(v) => set('years', v)} />
        <InputField label="Frequency" value={state.freq} onChange={(v) => set('freq', v)} />
        <InputField label="Par Value" value={state.par} onChange={(v) => set('par', v)} />
        <InputField label="Clean Price (if solving YTM)" value={state.cleanPrice} onChange={(v) => set('cleanPrice', v)} />
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">Day Count</span>
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={state.dayCount} onChange={(e) => set('dayCount', e.target.value)}>
            <option>30/360</option>
            <option>ACT/ACT</option>
          </select>
        </label>
        <InputField label="Settlement" type="date" value={state.settlement} onChange={(v) => set('settlement', v)} />
        <InputField label="Last Coupon" type="date" value={state.lastCoupon} onChange={(v) => set('lastCoupon', v)} />
        <InputField label="Next Coupon" type="date" value={state.nextCoupon} onChange={(v) => set('nextCoupon', v)} />
      </div>
    </CalculatorCard>
  );
}
