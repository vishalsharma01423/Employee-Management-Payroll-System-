export default function StatusPill({ value }) {
  if (!value) return null;
  const key = value.toLowerCase();
  return <span className={`status-pill ${key}`}>{value.replace('_', ' ')}</span>;
}
