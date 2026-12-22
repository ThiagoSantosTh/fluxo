import { TAGS, PRIORITIES } from '../data';
import { type PriorityLevel } from '../types';

export function Tag({ name }: { name: string }) {
  const color = TAGS[name] ?? { bg: '#F1F5F9', fg: '#334155' };
  return (
    <span className="tag" style={{ background: color.bg, color: color.fg }}>
      {name}
    </span>
  );
}

export function Priority({ p, label }: { p: PriorityLevel; label?: boolean }) {
  const prio = PRIORITIES[p];
  return (
    <span className="prio" style={{ color: prio.color }} title={`Prioridade ${prio.name}`}>
      <i style={{ background: prio.color }} />
      {label !== false && prio.name}
    </span>
  );
}
