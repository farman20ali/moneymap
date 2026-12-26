const toCents = (amount) => Math.round(Number(amount) * 100);

export const getOutstandingAmount = (entry) => {
  const payments = entry.payments || [];
  const repaidCents = payments.reduce((total, payment) => total + toCents(payment.amount), 0);
  return Math.max(0, toCents(entry.amount) - repaidCents) / 100;
};

export const recordRepayment = (entry, amount, date, note = '') => {
  const paymentCents = toCents(amount);
  const outstandingCents = toCents(getOutstandingAmount(entry));

  if (!Number.isFinite(paymentCents) || paymentCents <= 0) {
    throw new RangeError('Enter a repayment greater than zero.');
  }

  if (paymentCents > outstandingCents) {
    throw new RangeError('Repayment cannot be greater than the outstanding balance.');
  }

  return {
    ...entry,
    payments: [
      ...(entry.payments || []),
      { amount: paymentCents / 100, date, note: note.trim() }
    ]
  };
};
