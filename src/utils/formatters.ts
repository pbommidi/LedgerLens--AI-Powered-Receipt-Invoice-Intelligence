export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    const [year, month, day] = dateStr.split('-');
    if (year && month && day) {
      const date = new Date(Number(year), Number(month) - 1, Number(day));
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      }
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  } catch {
    // fallback
  }
  return dateStr;
}

export function formatCurrencyAmount(amount: number | string, currency: string = 'EUR'): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '—';
  
  const curr = (currency || 'EUR').toUpperCase().trim();
  const symbolMap: Record<string, string> = {
    EUR: '€',
    '€': '€',
    USD: '$',
    '$': '$',
    GBP: '£',
    '£': '£',
    CAD: 'CA$',
    AUD: 'A$',
    JPY: '¥',
    '¥': '¥',
    INR: '₹',
    '₹': '₹',
  };

  const symbol = symbolMap[curr] || curr + ' ';
  return `${symbol}${num.toFixed(2)}`;
}
