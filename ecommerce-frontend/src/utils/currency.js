/**
 * Formats a number into a localized currency string.
 * @param {number} value - The numeric value to format.
 * @param {string} currency - The currency code (default: 'INR').
 * @param {string} locale - The locale string (default: 'en-IN').
 * @returns {string} The formatted currency string.
 */
export const formatCurrency = (value, currency = 'INR', locale = 'en-IN') => {
  if (typeof value !== 'number' || isNaN(value)) {
    return value;
  }
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
};
