import { type ReactNode } from 'react';

export function Kpi({
  label,
  value,
  delta,
  icon,
  tone,
}: {
  label: string;
  value: ReactNode;
  delta?: string;
  icon: ReactNode;
  tone?: 'up' | 'down';
}) {
  return (
    <div className="kpi card">
      <div className="kpi-h">
        <span>{label}</span>
        <i>{icon}</i>
      </div>
      <b>{value}</b>
      {delta && <small className={tone}>{delta}</small>}
    </div>
  );
}
