import { MessageSquare, Mail } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Progress } from '../../components/Progress';
import { USERS, PROJECTS } from '../../data';
import { diffDays, iso, today } from '../../lib/dates';
import { useApp } from '../../store';

export function Team() {
  const { s: e } = useApp();
  return (
    <div className="team">
      <div className="team-grid">
        {USERS.map(u => {
          const theirs = e.tasks.filter(t => t.assignees.includes(u.id));
          const done = theirs.filter(i => i.status === 'done').length;
          const l = theirs.filter(
            i => i.status !== 'done' && diffDays(iso(today()), i.due) < 0,
          ).length;
          const s = PROJECTS.filter(p => p.members.includes(u.id));
          return (
            <article key={u.id} className="card member">
              <div className="member-top">
                <Avatar id={u.id} size={52} presence />
                <div>
                  <b>{u.name}</b>
                  <small>{u.role}</small>
                  <span className={`status ${u.online ? 'on' : ''}`}>
                    {u.online ? 'Online agora' : 'Ausente'}
                  </span>
                </div>
              </div>
              <div className="member-stats">
                <span>
                  <b>{theirs.length - done}</b>abertas
                </span>
                <span>
                  <b>{done}</b>concluídas
                </span>
                <span className={l ? 'late' : ''}>
                  <b>{l}</b>atrasadas
                </span>
              </div>
              <Progress value={theirs.length ? done / theirs.length : 0} />
              <div className="member-proj">
                {s.map(i => (
                  <span key={i.id} style={{ background: i.color + '1a', color: i.color }}>
                    {i.emoji} {i.name}
                  </span>
                ))}
              </div>
              <div className="member-act">
                <button className="btn ghost sm">
                  <MessageSquare size={14} />
                  Mensagem
                </button>
                <button className="btn ghost sm">
                  <Mail size={14} />
                  E-mail
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
