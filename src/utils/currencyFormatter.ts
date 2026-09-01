/**
 * Utility to format numerical prices into Nigerian Naira (₦) string format.
 * Example: formatCurrency(850000) => "₦850,000"
 */
export function formatCurrency(amount?: number): string {
  if (amount === undefined || amount === null) {
    return '₦0';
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
