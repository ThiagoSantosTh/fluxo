import { type CSSProperties } from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { getStatus } from '../../data';
import { iso, today } from '../../lib/dates';
import { useApp } from '../../store';
import { type Task } from '../../types';

function CalendarChip({ t }: { t: Task }) {
  const { setOpenTask } = useApp();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: t.id });
  const status = getStatus(t.status);
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`cal-chip ${isDragging ? 'ghost' : ''} ${t.status === 'done' ? 'done' : ''}`}
      style={{ '--c': status.color } as CSSProperties}
      onClick={() => setOpenTask(t.id)}
      title={t.title}
    >
      <i />
      {t.title}
    </button>
  );
}

export function CalendarDay({
  date,
  inMonth,
  tasks,
}: {
  date: string;
  inMonth: boolean;
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: date });
  const isToday = date === iso(today());
  const number = Number(date.slice(8));
  return (
    <div
      ref={setNodeRef}
      className={`cal-day ${inMonth ? '' : 'out'} ${isToday ? 'today' : ''} ${isOver ? 'over' : ''}`}
    >
      <span className="cal-n">{number}</span>
      <div className="cal-list">
        {tasks.slice(0, 3).map(a => (
          <CalendarChip key={a.id} t={a} />
        ))}
        {tasks.length > 3 && <span className="cal-more">+{tasks.length - 3} mais</span>}
      </div>
    </div>
  );
}
