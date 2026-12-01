const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/** ₹42,999: rupee sign, Indian digit grouping, no decimals. Pair with `tabular-nums`. */
export const formatINR = (amount: number) => inr.format(amount);
