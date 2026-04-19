import { useEffect, useMemo, useState } from 'react';
import { HistoryPanel } from './components/HistoryPanel';
import { ModuleRail } from './components/ModuleRail';
import { MODULES } from './data/modules';
import { usePersistentState } from './hooks/usePersistentState';
import { AdvancedModule } from './modules/AdvancedModule';
import { AmortizationModule } from './modules/AmortizationModule';
import { BondModule } from './modules/BondModule';
import { CashFlowModule } from './modules/CashFlowModule';
import { DateModule } from './modules/DateModule';
import { DepreciationModule } from './modules/DepreciationModule';
import { MarginModule } from './modules/MarginModule';
import { RatesModule } from './modules/RatesModule';
import { StatsModule } from './modules/StatsModule';
import { TVMModule } from './modules/TVMModule';
import { CalculatorRecord, HistoryEntry, ModuleId } from './types';

type ModuleStateMap = Record<ModuleId, Record<string, string>>;

const emptyModuleState: ModuleStateMap = {
  tvm: {},
  cashflow: {},
  bond: {},
  rates: {},
  stats: {},
  amortization: {},
  dates: {},
  depreciation: {},
  margin: {},
  advanced: {}
};

function id() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [active, setActive] = useState<ModuleId>('tvm');
  const [history, setHistory] = usePersistentState<HistoryEntry[]>('cfa-history', []);
  const [moduleState, setModuleState] = usePersistentState<ModuleStateMap>('cfa-inputs', emptyModuleState);
  const [studyMode, setStudyMode] = usePersistentState<boolean>('cfa-study-mode', true);

  const activeMeta = useMemo(() => MODULES.find((m) => m.id === active)!, [active]);
  const favorites = history.filter((h) => h.favorite).slice(0, 5);
  const display = history[0]?.result ?? 'Ready';

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const inInput = activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA';

      if (e.altKey && /^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const idx = e.key === '0' ? 9 : Number(e.key) - 1;
        const target = MODULES[idx];
        if (target) setActive(target.id);
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        window.dispatchEvent(new Event('calculator:calculate'));
      }

      if (e.key === 'Backspace' && !inInput) {
        e.preventDefault();
        setHistory((prev) => prev.slice(1));
      }

      if (e.altKey && (e.key === '-' || e.key === '+') && inInput && activeEl instanceof HTMLInputElement) {
        const n = Number(activeEl.value);
        if (Number.isFinite(n)) {
          e.preventDefault();
          activeEl.value = String(-n);
          activeEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setHistory]);

  const saveState = (moduleId: ModuleId, state: Record<string, string>) => {
    setModuleState((prev) => ({ ...prev, [moduleId]: state }));
  };

  const addRecord = (moduleId: ModuleId, record: CalculatorRecord) => {
    const entry: HistoryEntry = {
      id: id(),
      moduleId,
      moduleTitle: MODULES.find((m) => m.id === moduleId)?.title ?? moduleId,
      label: record.label,
      result: record.result,
      formula: record.formula,
      steps: record.steps,
      inputs: record.inputs,
      createdAt: new Date().toISOString()
    };
    setHistory((prev) => [entry, ...prev].slice(0, 200));
    setModuleState((prev) => ({
      ...prev,
      [moduleId]: { ...prev[moduleId], ...Object.fromEntries(Object.entries(record.inputs).map(([k, v]) => [k, String(v)])), lastResult: record.result }
    }));
  };

  const renderActiveModule = () => {
    const propsFor = (moduleId: ModuleId) => ({
      savedState: moduleState[moduleId],
      onStateChange: (state: Record<string, string>) => saveState(moduleId, state),
      onRecord: (record: CalculatorRecord) => addRecord(moduleId, record),
      studyMode
    });
    switch (active) {
      case 'tvm':
        return <TVMModule {...propsFor('tvm')} />;
      case 'cashflow':
        return <CashFlowModule {...propsFor('cashflow')} />;
      case 'bond':
        return <BondModule {...propsFor('bond')} />;
      case 'rates':
        return <RatesModule {...propsFor('rates')} />;
      case 'stats':
        return <StatsModule {...propsFor('stats')} />;
      case 'amortization':
        return <AmortizationModule {...propsFor('amortization')} />;
      case 'dates':
        return <DateModule {...propsFor('dates')} />;
      case 'depreciation':
        return <DepreciationModule {...propsFor('depreciation')} />;
      case 'margin':
        return <MarginModule {...propsFor('margin')} />;
      case 'advanced':
        return <AdvancedModule {...propsFor('advanced')} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto grid max-w-[1600px] gap-4 lg:grid-cols-[260px_1fr] xl:grid-cols-[280px_1fr_360px]">
        <ModuleRail modules={MODULES} active={active} onSelect={setActive} />

        <main className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-panel">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Active Module</p>
                <h2 className="text-lg font-semibold text-slate-900">{activeMeta.title}</h2>
                <p className="text-sm text-slate-600">{activeMeta.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={studyMode} onChange={(e) => setStudyMode(e.target.checked)} />
                  Study Mode
                </label>
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-right text-slate-50">
                  <p className="text-[11px] uppercase tracking-wider text-slate-300">Global Display</p>
                  <p className="text-xl font-semibold">{display}</p>
                </div>
              </div>
            </div>
          </section>
          {renderActiveModule()}
        </main>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-panel">
            <h3 className="text-sm font-semibold text-slate-900">Favorites</h3>
            {!favorites.length ? <p className="mt-2 text-xs text-slate-500">Save important calculations for revision.</p> : null}
            <div className="mt-2 space-y-2">
              {favorites.map((f) => (
                <article key={f.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <p className="text-xs font-semibold text-slate-700">{f.moduleTitle}</p>
                  <p className="text-sm text-slate-900">{f.label}: {f.result}</p>
                </article>
              ))}
            </div>
          </section>
          <HistoryPanel
            history={history}
            onClear={() => setHistory([])}
            onUndo={() => setHistory((prev) => prev.slice(1))}
            onToggleFavorite={(idToToggle) =>
              setHistory((prev) =>
                prev.map((item) => (item.id === idToToggle ? { ...item, favorite: !item.favorite } : item))
              )
            }
          />
        </aside>
      </div>
    </div>
  );
}
