import { round } from './format';

export type DayCount = '30/360' | 'ACT/ACT';

const MAX_ITERS = 120;
const EPS = 1e-10;

function npvAtRate(rate: number, cashFlows: number[]): number {
  return cashFlows.reduce((acc, cf, t) => acc + cf / (1 + rate) ** t, 0);
}

function derivativeNpv(rate: number, cashFlows: number[]): number {
  return cashFlows.reduce((acc, cf, t) => {
    if (t === 0) return acc;
    return acc - (t * cf) / (1 + rate) ** (t + 1);
  }, 0);
}

export function solveIRR(cashFlows: number[], guess = 0.1): number {
  let r = guess;
  for (let i = 0; i < MAX_ITERS; i += 1) {
    const f = npvAtRate(r, cashFlows);
    const fp = derivativeNpv(r, cashFlows);
    if (Math.abs(fp) < EPS) break;
    const next = r - f / fp;
    if (Math.abs(next - r) < EPS) return next;
    r = next;
  }
  return NaN;
}

export interface TVMInput {
  pv?: number;
  fv?: number;
  nYears?: number;
  iyAnnualPct?: number;
  pmt?: number;
  compounding: number;
  annuityDue: boolean;
}

export type TVMTarget = 'PV' | 'FV' | 'N' | 'IY' | 'PMT';

function tvmEquation(
  nPeriods: number,
  rate: number,
  pv: number,
  pmt: number,
  fv: number,
  due: boolean
): number {
  if (Math.abs(rate) < EPS) return pv + pmt * nPeriods + fv;
  const dueAdj = due ? 1 + rate : 1;
  return pv * (1 + rate) ** nPeriods + pmt * (((1 + rate) ** nPeriods - 1) / rate) * dueAdj + fv;
}

export function solveTVM(input: TVMInput, target: TVMTarget): number {
  const m = Math.max(1, input.compounding);
  const pv = input.pv ?? 0;
  const fv = input.fv ?? 0;
  const nYears = input.nYears ?? 0;
  const pmt = input.pmt ?? 0;
  const ratePerPeriod = ((input.iyAnnualPct ?? 0) / 100) / m;
  const nPeriods = nYears * m;
  const dueAdj = input.annuityDue ? 1 + ratePerPeriod : 1;

  if (target === 'FV') {
    if (Math.abs(ratePerPeriod) < EPS) return -(pv + pmt * nPeriods);
    return -(pv * (1 + ratePerPeriod) ** nPeriods + pmt * (((1 + ratePerPeriod) ** nPeriods - 1) / ratePerPeriod) * dueAdj);
  }
  if (target === 'PV') {
    if (Math.abs(ratePerPeriod) < EPS) return -(fv + pmt * nPeriods);
    return -(
      fv + pmt * (((1 + ratePerPeriod) ** nPeriods - 1) / ratePerPeriod) * dueAdj
    ) / (1 + ratePerPeriod) ** nPeriods;
  }
  if (target === 'PMT') {
    if (Math.abs(ratePerPeriod) < EPS) return -(pv + fv) / nPeriods;
    return -(
      fv + pv * (1 + ratePerPeriod) ** nPeriods
    ) / ((((1 + ratePerPeriod) ** nPeriods - 1) / ratePerPeriod) * dueAdj);
  }
  if (target === 'N') {
    if (Math.abs(ratePerPeriod) < EPS) return -(pv + fv) / pmt / m;
    let n = Math.max(1, nPeriods || 1);
    for (let i = 0; i < MAX_ITERS; i += 1) {
      const f = tvmEquation(n, ratePerPeriod, pv, pmt, fv, input.annuityDue);
      const fp =
        pv * (1 + ratePerPeriod) ** n * Math.log(1 + ratePerPeriod) +
        pmt * (1 + ratePerPeriod) ** n * Math.log(1 + ratePerPeriod) * ((input.annuityDue ? 1 + ratePerPeriod : 1) / ratePerPeriod);
      if (Math.abs(fp) < EPS) break;
      const next = n - f / fp;
      if (Math.abs(next - n) < EPS) return next / m;
      n = next;
    }
    return NaN;
  }
  let annual = input.iyAnnualPct ?? 5;
  for (let i = 0; i < MAX_ITERS; i += 1) {
    const r = (annual / 100) / m;
    const f = tvmEquation(nPeriods, r, pv, pmt, fv, input.annuityDue);
    const h = 1e-6;
    const f2 = tvmEquation(nPeriods, r + h, pv, pmt, fv, input.annuityDue);
    const fp = (f2 - f) / h;
    if (Math.abs(fp) < EPS) break;
    const next = annual - (f / fp) * 100 * m;
    if (Math.abs(next - annual) < EPS) return next;
    annual = next;
  }
  return NaN;
}

export function calculateNPV(ratePct: number, cashFlows: number[]): number {
  return npvAtRate(ratePct / 100, cashFlows);
}

export function calculateMIRR(cashFlows: number[], financeRatePct: number, reinvestRatePct: number): number {
  const financeRate = financeRatePct / 100;
  const reinvestRate = reinvestRatePct / 100;
  const n = cashFlows.length - 1;
  const pvNeg = cashFlows.reduce((acc, cf, t) => (cf < 0 ? acc + cf / (1 + financeRate) ** t : acc), 0);
  const fvPos = cashFlows.reduce((acc, cf, t) => (cf > 0 ? acc + cf * (1 + reinvestRate) ** (n - t) : acc), 0);
  if (pvNeg === 0) return NaN;
  return (Math.abs(fvPos / pvNeg) ** (1 / n) - 1) * 100;
}

function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

function yearFraction(start: Date, end: Date, dayCount: DayCount): number {
  if (dayCount === 'ACT/ACT') return daysBetween(start, end) / 365;
  const d1 = Math.min(30, start.getDate());
  const d2 = Math.min(30, end.getDate());
  const months = end.getMonth() - start.getMonth();
  const years = end.getFullYear() - start.getFullYear();
  return (360 * years + 30 * months + (d2 - d1)) / 360;
}

export function accruedInterest(
  couponRatePct: number,
  par: number,
  freq: number,
  lastCoupon: Date,
  settlement: Date,
  nextCoupon: Date,
  dayCount: DayCount
): number {
  const c = (couponRatePct / 100) * par / freq;
  const frac = yearFraction(lastCoupon, settlement, dayCount) / yearFraction(lastCoupon, nextCoupon, dayCount);
  return c * frac;
}

export function bondPrice(
  ytmPct: number,
  couponRatePct: number,
  years: number,
  freq: number,
  par: number
): number {
  const n = Math.round(years * freq);
  const y = ytmPct / 100 / freq;
  const c = (couponRatePct / 100) * par / freq;
  let pv = 0;
  for (let t = 1; t <= n; t += 1) pv += c / (1 + y) ** t;
  return pv + par / (1 + y) ** n;
}

export function bondYTM(price: number, couponRatePct: number, years: number, freq: number, par: number): number {
  let y = 0.05;
  const c = (couponRatePct / 100) * par / freq;
  const n = Math.round(years * freq);
  for (let i = 0; i < MAX_ITERS; i += 1) {
    let f = 0;
    let fp = 0;
    for (let t = 1; t <= n; t += 1) {
      f += c / (1 + y) ** t;
      fp -= (t * c) / (1 + y) ** (t + 1);
    }
    f += par / (1 + y) ** n - price;
    fp -= (n * par) / (1 + y) ** (n + 1);
    const next = y - f / fp;
    if (Math.abs(next - y) < EPS) return next * freq * 100;
    y = next;
  }
  return NaN;
}

export function nominalToEffective(nominalPct: number, m: number): number {
  return ((1 + nominalPct / 100 / m) ** m - 1) * 100;
}

export function effectiveToNominal(effectivePct: number, m: number): number {
  return m * (((1 + effectivePct / 100) ** (1 / m)) - 1) * 100;
}

export function forwardRate(spot1Pct: number, spot2Pct: number, t1: number, t2: number): number {
  const s1 = spot1Pct / 100;
  const s2 = spot2Pct / 100;
  return (((1 + s2) ** t2 / (1 + s1) ** t1) ** (1 / (t2 - t1)) - 1) * 100;
}

export function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function variance(values: number[]): number {
  const m = mean(values);
  return values.reduce((acc, v) => acc + (v - m) ** 2, 0) / (values.length - 1);
}

export function stdDev(values: number[]): number {
  return Math.sqrt(variance(values));
}

export function correlation(x: number[], y: number[]): number {
  const mx = mean(x);
  const my = mean(y);
  const num = x.reduce((acc, xi, i) => acc + (xi - mx) * (y[i] - my), 0);
  const den = Math.sqrt(x.reduce((a, xi) => a + (xi - mx) ** 2, 0) * y.reduce((a, yi) => a + (yi - my) ** 2, 0));
  return num / den;
}

export function linearRegression(x: number[], y: number[]): { slope: number; intercept: number; r: number } {
  const mx = mean(x);
  const my = mean(y);
  const cov = x.reduce((acc, xi, i) => acc + (xi - mx) * (y[i] - my), 0);
  const varX = x.reduce((acc, xi) => acc + (xi - mx) ** 2, 0);
  const slope = cov / varX;
  const intercept = my - slope * mx;
  return { slope, intercept, r: correlation(x, y) };
}

export interface AmortRow {
  period: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

export function amortizationSchedule(
  loanAmount: number,
  annualRatePct: number,
  years: number,
  paymentsPerYear = 12
): AmortRow[] {
  const n = years * paymentsPerYear;
  const r = annualRatePct / 100 / paymentsPerYear;
  const payment = r === 0 ? loanAmount / n : (loanAmount * r) / (1 - (1 + r) ** -n);
  let bal = loanAmount;
  const rows: AmortRow[] = [];
  for (let p = 1; p <= n; p += 1) {
    const interest = bal * r;
    const principal = payment - interest;
    bal = Math.max(0, bal - principal);
    rows.push({
      period: p,
      payment: round(payment, 8),
      interest: round(interest, 8),
      principal: round(principal, 8),
      balance: round(bal, 8)
    });
  }
  return rows;
}

export function straightLineDep(cost: number, salvage: number, life: number): number {
  return (cost - salvage) / life;
}

export function decliningBalanceDep(cost: number, salvage: number, life: number, factor = 2): number[] {
  const rate = factor / life;
  let bv = cost;
  const out: number[] = [];
  for (let y = 1; y <= life; y += 1) {
    const dep = Math.min(bv - salvage, bv * rate);
    out.push(Math.max(0, dep));
    bv -= dep;
  }
  return out;
}

export function sumOfYearsDigitsDep(cost: number, salvage: number, life: number): number[] {
  const sum = (life * (life + 1)) / 2;
  const base = cost - salvage;
  return Array.from({ length: life }).map((_, i) => ((life - i) / sum) * base);
}

export function marginFromRevenueCost(revenue: number, cost: number): number {
  return ((revenue - cost) / revenue) * 100;
}

export function markupFromCostPrice(cost: number, price: number): number {
  return ((price - cost) / cost) * 100;
}

export function breakevenQty(fixedCost: number, price: number, variableCost: number): number {
  return fixedCost / (price - variableCost);
}

export function macaulayDuration(cashFlows: number[], ytmPct: number, freq = 1): number {
  const y = ytmPct / 100 / freq;
  let pvTotal = 0;
  let weighted = 0;
  for (let t = 1; t <= cashFlows.length; t += 1) {
    const pv = cashFlows[t - 1] / (1 + y) ** t;
    pvTotal += pv;
    weighted += t * pv;
  }
  return weighted / pvTotal / freq;
}

export function modifiedDuration(cashFlows: number[], ytmPct: number, freq = 1): number {
  const mac = macaulayDuration(cashFlows, ytmPct, freq);
  return mac / (1 + ytmPct / 100 / freq);
}

export function convexity(cashFlows: number[], ytmPct: number, freq = 1): number {
  const y = ytmPct / 100 / freq;
  let pvTotal = 0;
  let convex = 0;
  for (let t = 1; t <= cashFlows.length; t += 1) {
    const pv = cashFlows[t - 1] / (1 + y) ** t;
    pvTotal += pv;
    convex += pv * t * (t + 1);
  }
  return convex / (pvTotal * (1 + y) ** 2) / (freq ** 2);
}

export function optionPayoff(type: 'call' | 'put', spot: number, strike: number): number {
  return type === 'call' ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
}

export function bootstrapSpotRate(price: number, couponPct: number, years: number, knownSpots: number[]): number {
  const c = couponPct / 100 * 100;
  const n = years;
  let remaining = price;
  for (let t = 1; t < n; t += 1) remaining -= c / (1 + knownSpots[t - 1] / 100) ** t;
  return ((100 + c) / remaining) ** (1 / n) - 1;
}
