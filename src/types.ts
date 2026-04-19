export type ModuleId =
  | 'tvm'
  | 'cashflow'
  | 'bond'
  | 'rates'
  | 'stats'
  | 'amortization'
  | 'dates'
  | 'depreciation'
  | 'margin'
  | 'advanced';

export interface ModuleMeta {
  id: ModuleId;
  title: string;
  short: string;
  description: string;
}

export interface HistoryEntry {
  id: string;
  moduleId: ModuleId;
  moduleTitle: string;
  label: string;
  result: string;
  formula?: string;
  steps?: string[];
  inputs: Record<string, string | number>;
  favorite?: boolean;
  createdAt: string;
}

export interface CalculatorRecord {
  label: string;
  result: string;
  formula?: string;
  steps?: string[];
  inputs: Record<string, string | number>;
}
