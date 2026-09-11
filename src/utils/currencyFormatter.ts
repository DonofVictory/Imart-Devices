/**
 * Utility to format numerical prices into Nigerian Naira (₦) string format.
 * Example: formatCurrency(850000) => "₦850,000"
 */
export function formatCurrency(amount?: number | string): string {
  if (amount === undefined || amount === null) {
    return 'TBD';
  }

  if (typeof amount === 'string') {
    if (amount.trim().toUpperCase() === 'TBD') {
      return 'TBD';
    }
    const parsed = Number(amount.replace(/[^0-9.-]+/g, ''));
    if (isNaN(parsed)) {
      return amount;
    }
    amount = parsed;
  }

  // Format using standard Intl.NumberFormat for Nigeria or fallback
  try {
    const formatted = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount);
    // Standardize symbol prefix if needed
    return formatted.replace('NGN', '₦').trim();
  } catch {
    return `₦${amount.toLocaleString('en-US')}`;
  }
}
