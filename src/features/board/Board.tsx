import type { DragEndEvent, DragOverEvent, DragStartEvent, UniqueIdentifier } from '@dnd-kit/core';
import { useState, useMemo } from 'react';
import {
  useSensors,
  useSensor,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  DndContext,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Search, X, Ellipsis } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ME, TAGS, STATUSES, getProject } from '../../data';
import { newId, iso, today, addDays } from '../../lib/dates';
import type { Status } from '../../types';
import { useApp } from '../../store';
import { Column } from './Column';
import { TaskCard } from './TaskCard';

export function Board() {
  const { s, d, blockedBy, toast } = useApp();
  const [query, setQuery] = useState('');
  const [person, setPerson] = useState<any>(null);
  const [tag, setTag] = useState<any>(null);
  const [activeId, setActiveId] = useState<any>(null);
  const [snapshot, setSnapshot] = useState<any>(null);
  const project = getProject(s.projectId);
  const visible = useMemo(
    () =>
      s.tasks.filter(
        t =>
          t.projectId === s.projectId &&
          (!query || t.title.toLowerCase().includes(query.toLowerCase())) &&
          (!person || t.assignees.includes(person)) &&
          (!tag || t.tag === tag),
      ),
    [s.tasks, s.projectId, query, person, tag],
  );
  const byStatus = (status: Status) =>
    visible.filter(t => t.status === status).sort((a, b) => a.order - b.order);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const statusOf = (id?: UniqueIdentifier): Status | undefined => {
    if (id == null) return;
    const key = String(id);
    return key.startsWith('col-')
      ? (key.slice(4) as Status)
      : s.tasks.find(t => t.id === key)?.status;
  };
  const onDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
    setSnapshot(s.tasks);
  };
  const onDragOver = (event: DragOverEvent) => {
    const from = statusOf(event.active.id);
    const to = statusOf(event.over?.id);
    if (!from || !to || from === to) return;
    const column = byStatus(to);
    const index = column.findIndex(t => t.id === event.over?.id);
    d({
      type: 'move',
      id: String(event.active.id),
      status: to,
      index: index < 0 ? column.length : index,
    });
  };
  const onDragEnd = (event: DragEndEvent) => {
    const id = String(event.active.id);
    setActiveId(null);
    const to = statusOf(event.over?.id);
    const before = snapshot?.find(t => t.id === id);
    if (!to || !before) {
      if (snapshot) {
        d({ type: 'reorder', tasks: snapshot });
      }
      return;
    }
    const column = byStatus(to).filter(t => t.id !== id);
    let index = column.findIndex(t => t.id === event.over?.id);
    if (index < 0) {
      index = column.length;
    }
    if (s.tasks.find(t => t.id === id)!.status === to && before.status === to) {
      d({ type: 'move', id, status: to, index });
      return;
    }
    const blockers = to === 'done' || to === 'review' ? blockedBy(before) : [];
    if (blockers.length) {
      d({ type: 'reorder', tasks: snapshot });
      toast({
        tone: 'warn',
        text: `Bloqueada por “${blockers[0].title}”. Conclua a dependência primeiro.`,
      });
      return;
    }
    d({ type: 'reorder', tasks: snapshot });
    d({ type: 'move', id, status: to, index });
    if (to === 'done') {
      toast({ tone: 'ok', text: `“${before.title}” concluída 🎉` });
    }
  };
  const active = activeId ? s.tasks.find(t => t.id === activeId) : null;
  const addTo = (status: Status) => (title: string) =>
    d({
      type: 'add',
      task: {
        id: newId('t'),
        projectId: s.projectId,
        title,
        desc: '',
        status,
        tag: 'Design',
        priority: 'med',
        assignees: [ME],
        start: iso(today()),
        due: addDays(today(), 3),
        checklist: [],
        comments: [],
        attachments: [],
        dependsOn: [],
        order: -1,
        createdAt: Date.now(),
      },
    });
  const tags = [...new Set(s.tasks.filter(t => t.projectId === s.projectId).map(t => t.tag))];
  const filtering = !!(query || person || tag);
  return (
    <div className="board-view">
      <div className="toolbar">
        <label className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filtrar tarefas…"
          />
        </label>
        <div className="filter-avs" aria-label="Filtrar por pessoa">
          {project.members.map(id => (
            <button
              key={id}
              className={person === id ? 'on' : ''}
              onClick={() => setPerson(person === id ? null : id)}
              aria-pressed={person === id}
            >
              <Avatar id={id} size={30} />
            </button>
          ))}
        </div>
        <div className="filter-tags">
          {tags.map(name => (
            <button
              key={name}
              className={`chip ${tag === name ? 'on' : ''}`}
              style={
                tag === name ? { background: TAGS[name]?.bg, color: TAGS[name]?.fg } : undefined
              }
              onClick={() => setTag(tag === name ? null : name)}
            >
              {name}
            </button>
          ))}
        </div>
        {filtering && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery('');
              setPerson(null);
              setTag(null);
            }}
            icon={<X size={14} />}
          >
            Limpar
          </Button>
        )}
      </div>
      {filtering && visible.length === 0 ? (
        <EmptyState
          icon={<Search size={22} />}
          title="Nenhuma tarefa encontrada"
          text="Tente outro termo ou limpe os filtros."
          action={
            <Button
              variant="soft"
              onClick={() => {
                setQuery('');
                setPerson(null);
                setTag(null);
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={() => {
            setActiveId(null);
            if (snapshot) {
              d({ type: 'reorder', tasks: snapshot });
            }
          }}
        >
          <div className="board">
            {STATUSES.map(st => (
              <Column
                key={st.id}
                id={st.id}
                name={st.name}
                color={st.color}
                tasks={byStatus(st.id)}
                onAdd={addTo(st.id)}
              />
            ))}
          </div>
          <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }}>
            {active ? <TaskCard t={active} overlay /> : null}
          </DragOverlay>
        </DndContext>
      )}
      <p className="hint">
        <Ellipsis size={14} />
        Arraste os cards entre colunas · no celular, segure o card por um instante
      </p>
    </div>
  );
}
