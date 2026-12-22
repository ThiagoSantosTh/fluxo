import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { getStatus, getProject } from '../data';
import { useApp } from '../store';

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const { s, setOpenTask, d } = useApp();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const results = useMemo(
    () => s.tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase())).slice(0, 7),
    [s.tasks, query],
  );
  const openResult = (id: string) => {
    const task = s.tasks.find(t => t.id === id)!;
    d({ type: 'project', id: task.projectId });
    setOpenTask(id);
    onClose();
  };
  return (
    <div
      className="cmdk-wrap"
      onMouseDown={e => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="cmdk" role="dialog" aria-label="Buscar">
        <label>
          <Search size={18} />
          <input
            autoFocus
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            placeholder="Buscar tarefas em todos os projetos…"
            onKeyDown={e => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor(i => Math.min(i + 1, results.length - 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor(i => Math.max(i - 1, 0));
              }
              if (e.key === 'Enter' && results[cursor]) {
                openResult(results[cursor].id);
              }
              if (e.key === 'Escape') {
                onClose();
              }
            }}
          />
          <kbd>Esc</kbd>
        </label>
        <ul>
          {results.map((t, i) => (
            <li key={t.id}>
              <button
                className={i === cursor ? 'on' : ''}
                onMouseEnter={() => setCursor(i)}
                onClick={() => openResult(t.id)}
              >
                <i style={{ background: getStatus(t.status).color }} />
                <span>{t.title}</span>
                <small>{getProject(t.projectId).name}</small>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="muted small cmdk-empty">Nada encontrado para “{query}”.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
