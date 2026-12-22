import { useState, useMemo, type CSSProperties } from 'react';
import {
  useSensors,
  useSensor,
  PointerSensor,
  TouchSensor,
  DndContext,
  DragOverlay,
} from '@dnd-kit/core';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton, Button } from '../../components/Button';
import { Segmented } from '../../components/Segmented';
import { getStatus } from '../../data';
import { today, iso, diffDays, addDays } from '../../lib/dates';
import { useApp } from '../../store';
import { CalendarDay } from './CalendarDay';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function Calendar() {
  const { s, d, toast, setOpenTask } = useApp();
  const [month, setMonth] = useState(() => {
    const first = today();
    first.setDate(1);
    return first;
  });
  const [mode, setMode] = useState('month');
  const [activeId, setActiveId] = useState<any>(null);
  const tasks = s.tasks.filter(t => t.projectId === s.projectId);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
  );
  const days = useMemo(() => {
    const first = new Date(month);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return { date: iso(date), inMonth: date.getMonth() === month.getMonth() };
    });
  }, [month]);
  const tasksOn = date => tasks.filter(t => t.due === date).sort((a, b) => a.order - b.order);
  const onDragEnd = event => {
    var event;
    setActiveId(null);
    const id = String(event.active.id);
    const date = event.over?.id ? String(event.over.id) : null;
    const task = tasks.find(t => t.id === id);
    if (!task || !date || date === task.due) return;
    const delta = diffDays(task.due, date);
    const start = diffDays(task.start, date) < 0 ? addDays(task.start, delta) : task.start;
    d({ type: 'update', id, patch: { due: date, start } });
    d({ type: 'log', who: 'u1', text: `mudou o prazo de ${task.title}`, taskId: id });
    toast({
      tone: 'ok',
      text: `Prazo de “${task.title}” movido para ${new Date(date + 'T12:00').toLocaleDateString(
        'pt-BR',
        { day: '2-digit', month: 'long' },
      )}`,
    });
  };
  const label = month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const title = label[0].toUpperCase() + label.slice(1);
  const shift = n =>
    setMonth(current => {
      const next = new Date(current);
      next.setMonth(next.getMonth() + n);
      return next;
    });
  const agenda = [...tasks]
    .filter(t => t.status !== 'done')
    .sort((a, b) => a.due.localeCompare(b.due));
  const active = activeId ? tasks.find(t => t.id === activeId) : null;
  return (
    <div className="cal-view">
      <div className="toolbar">
        <div className="cal-nav">
          <IconButton label="Mês anterior" onClick={() => shift(-1)}>
            <ChevronLeft size={18} />
          </IconButton>
          <b className="cal-month">{title}</b>
          <IconButton label="Próximo mês" onClick={() => shift(1)}>
            <ChevronRight size={18} />
          </IconButton>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const first = today();
              first.setDate(1);
              setMonth(first);
            }}
          >
            Hoje
          </Button>
        </div>
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: 'month', label: 'Mês' },
            { id: 'agenda', label: 'Agenda' },
          ]}
        />
      </div>
      {mode === 'month' ? (
        <DndContext
          sensors={sensors}
          onDragStart={event => setActiveId(String(event.active.id))}
          onDragEnd={onDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <div className="cal card">
            <div className="cal-head">
              {WEEKDAYS.map(name => (
                <span key={name}>{name}</span>
              ))}
            </div>
            <div className="cal-grid">
              {days.map(cell => (
                <CalendarDay
                  key={cell.date}
                  date={cell.date}
                  inMonth={cell.inMonth}
                  tasks={tasksOn(cell.date)}
                />
              ))}
            </div>
          </div>
          <DragOverlay>
            {active ? (
              <span
                className="cal-chip overlay"
                style={{ '--c': getStatus(active.status).color } as CSSProperties}
              >
                <i />
                {active.title}
              </span>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="agenda card">
          {agenda.map(t => {
            const left = diffDays(iso(today()), t.due);
            return (
              <button key={t.id} className="agenda-row" onClick={() => setOpenTask(t.id)}>
                <span className={`agenda-date ${left < 0 ? 'late' : left <= 1 ? 'soon' : ''}`}>
                  <b>{t.due.slice(8)}</b>
                  <small>
                    {new Date(t.due + 'T12:00')
                      .toLocaleDateString('pt-BR', { month: 'short' })
                      .replace('.', '')}
                  </small>
                </span>
                <span className="agenda-t">
                  <b>{t.title}</b>
                  <small>
                    {getStatus(t.status).name} ·{' '}
                    {left < 0
                      ? `${-left} dias de atraso`
                      : left === 0
                        ? 'vence hoje'
                        : `em ${left} dias`}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <p className="hint">Arraste uma tarefa para outro dia para mudar o prazo</p>
    </div>
  );
}
