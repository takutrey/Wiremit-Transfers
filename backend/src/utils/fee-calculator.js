const MIN_AMOUNT_CENTS = 1000;
const MAX_AMOUNT_CENTS = 100000;
const MIN_FEE_CENTS = 200;

function toCents(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new RangeError("Amount must be a finite number");
  }
  return Math.round((amount + Number.EPSILON) * 100);
}

function calculateFee(amount) {
  const amountCents = toCents(amount);
  if (amountCents < MIN_AMOUNT_CENTS) {
    throw new RangeError("Amount must be at least USD 10");
  }
  if (amountCents > MAX_AMOUNT_CENTS) {
    throw new RangeError("Amount must not exceed USD 1,000");
  }

  const percentageFeeCents = Math.round(amountCents * 3 / 100);
  const feeCents = Math.max(MIN_FEE_CENTS, percentageFeeCents);
  return {
    amount: (amountCents / 100).toFixed(2),
    fee: (feeCents / 100).toFixed(2),
    total: ((amountCents + feeCents) / 100).toFixed(2),
  };
}

module.exports = { calculateFee };
