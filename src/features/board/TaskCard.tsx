import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Lock, SquareCheckBig, MessageSquare, Paperclip, CalendarDays } from 'lucide-react';
import { AvatarStack } from '../../components/Avatar';
import { Progress } from '../../components/Progress';
import { Tag, Priority } from '../../components/Tag';
import { getUser } from '../../data';
import { dueInfo } from '../../lib/dates';
import { useApp } from '../../store';
import { type Task } from '../../types';

export function TaskCard({ t, overlay }: { t: Task; overlay?: boolean }) {
  const { setOpenTask, blockedBy, typing } = useApp();
  const done = t.checklist.filter(c => c.done).length;
  const blockers = blockedBy(t);
  const due = dueInfo(t);
  const typingUser = typing?.endsWith(`:${t.id}`) ? typing.split(':')[0] : null;
  return (
    <article
      className={`tcard ${overlay ? 'overlay' : ''} ${t.status === 'done' ? 'is-done' : ''}`}
      onClick={() => !overlay && setOpenTask(t.id)}
      onKeyDown={e => {
        if (e.key === 'Enter') {
          setOpenTask(t.id);
        }
      }}
    >
      <div className="tcard-top">
        <Tag name={t.tag} />
        <Priority p={t.priority} label={false} />
        {blockers.length > 0 && (
          <span
            className="blocked"
            title={`Bloqueada por ${blockers.map(c => c.title).join(', ')}`}
          >
            <Lock size={12} />
            Bloqueada
          </span>
        )}
      </div>
      <h4>{t.title}</h4>
      {t.checklist.length > 0 && (
        <div className="tcard-check">
          <SquareCheckBig size={14} />
          <span>
            {done}/{t.checklist.length}
          </span>
          <Progress
            value={done / t.checklist.length}
            tone={done === t.checklist.length ? 'ok' : undefined}
          />
        </div>
      )}
      <div className="tcard-foot">
        <AvatarStack ids={t.assignees} max={3} size={24} />
        <div className="tcard-meta">
          {typingUser && (
            <span className="typing" title={`${getUser(typingUser).name} está digitando`}>
              <i />
              <i />
              <i />
            </span>
          )}
          {t.comments.length > 0 && (
            <span>
              <MessageSquare size={13} />
              {t.comments.length}
            </span>
          )}
          {t.attachments.length > 0 && (
            <span>
              <Paperclip size={13} />
              {t.attachments.length}
            </span>
          )}
          <span className={`due ${due.cls}`}>
            <CalendarDays size={13} />
            {due.label}
          </span>
        </div>
      </div>
    </article>
  );
}

export function SortableCard({ t }: { t: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: t.id,
    data: { status: t.status },
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`sortable ${isDragging ? 'ghost' : ''}`}
      {...attributes}
      {...listeners}
    >
      <TaskCard t={t} />
    </div>
  );
}
