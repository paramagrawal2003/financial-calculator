import { ModuleMeta, ModuleId } from '../types';

interface ModuleRailProps {
  modules: ModuleMeta[];
  active: ModuleId;
  onSelect: (id: ModuleId) => void;
}

export function ModuleRail({ modules, active, onSelect }: ModuleRailProps) {
  return (
    <aside className="w-[280px] rounded-2xl border border-slate-200 bg-white p-4 shadow-panel">
      <h1 className="text-base font-semibold text-slate-900">CFA Financial Calculator</h1>
      <p className="mt-1 text-xs text-slate-500">Alt + 1..0 switches modules in usage order.</p>
      <div className="mt-4 flex flex-col gap-2">
        {modules.map((module, idx) => {
          const selected = module.id === active;
          return (
            <button
              key={module.id}
              type="button"
              onClick={() => onSelect(module.id)}
              className={`rounded-xl border px-3 py-2 text-left transition ${
                selected
                  ? 'border-slate-800 bg-slate-900 text-slate-50'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{module.short}</span>
                <span className="text-xs opacity-80">{idx + 1}</span>
              </div>
              <p className="mt-1 text-xs opacity-80">{module.title}</p>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
