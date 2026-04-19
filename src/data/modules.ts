import { ModuleMeta } from '../types';

export const MODULES: ModuleMeta[] = [
  { id: 'tvm', title: 'Time Value of Money', short: 'TVM', description: 'PV, FV, N, I/Y, PMT with compounding and annuity mode.' },
  { id: 'cashflow', title: 'Cash Flow Analysis', short: 'CF', description: 'NPV, IRR, MIRR for uneven cash flow schedules.' },
  { id: 'bond', title: 'Bond Calculator', short: 'Bond', description: 'Price, YTM, accrued interest, clean/dirty pricing.' },
  { id: 'rates', title: 'Interest Rate / Term Structure', short: 'Rates', description: 'Nominal/effective, spot-forward, bootstrapping helper.' },
  { id: 'stats', title: 'Statistics and Regression', short: 'Stats', description: 'One/two-variable stats and linear regression.' },
  { id: 'amortization', title: 'Amortization', short: 'Amort', description: 'Schedule, principal/interest split, balance by period.' },
  { id: 'dates', title: 'Date and Day-Count', short: 'Dates', description: 'Date math and day-count convention tools.' },
  { id: 'depreciation', title: 'Depreciation', short: 'Depr', description: 'Straight-line, declining balance, SYD depreciation.' },
  { id: 'margin', title: 'Profit Margin and Breakeven', short: 'Margin', description: 'Margin, markup, breakeven and target profit.' },
  { id: 'advanced', title: 'CFA Level III Advanced Tools', short: 'L3', description: 'Duration, convexity, OAS helpers, simple trees/payoff.' }
];
