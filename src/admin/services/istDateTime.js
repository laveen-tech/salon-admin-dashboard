const IST_TIME_ZONE = 'Asia/Kolkata';

const parseISTValue = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const raw = String(value).trim();
  if (!raw) return null;

  // SQL date values are calendar dates, not UTC instants.
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const parsedDate = new Date(`${raw}T12:00:00Z`);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  // timestamp without time zone values represent IST wall time.
  const withZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)
    ? raw
    : `${raw.replace(' ', 'T')}+05:30`;
  const parsed = new Date(withZone);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const getTodayISTDateString = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
};

export const formatISTDate = (value, options = {}) => {
  const parsed = parseISTValue(value);
  if (!parsed) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(parsed);
};

export const formatISTDateTime = (value, options = {}) => {
  const parsed = parseISTValue(value);
  if (!parsed) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
    ...options,
  }).format(parsed);
};
