import { useEffect, useState, type Dispatch, type MutableRefObject } from 'react';
import { ME, USERS } from '../data';
import type { Action, State } from '../reducer';
import type { Toast } from '../types';

const REPLIES = [
  'Fechei a revisão, pode seguir 👍',
  'Subi uma nova versão no Figma.',
  'Consegue dar uma olhada até amanhã?',
  'Testei no Safari e ficou ok.',
  'Atualizei o checklist.',
];
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

// Não existe back-end: a cada 28s alguém "online" marca um item ou comenta numa tarefa.
// Devolve quem está digitando, no formato "usuario:tarefa".
export function useSimulatedTeam(
  stateRef: MutableRefObject<State>,
  d: Dispatch<Action>,
  toast: (t: Omit<Toast, 'id'>) => void,
) {
  const [typing, setTyping] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      const { tasks, projectId } = stateRef.current;
      const user = pick(USERS.filter(u => u.online && u.id !== ME));
      const open = tasks.filter(t => t.projectId === projectId && t.status !== 'done');
      const task = pick(open.filter(t => t.assignees.includes(user.id))) ?? open[0];
      if (!task) return;

      const name = user.name.split(' ')[0];
      const item = task.checklist.find(c => !c.done);
      if (item && Math.random() < 0.5) {
        d({ type: 'toggleCheck', id: task.id, checkId: item.id, by: user.id });
        toast({ who: user.id, text: `${name} concluiu “${item.text}” em ${task.title}` });
        return;
      }
      setTyping(`${user.id}:${task.id}`);
      setTimeout(() => {
        setTyping(null);
        d({ type: 'comment', id: task.id, text: pick(REPLIES), by: user.id });
        toast({ who: user.id, text: `${name} comentou em ${task.title}` });
      }, 2600);
    }, 28000);
    return () => clearInterval(timer);
  }, [stateRef, d, toast]);

  return typing;
}
