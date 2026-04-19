import { useMemo } from 'react';
import { CalculatorCard } from '../components/CalculatorCard';
import { NumberListInput } from '../components/NumberListInput';
import { correlation, linearRegression, mean, stdDev, variance } from '../utils/finance';
import { fmt } from '../utils/format';
import { csvToList, listToCsv, normalizeCount, parseStrictNumbers } from '../utils/listFields';
import { ModuleProps } from './common';
import { useModuleHotkey } from './useModuleHotkey';

const defaults = {
  obsCount: '5',
  x: '2, 4, 5, 7, 9',
  y: '1, 3, 4, 6, 8'
};

export function StatsModule({ savedState, onStateChange, onRecord, studyMode }: ModuleProps) {
  const state = useMemo(() => ({ ...defaults, ...savedState }), [savedState]);
  const set = (k: string, v: string) => onStateChange({ ...state, [k]: v });

  const count = normalizeCount(state.obsCount, 5);
  const xValues = csvToList(state.x, count);
  const yValues = csvToList(state.y, count);

  const calculate = () => {
    const xParsed = parseStrictNumbers(xValues, 'X');
    if (!xParsed.numbers) {
      onRecord({ label: 'Statistics Error', result: xParsed.error ?? 'Invalid X input.', inputs: state });
      return;
    }

    const yParsed = parseStrictNumbers(yValues, 'Y');
    if (!yParsed.numbers) {
      onRecord({ label: 'Statistics Error', result: yParsed.error ?? 'Invalid Y input.', inputs: state });
      return;
    }

    const x = xParsed.numbers;
    const y = yParsed.numbers;
    if (x.length < 2) {
      onRecord({ label: 'Statistics Error', result: 'Enter at least 2 observations.', inputs: state });
      return;
    }

    const reg = linearRegression(x, y);
    onRecord({
      label: 'Stats & Regression',
      result: `mean(x) ${fmt(mean(x), 4)} | sd(x) ${fmt(stdDev(x), 4)} | r ${fmt(correlation(x, y), 4)} | y=${fmt(reg.intercept, 4)}+${fmt(reg.slope, 4)}x`,
      formula: studyMode ? 'Sample variance uses n-1 denominator; regression slope = cov(x,y)/var(x).' : undefined,
      inputs: state,
      steps: studyMode ? [`var(x): ${fmt(variance(x), 6)}`] : undefined
    });
  };

  useModuleHotkey(calculate);

  return (
    <CalculatorCard
      title="Statistics and Regression"
      description="One-variable and two-variable stats with linear regression."
      result={savedState.lastResult ?? 'Ready'}
      onCalculate={calculate}
      onReset={() => onStateChange(defaults)}
      formulaHelp={<p>Choose observation count, then enter X and Y values in aligned boxes.</p>}
    >
      <NumberListInput
        label="X Series"
        itemPrefix="X"
        count={count}
        values={xValues}
        hint="Default is 5 boxes per variable."
        onCountChange={(n) => {
          const nextCount = normalizeCount(n, 5);
          onStateChange({
            ...state,
            obsCount: String(nextCount),
            x: listToCsv(csvToList(state.x, nextCount)),
            y: listToCsv(csvToList(state.y, nextCount))
          });
        }}
        onValuesChange={(values) => set('x', listToCsv(values))}
      />

      <NumberListInput
        label="Y Series"
        itemPrefix="Y"
        count={count}
        values={yValues}
        onCountChange={(n) => {
          const nextCount = normalizeCount(n, 5);
          onStateChange({
            ...state,
            obsCount: String(nextCount),
            x: listToCsv(csvToList(state.x, nextCount)),
            y: listToCsv(csvToList(state.y, nextCount))
          });
        }}
        onValuesChange={(values) => set('y', listToCsv(values))}
      />
    </CalculatorCard>
  );
}
