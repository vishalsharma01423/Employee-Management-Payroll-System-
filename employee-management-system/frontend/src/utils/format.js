export function formatCurrency(value) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatPayPeriod(value) {
  // value is like "2026-06"
  if (!value) return '—';
  const [year, month] = value.split('-');
  const d = new Date(Number(year), Number(month) - 1);
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long' });
}

export function extractErrorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.validationErrors) {
    return Object.values(err.response.data.validationErrors).join(', ');
  }
  if (err?.message) return err.message;
  return 'Something went wrong. Please try again.';
}
