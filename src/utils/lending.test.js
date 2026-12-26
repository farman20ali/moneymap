import { getOutstandingAmount, recordRepayment } from './lending';

describe('lending ledger repayments', () => {
  const entry = { amount: 100, payments: [{ amount: 25, date: '2026-01-01' }] };

  test('calculates the remaining balance in cents', () => {
    expect(getOutstandingAmount(entry)).toBe(75);
  });

  test('records partial repayments without changing the original entry', () => {
    const updated = recordRepayment(entry, 10.25, '2026-01-02', 'cash');

    expect(getOutstandingAmount(updated)).toBe(64.75);
    expect(entry.payments).toHaveLength(1);
    expect(updated.payments[1]).toEqual({
      amount: 10.25,
      date: '2026-01-02',
      note: 'cash'
    });
  });

  test('rejects zero, negative, and over-balance repayments', () => {
    expect(() => recordRepayment(entry, 0, '2026-01-02')).toThrow(RangeError);
    expect(() => recordRepayment(entry, -1, '2026-01-02')).toThrow(RangeError);
    expect(() => recordRepayment(entry, 75.01, '2026-01-02')).toThrow(RangeError);
  });
});
