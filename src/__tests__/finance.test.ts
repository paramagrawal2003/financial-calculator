import { describe, expect, it } from 'vitest';
import {
  amortizationSchedule,
  bondPrice,
  breakevenQty,
  calculateNPV,
  effectiveToNominal,
  linearRegression,
  nominalToEffective,
  solveIRR,
  solveTVM
} from '../utils/finance';

describe('finance utilities', () => {
  it('solves tvm future value', () => {
    const fv = solveTVM(
      { pv: -1000, nYears: 3, iyAnnualPct: 10, pmt: 0, fv: 0, compounding: 1, annuityDue: false },
      'FV'
    );
    expect(fv).toBeCloseTo(1331, 6);
  });

  it('computes npv and irr', () => {
    const cfs = [-1000, 300, 400, 500];
    expect(calculateNPV(10, cfs)).toBeCloseTo(-21.0368, 3);
    expect(solveIRR(cfs) * 100).toBeCloseTo(8.8963, 3);
  });

  it('prices bonds consistently', () => {
    const price = bondPrice(5, 5, 5, 2, 1000);
    expect(price).toBeCloseTo(1000, 2);
  });

  it('converts nominal and effective rates', () => {
    const eff = nominalToEffective(12, 12);
    const nom = effectiveToNominal(eff, 12);
    expect(eff).toBeCloseTo(12.6825, 3);
    expect(nom).toBeCloseTo(12, 3);
  });

  it('generates amortization schedule', () => {
    const rows = amortizationSchedule(100000, 6, 30, 12);
    expect(rows.length).toBe(360);
    expect(rows[0].payment).toBeCloseTo(599.5505, 3);
  });

  it('computes regression and breakeven', () => {
    const reg = linearRegression([1, 2, 3, 4], [2, 4, 6, 8]);
    expect(reg.slope).toBeCloseTo(2, 6);
    expect(breakevenQty(10000, 80, 55)).toBeCloseTo(400, 6);
  });
});
