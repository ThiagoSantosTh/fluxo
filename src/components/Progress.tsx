export function Progress({ value, tone }: { value: number; tone?: 'ok' }) {
  return (
    <span className={`prog ${tone ?? ''}`}>
      <i style={{ width: `${Math.round(value * 100)}%` }} />
    </span>
  );
}
