export function formatCurrency(amount: number, currencyCode?: string): string {
  const code = currencyCode ? currencyCode.toUpperCase().trim() : 'INR';
  
  if (code === 'NONE' || code === 'NULL' || code === '') {
    return 'Non-Monetary';
  }

  const symbols: Record<string, string> = {
    USD: '$',
    INR: '₹',
    EUR: '€',
    GBP: '£',
    CAD: 'C$',
    AUD: 'A$',
    JPY: '¥',
    CNY: '¥',
  };

  const symbol = symbols[code] || code;

  // Use localized format based on the currency
  const locale = code === 'INR' ? 'en-IN' : 'en-US';
  return `${symbol}${amount.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatMultiCurrencySum(payments: { amount: number; currency?: string }[]): string {
  if (payments.length === 0) return '0';
  
  // Group payments by currency
  const currencyTotals: Record<string, number> = {};
  for (const p of payments) {
    const code = p.currency && p.currency.toUpperCase().trim() !== 'NONE' ? p.currency.toUpperCase().trim() : 'INR';
    currencyTotals[code] = (currencyTotals[code] || 0) + p.amount;
  }

  // Format each group
  const formattedSums = Object.entries(currencyTotals).map(([code, total]) => {
    return formatCurrency(total, code);
  });

  return formattedSums.join(' + ');
}


