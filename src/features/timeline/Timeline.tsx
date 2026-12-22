import type { CSSProperties } from 'react';
import { useState, useMemo, useRef, useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';
import { AvatarStack } from '../../components/Avatar';
import { Segmented } from '../../components/Segmented';
import { STATUSES, getStatus } from '../../data';
import { addDays, iso, today, diffDays, parse } from '../../lib/dates';
import { useApp } from '../../store';

const ROW = 52;

export function Timeline() {
  const { s, d, setOpenTask, toast } = useApp();
  const [zoom, setZoom] = useState('day');
  const colWidth = zoom === 'day' ? 44 : 22;
  const tasks = useMemo(
    () =>
      s.tasks
        .filter(t => t.projectId === s.projectId)
        .sort((a, b) => a.start.localeCompare(b.start) || a.order - b.order),
    [s.tasks, s.projectId],
  );
  const from = useMemo(
    () =>
      addDays(
        tasks.reduce((min, t) => (t.start < min ? t.start : min), iso(today())),
        -2,
      ),
    [tasks],
  );
  const to = useMemo(
    () =>
      addDays(
        tasks.reduce((max, t) => (t.due > max ? t.due : max), iso(today())),
        4,
      ),
    [tasks],
  );
  const total = diffDays(from, to) + 1;
  const rowOf = new Map(tasks.map((t, i) => [t.id, i]));
  const [drag, setDrag] = useState<any>(null);
  const scroller = useRef<any>(null);
  const place = task => {
    let start = task.start;
    let due = task.due;
    if (drag?.id === task.id) {
      const delta = Math.round(drag.dx / colWidth);
      if (drag.mode === 'move') {
        start = addDays(start, delta);
        due = addDays(due, delta);
      } else {
        due = addDays(due, delta);
        if (due < start) {
          due = start;
        }
      }
    }
    return {
      x: diffDays(from, start) * colWidth,
      w: (diffDays(start, due) + 1) * colWidth,
      start,
      due,
    };
  };
  const conflicts = (task, start) =>
    task.dependsOn
      .map(depId => s.tasks.find(t => t.id === depId))
      .filter(depId => !!depId && depId.due > start);
  const startDrag = (event, id, mode) => {
    event.stopPropagation();
    event.target.setPointerCapture(event.pointerId);
    setDrag({ id, mode, x: event.clientX, dx: 0 });
  };
  const onMove = event => {
    if (drag) {
      setDrag({ ...drag, dx: event.clientX - drag.x });
    }
  };
  const onUp = () => {
    if (!drag) return;
    const task = tasks.find(t => t.id === drag.id)!;
    const next = place(task);
    setDrag(null);
    if (Math.abs(drag.dx) < 4) {
      setOpenTask(task.id);
      return;
    }
    if (next.start === task.start && next.due === task.due) return;
    d({ type: 'update', id: task.id, patch: { start: next.start, due: next.due } });
    const late = conflicts(task, next.start);
    if (late.length) {
      toast({ tone: 'warn', text: `“${task.title}” começa antes de “${late[0].title}” terminar.` });
    } else {
      toast({ tone: 'ok', text: `Cronograma de “${task.title}” atualizado.` });
    }
  };
  const months: { label: string; x: number }[] = [];
  const days = Array.from({ length: total }, (_, i) => {
    const date = addDays(from, i);
    const parsed = parse(date);
    if (i === 0 || parsed.getDate() === 1) {
      months.push({
        label: parsed.toLocaleDateString('pt-BR', { month: 'long' }),
        x: i * colWidth,
      });
    }
    return { dt: date, n: parsed.getDate(), wd: parsed.getDay() };
  });
  const todayX = diffDays(from, iso(today())) * colWidth;
  useEffect(() => {
    if (scroller.current) {
      scroller.current.scrollLeft = Math.max(0, todayX - 260);
    }
  }, [zoom]);
  const broken = tasks.filter(t => conflicts(t, t.start).length);
  return (
    <div className="tl-view">
      <div className="toolbar">
        <div className="tl-legend">
          {STATUSES.map(st => (
            <span key={st.id}>
              <i style={{ background: st.color }} />
              {st.name}
            </span>
          ))}
          <span>
            <i className="dep-l" />
            Dependência
          </span>
        </div>
        <Segmented
          value={zoom}
          onChange={setZoom}
          options={[
            { id: 'day', label: 'Dias' },
            { id: 'week', label: 'Semanas' },
          ]}
        />
      </div>
      {broken.length > 0 && (
        <div className="banner warn">
          <TriangleAlert size={15} />
          {broken.length} tarefa{broken.length > 1 ? 's começam' : ' começa'} antes da dependência
          terminar: <b>{broken.map(t => t.title).join(', ')}</b>
        </div>
      )}
      <div className="tl card">
        <div className="tl-left">
          <div className="tl-lh">Tarefa</div>
          {tasks.map(t => (
            <button
              key={t.id}
              className="tl-name"
              style={{ height: ROW }}
              onClick={() => setOpenTask(t.id)}
            >
              <i style={{ background: getStatus(t.status).color }} />
              <span>{t.title}</span>
              <AvatarStack ids={t.assignees} max={2} size={20} />
            </button>
          ))}
        </div>
        <div className="tl-right" ref={scroller}>
          <div
            className="tl-canvas"
            style={{ width: total * colWidth }}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={() => setDrag(null)}
          >
            <div className="tl-head">
              <div className="tl-months">
                {months.map(m => (
                  <span key={m.x} style={{ left: m.x }}>
                    {m.label}
                  </span>
                ))}
              </div>
              <div className="tl-days">
                {days.map(cell => (
                  <span
                    key={cell.dt}
                    style={{ width: colWidth }}
                    className={`${cell.wd === 0 || cell.wd === 6 ? 'we' : ''} ${cell.dt === iso(today()) ? 'td' : ''}`}
                  >
                    {zoom === 'day' || cell.wd === 1 ? cell.n : ''}
                  </span>
                ))}
              </div>
            </div>
            <div className="tl-body" style={{ height: tasks.length * ROW }}>
              <div className="tl-grid">
                {days.map(cell => (
                  <i
                    key={cell.dt}
                    style={{ width: colWidth }}
                    className={cell.wd === 0 || cell.wd === 6 ? 'we' : ''}
                  />
                ))}
              </div>
              <div className="tl-today" style={{ left: todayX + colWidth / 2 }}>
                <span>Hoje</span>
              </div>
              <svg className="tl-deps" width={total * colWidth} height={tasks.length * ROW}>
                <defs>
                  <marker
                    id="ah"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto"
                  >
                    <path d="M0 0 8 4 0 8z" fill="context-stroke" />
                  </marker>
                </defs>
                {tasks.flatMap(t =>
                  t.dependsOn
                    .filter(depId => rowOf.has(depId))
                    .map(depId => {
                      const dep = tasks[rowOf.get(depId)!];
                      const from = place(dep);
                      const target = place(t);
                      const w = from.x + from.w;
                      const y1 = rowOf.get(depId)! * ROW + ROW / 2;
                      const x2 = target.x;
                      const y2 = rowOf.get(t.id)! * ROW + ROW / 2;
                      const broken = target.start < from.due;
                      const midX = Math.max(w + 12, Math.min(x2 - 12, w + 12));
                      return (
                        <path
                          key={`${depId}-${t.id}`}
                          className={broken ? 'bad' : ''}
                          d={`M${w} ${y1} H${midX} V${y2} H${x2 - 2}`}
                          markerEnd="url(#ah)"
                        />
                      );
                    }),
                )}
              </svg>
              {tasks.map((t, i) => {
                const bar = place(t);
                const status = getStatus(t.status);
                const progress = t.checklist.length
                  ? t.checklist.filter(c => c.done).length / t.checklist.length
                  : t.status === 'done'
                    ? 1
                    : 0;
                return (
                  <div
                    key={t.id}
                    className={`tl-bar ${drag?.id === t.id ? 'dragging' : ''}`}
                    style={
                      {
                        left: bar.x + 3,
                        top: i * ROW + 10,
                        width: bar.w - 6,
                        '--c': status.color,
                      } as CSSProperties
                    }
                    onPointerDown={e => startDrag(e, t.id, 'move')}
                    role="button"
                    tabIndex={0}
                    aria-label={`${t.title}: ${bar.start} a ${bar.due}`}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        setOpenTask(t.id);
                      }
                    }}
                  >
                    <i className="tl-fill" style={{ width: `${progress * 100}%` }} />
                    <span>{t.title}</span>
                    <b
                      className="tl-handle"
                      onPointerDown={e => startDrag(e, t.id, 'resize')}
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <p className="hint">
        Arraste a barra para mover · puxe a borda direita para mudar o prazo · setas vermelhas
        indicam conflito de dependência
      </p>
    </div>
  );
}
