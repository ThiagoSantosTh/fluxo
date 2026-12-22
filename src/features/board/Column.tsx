import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import { IconButton, Button } from '../../components/Button';
import { type Status, type Task } from '../../types';
import { SortableCard } from './TaskCard';

export function Column({
  id,
  name,
  color,
  tasks,
  onAdd,
}: {
  id: Status;
  name: string;
  color: string;
  tasks: Task[];
  onAdd: (title: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${id}`, data: { status: id } });
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const submit = () => {
    if (title.trim()) {
      onAdd(title.trim());
    }
    setTitle('');
    setAdding(false);
  };
  return (
    <section className={`col ${isOver ? 'over' : ''}`} aria-label={name}>
      <header className="col-h">
        <span className="col-dot" style={{ background: color }} />
        <b>{name}</b>
        <em>{tasks.length}</em>
        <IconButton label="Adicionar tarefa" className="sm" onClick={() => setAdding(true)}>
          <Plus size={16} />
        </IconButton>
      </header>
      <div className="col-body" ref={setNodeRef}>
        {adding && (
          <form
            className="quick-add"
            onSubmit={e => {
              e.preventDefault();
              submit();
            }}
          >
            <textarea
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Título da tarefa…"
              rows={2}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
                if (e.key === 'Escape') {
                  setAdding(false);
                }
              }}
            />
            <div>
              <Button size="sm" type="submit">
                Adicionar
              </Button>
              <IconButton label="Cancelar" type="button" onClick={() => setAdding(false)}>
                <X size={16} />
              </IconButton>
            </div>
          </form>
        )}
        <SortableContext items={tasks.map(m => m.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(m => (
            <SortableCard key={m.id} t={m} />
          ))}
        </SortableContext>
        {tasks.length === 0 && !adding && <div className="col-empty">Arraste tarefas para cá</div>}
        {!adding && (
          <button className="add-task" onClick={() => setAdding(true)}>
            <Plus size={15} />
            Nova tarefa
          </button>
        )}
      </div>
    </section>
  );
}
