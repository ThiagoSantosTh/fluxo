import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { useSimulatedTeam } from './hooks/useSimulatedTeam';
import { newId } from './lib/dates';
import { loadState, reducer, saveState, type Action, type State } from './reducer';
import type { Status, Task, Toast } from './types';

type App = {
  s: State;
  d: Dispatch<Action>;
  toasts: Toast[];
  toast: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
  openTask: string | null;
  setOpenTask: (id: string | null) => void;
  blockedBy: (task: Task) => Task[];
  moveSafe: (id: string, status: Status, index: number) => boolean;
  deleteTask: (id: string) => void;
  typing: string | null;
};

const AppContext = createContext<App>(null!);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, undefined, loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [openTask, setOpenTask] = useState<string | null>(null);
  const stateRef = useRef(s);
  stateRef.current = s;

  useEffect(() => saveState(s), [s]);

  const dismiss = useCallback((id: string) => setToasts(list => list.filter(t => t.id !== id)), []);

  const toast = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = newId('t');
      setToasts(list => [...list.slice(-2), { ...t, id }]);
      setTimeout(() => dismiss(id), t.action ? 6000 : 3800);
    },
    [dismiss],
  );

  const typing = useSimulatedTeam(stateRef, d, toast);

  const blockedBy = useCallback(
    (task: Task) =>
      task.dependsOn
        .map(id => stateRef.current.tasks.find(t => t.id === id))
        .filter((t): t is Task => !!t && t.status !== 'done'),
    [],
  );

  // uma tarefa bloqueada não vai para revisão nem para concluído
  const moveSafe = useCallback(
    (id: string, status: Status, index: number) => {
      const task = stateRef.current.tasks.find(t => t.id === id);
      if (!task) return false;
      if ((status === 'done' || status === 'review') && task.status !== status) {
        const [first] = blockedBy(task);
        if (first) {
          toast({
            tone: 'warn',
            text: `Bloqueada por “${first.title}”. Conclua a dependência primeiro.`,
          });
          return false;
        }
      }
      d({ type: 'move', id, status, index });
      if (status === 'done' && task.status !== 'done') {
        toast({ tone: 'ok', text: `“${task.title}” concluída 🎉` });
      }
      return true;
    },
    [blockedBy, toast],
  );

  const deleteTask = useCallback(
    (id: string) => {
      const task = stateRef.current.tasks.find(t => t.id === id);
      if (!task) return;
      d({ type: 'remove', id });
      setOpenTask(null);
      toast({
        tone: 'info',
        text: `Tarefa “${task.title}” excluída.`,
        action: { label: 'Desfazer', run: () => d({ type: 'restore', task }) },
      });
    },
    [toast],
  );

  const value = useMemo(
    () => ({
      s,
      d,
      toasts,
      toast,
      dismiss,
      openTask,
      setOpenTask,
      blockedBy,
      moveSafe,
      deleteTask,
      typing,
    }),
    [s, toasts, toast, dismiss, openTask, blockedBy, moveSafe, deleteTask, typing],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
