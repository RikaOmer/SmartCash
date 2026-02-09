/**
 * Format amount as currency with proper locale and symbol
 */
export function formatAmount(
  amount: number | string,
  currency: string = 'ILS',
  showSymbol: boolean = true
): string {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(numericAmount)) {
    return '0.00';
  }

  if (!showSymbol) {
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(numericAmount);
  }

  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numericAmount);
}

/**
 * Format amount with currency symbol (short version)
 */
export function formatCurrency(amount: number | string, currency: string = 'ILS'): string {
  return formatAmount(amount, currency, true);
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    ILS: '₪',
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥'
  };

  return symbols[currency] || currency;
}

/**
 * Format multi-currency display (original + converted)
 */
export function formatMultiCurrency(
  originalAmount: number | string,
  originalCurrency: string,
  convertedAmount: number | string,
  convertedCurrency: string = 'ILS'
): { original: string; converted: string } {
  return {
    original: `${getCurrencySymbol(originalCurrency)}${formatAmount(originalAmount, originalCurrency, false)}`,
    converted: `≈ ${formatCurrency(convertedAmount, convertedCurrency)}`
  };
}

/**
 * Parse amount from string (handles various formats)
 */
export function parseAmount(amountStr: string): number {
  if (!amountStr) return 0;

  // Remove currency symbols and commas
  const cleaned = amountStr
    .replace(/[₪$€£¥,\s]/g, '')
    .trim();

  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Format as percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format large numbers with K, M, B suffixes
 */
export function formatCompactNumber(num: number, currency: string = 'ILS'): string {
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  const symbol = getCurrencySymbol(currency);

  if (absNum >= 1000000) {
    return `${sign}${symbol}${(absNum / 1000000).toFixed(1)}M`;
  }
  if (absNum >= 1000) {
    return `${sign}${symbol}${(absNum / 1000).toFixed(1)}K`;
  }
  return `${sign}${symbol}${absNum.toFixed(0)}`;
}
