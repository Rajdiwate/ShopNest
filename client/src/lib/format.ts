const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export const formatPrice = (value: number) => currency.format(value);
export const formatDate = (value: string | number | Date) => date.format(new Date(value));
export const formatDateTime = (value: string | number | Date) => dateTime.format(new Date(value));

/** The short id shown to people, e.g. "#3324F2B". */
export const shortId = (id: string) => `#${id.slice(-7).toUpperCase()}`;

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
