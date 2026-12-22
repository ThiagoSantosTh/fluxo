import { ME, STATUSES, seedActivity, seedTasks } from './data';
import { newId } from './lib/dates';
import type { Activity, Attachment, Status, Task } from './types';

export type State = { tasks: Task[]; activity: Activity[]; projectId: string };
export type Action =
  | { type: 'move'; id: string; status: Status; index: number }
  | { type: 'reorder'; tasks: Task[] }
  | { type: 'add'; task: Task }
  | { type: 'update'; id: string; patch: Partial<Task> }
  | { type: 'remove'; id: string }
  | { type: 'restore'; task: Task }
  | { type: 'toggleCheck'; id: string; checkId: string; by?: string }
  | { type: 'addCheck'; id: string; text: string }
  | { type: 'comment'; id: string; text: string; by: string }
  | { type: 'attach'; id: string; file: Attachment }
  | { type: 'unattach'; id: string; fileId: string }
  | { type: 'project'; id: string }
  | { type: 'log'; who: string; text: string; taskId?: string }
  | { type: 'reset' };

const STORAGE_KEY = 'fluxo-demo-v1';

const fresh = (): State => ({ tasks: seedTasks(), activity: seedActivity(), projectId: 'p1' });

export function loadState(): State {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // sem acesso ao storage, segue com os dados de exemplo
  }
  return fresh();
}

export function saveState(state: State) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // modo privado
  }
}

const titleOf = (s: State, id: string) => s.tasks.find(t => t.id === id)?.title ?? '';

const log = (s: State, who: string, text: string, taskId?: string) =>
  [{ id: newId('ac'), who, text, taskId, at: Date.now() }, ...s.activity].slice(0, 40);

const patchTask = (s: State, id: string, change: (t: Task) => Task) =>
  s.tasks.map(t => (t.id === id ? change(t) : t));

function move(s: State, id: string, status: Status, index: number): State {
  const task = s.tasks.find(t => t.id === id);
  if (!task) return s;

  const rest = s.tasks.filter(t => t.id !== id);
  const column = rest
    .filter(t => t.status === status && t.projectId === task.projectId)
    .sort((a, b) => a.order - b.order);
  const moved: Task = {
    ...task,
    status,
    doneAt: status === 'done' ? (task.doneAt ?? Date.now()) : undefined,
  };
  column.splice(Math.max(0, Math.min(index, column.length)), 0, moved);

  const inColumn = new Set(column.map(t => t.id));
  const name = STATUSES.find(st => st.id === status)!.name;
  return {
    ...s,
    tasks: [
      ...rest.filter(t => !inColumn.has(t.id)),
      ...column.map((t, i) => ({ ...t, order: i })),
    ],
    activity:
      task.status !== status ? log(s, ME, `moveu ${task.title} para ${name}`, id) : s.activity,
  };
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'move':
      return move(s, a.id, a.status, a.index);
    case 'reorder':
      return { ...s, tasks: a.tasks };
    case 'add':
      return {
        ...s,
        tasks: [...s.tasks, a.task],
        activity: log(s, ME, `criou ${a.task.title}`, a.task.id),
      };
    case 'update':
      return { ...s, tasks: patchTask(s, a.id, t => ({ ...t, ...a.patch })) };
    case 'remove':
      return {
        ...s,
        tasks: s.tasks
          .filter(t => t.id !== a.id)
          .map(t => ({ ...t, dependsOn: t.dependsOn.filter(id => id !== a.id) })),
      };
    case 'restore':
      return { ...s, tasks: [...s.tasks, a.task] };
    case 'toggleCheck': {
      const item = s.tasks.find(t => t.id === a.id)?.checklist.find(c => c.id === a.checkId);
      if (!item) return s;
      return {
        ...s,
        tasks: patchTask(s, a.id, t => ({
          ...t,
          checklist: t.checklist.map(c => (c.id === a.checkId ? { ...c, done: !c.done } : c)),
        })),
        activity: item.done
          ? s.activity
          : log(s, a.by ?? ME, `concluiu “${item.text}” em ${titleOf(s, a.id)}`, a.id),
      };
    }
    case 'addCheck':
      return {
        ...s,
        tasks: patchTask(s, a.id, t => ({
          ...t,
          checklist: [...t.checklist, { id: newId('c'), text: a.text, done: false }],
        })),
      };
    case 'comment':
      return {
        ...s,
        tasks: patchTask(s, a.id, t => ({
          ...t,
          comments: [...t.comments, { id: newId('m'), author: a.by, text: a.text, at: Date.now() }],
        })),
        activity: log(s, a.by, `comentou em ${titleOf(s, a.id)}`, a.id),
      };
    case 'attach':
      return {
        ...s,
        tasks: patchTask(s, a.id, t => ({ ...t, attachments: [...t.attachments, a.file] })),
        activity: log(s, ME, `anexou ${a.file.name} em ${titleOf(s, a.id)}`, a.id),
      };
    case 'unattach':
      return {
        ...s,
        tasks: patchTask(s, a.id, t => ({
          ...t,
          attachments: t.attachments.filter(f => f.id !== a.fileId),
        })),
      };
    case 'project':
      return { ...s, projectId: a.id };
    case 'log':
      return { ...s, activity: log(s, a.who, a.text, a.taskId) };
    case 'reset':
      return fresh();
  }
}
