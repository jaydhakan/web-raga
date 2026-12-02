/** The next 12 months ("December 2026" …) plus "Flexible", for travel-month pickers. */
export const getMonthOptions = (now = new Date()) => {
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() + i, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  );
  return [...months, 'Flexible'];
};
