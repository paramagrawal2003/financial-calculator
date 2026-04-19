import { HistoryEntry } from '../types';
import { toCsv } from '../utils/format';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onClear: () => void;
  onUndo: () => void;
  onToggleFavorite: (id: string) => void;
}

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function HistoryPanel({ history, onClear, onUndo, onToggleFavorite }: HistoryPanelProps) {
  const exportJson = () => download('cfa-history.json', JSON.stringify(history, null, 2), 'application/json');
  const exportCsv = () => {
    const csv = toCsv(
      history.map((h) => ({
        timestamp: h.createdAt,
        module: h.moduleTitle,
        label: h.label,
        result: h.result,
        formula: h.formula ?? '',
        favorite: h.favorite ? 'yes' : 'no'
      }))
    );
    download('cfa-history.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-panel">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">History Tape</h2>
        <div className="flex gap-2">
          <button className="rounded-lg border border-slate-300 px-2 py-1 text-xs" onClick={onUndo} type="button">Undo</button>
          <button className="rounded-lg border border-slate-300 px-2 py-1 text-xs" onClick={onClear} type="button">Clear</button>
        </div>
      </div>
      <div className="mt-2 flex gap-2">
        <button className="rounded-lg border border-slate-300 px-2 py-1 text-xs" onClick={exportCsv} type="button">Export CSV</button>
        <button className="rounded-lg border border-slate-300 px-2 py-1 text-xs" onClick={exportJson} type="button">Export JSON</button>
      </div>
      <div className="scrollbar-thin mt-3 max-h-[390px] space-y-2 overflow-auto pr-2">
        {!history.length ? <p className="text-xs text-slate-500">No calculations yet.</p> : null}
        {history.map((entry) => (
          <article key={entry.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700">{entry.moduleTitle}</p>
              <button
                type="button"
                onClick={() => onToggleFavorite(entry.id)}
                className="text-xs text-slate-600 hover:text-slate-900"
                title="Toggle favorite"
              >
                {entry.favorite ? 'Saved' : 'Save'}
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{entry.label}: {entry.result}</p>
            {entry.formula ? <p className="mt-1 text-xs text-slate-500">{entry.formula}</p> : null}
            <p className="mt-1 text-[11px] text-slate-500">{new Date(entry.createdAt).toLocaleString()}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
