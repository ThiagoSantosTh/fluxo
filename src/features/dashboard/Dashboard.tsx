import { useState, type CSSProperties } from 'react';
import { CircleCheck, ListTodo, AlarmClock, Gauge, TrendingUp } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Kpi } from '../../components/Kpi';
import { Progress } from '../../components/Progress';
import { Segmented } from '../../components/Segmented';
import { WEEKS, PROJECTS, USERS, STATUSES, getUser, getProject } from '../../data';
import { diffDays, iso, today, DAY_MS, dueInfo, timeAgo } from '../../lib/dates';
import { useApp } from '../../store';

export function Dashboard() {
  const { s, setOpenTask } = useApp();
  const [scope, setScope] = useState('project');
  const tasks = s.tasks.filter(t => scope === 'all' || t.projectId === s.projectId);
  const done = tasks.filter(t => t.status === 'done');
  const open = tasks.filter(t => t.status !== 'done');
  const late = open.filter(t => diffDays(iso(today()), t.due) < 0);
  const thisWeek = done.filter(t => t.doneAt && Date.now() - t.doneAt < 7 * DAY_MS).length;
  const weeks = [
    ...WEEKS.map(([d, f]) => ({ l: d, v: f })),
    { l: 'Atual', v: Math.max(thisWeek, 4) + 6 },
  ];
  const max = Math.max(...weeks.map(w => w.v));
  const progress = tasks.length ? done.length / tasks.length : 0;
  const onTime = done.length
    ? done.filter(t => !t.doneAt || iso(new Date(t.doneAt)) <= t.due).length / done.length
    : 1;
  const project = getProject(s.projectId);
  const load = (scope === 'all' ? USERS.map(u => u.id) : project.members)
    .map(d => {
      const f = open.filter(t => t.assignees.includes(d));
      return {
        id: d,
        open: f.length,
        late: f.filter(v => diffDays(iso(today()), v.due) < 0).length,
      };
    })
    .sort((a, b) => b.open - a.open);
  const maxLoad = Math.max(1, ...load.map(l => l.open));
  const upcoming = [...open].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  return (
    <div className="dash">
      <div className="dash-h">
        <div>
          <h2>Olá, Thiago 👋</h2>
          <p className="muted">
            Aqui está o resumo {scope === 'all' ? 'de todos os projetos' : `de ${project.name}`}.
          </p>
        </div>
        <Segmented
          value={scope}
          onChange={setScope}
          options={[
            { id: 'project', label: 'Projeto atual' },
            { id: 'all', label: 'Todos' },
          ]}
        />
      </div>
      <div className="kpis">
        <Kpi
          label="Concluídas"
          value={done.length}
          delta={`+${thisWeek} nesta semana`}
          tone="up"
          icon={<CircleCheck size={18} />}
        />
        <Kpi
          label="Em aberto"
          value={open.length}
          delta={`${open.filter(t => t.status === 'doing').length} em andamento`}
          icon={<ListTodo size={18} />}
        />
        <Kpi
          label="Atrasadas"
          value={late.length}
          delta={late.length ? 'precisam de atenção' : 'tudo em dia'}
          tone={late.length ? 'down' : 'up'}
          icon={<AlarmClock size={18} />}
        />
        <Kpi
          label="Entregas no prazo"
          value={`${Math.round(onTime * 100)}%`}
          delta="meta: 85%"
          tone={onTime >= 0.85 ? 'up' : 'down'}
          icon={<Gauge size={18} />}
        />
      </div>
      <div className="dash-grid">
        <section className="card chart">
          <header className="card-h">
            <div>
              <b>Produtividade</b>
              <small>Tarefas concluídas por semana</small>
            </div>
            <span className="pill up">
              <TrendingUp size={14} />
              +18%
            </span>
          </header>
          <div className="bars">
            {weeks.map((w, i) => (
              <div key={w.l} className={i === weeks.length - 1 ? 'on' : ''}>
                <em>{w.v}</em>
                <i style={{ height: `${(w.v / max) * 100}%` }} />
                <span>{w.l}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card progress-card">
          <header className="card-h">
            <div>
              <b>Progresso</b>
              <small>
                {done.length} de {tasks.length} tarefas
              </small>
            </div>
          </header>
          <div className="donut" style={{ '--p': progress } as CSSProperties}>
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="48" />
              <circle
                cx="60"
                cy="60"
                r="48"
                className="v"
                style={{ strokeDasharray: `${progress * 301.6} 301.6` }}
              />
            </svg>
            <b>{Math.round(progress * 100)}%</b>
          </div>
          <ul className="legend">
            {STATUSES.map(st => {
              const f = tasks.filter(t => t.status === st.id).length;
              return (
                <li key={st.id}>
                  <i style={{ background: st.color }} />
                  {st.name}
                  <b>{f}</b>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card">
          <header className="card-h">
            <div>
              <b>Carga da equipe</b>
              <small>Tarefas abertas por pessoa</small>
            </div>
          </header>
          <ul className="load">
            {load.map(l => (
              <li key={l.id}>
                <Avatar id={l.id} size={30} presence />
                <span>
                  <b>{getUser(l.id).name}</b>
                  <small>{getUser(l.id).role}</small>
                </span>
                <div className="load-bar">
                  <i
                    style={{ width: `${(l.open / maxLoad) * 100}%` }}
                    className={l.open >= 4 ? 'hi' : ''}
                  />
                </div>
                <em>
                  {l.open}
                  {l.late > 0 && (
                    <small className="late">
                      {' '}
                      · {l.late} atrasada{l.late > 1 ? 's' : ''}
                    </small>
                  )}
                </em>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <header className="card-h">
            <div>
              <b>Próximos prazos</b>
              <small>O que vence primeiro</small>
            </div>
          </header>
          <ul className="upcoming">
            {upcoming.map(t => {
              const f = dueInfo(t);
              return (
                <li key={t.id}>
                  <button onClick={() => setOpenTask(t.id)}>
                    <span className={`due-dot ${f.cls}`} />
                    <span>
                      <b>{t.title}</b>
                      <small>{getProject(t.projectId).name}</small>
                    </span>
                    <em className={`due ${f.cls}`}>{f.label}</em>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card activity">
          <header className="card-h">
            <div>
              <b>Atividade recente</b>
              <small>Ao vivo da sua equipe</small>
            </div>
            <span className="live">
              <i />
              ao vivo
            </span>
          </header>
          <ul className="acts">
            {s.activity.slice(0, 7).map(a => (
              <li key={a.id}>
                <Avatar id={a.who} size={28} />
                <span>
                  <b>{getUser(a.who).name.split(' ')[0]}</b> {a.text}
                </span>
                <small>{timeAgo(a.at)}</small>
              </li>
            ))}
          </ul>
        </section>
        <section className="card projects-card">
          <header className="card-h">
            <div>
              <b>Projetos</b>
              <small>Andamento geral</small>
            </div>
          </header>
          {PROJECTS.map(p => {
            const f = s.tasks.filter(t => t.projectId === p.id);
            const v = f.filter(g => g.status === 'done').length;
            return (
              <div key={p.id} className="proj-row">
                <span className="proj-ic" style={{ background: p.color + '22' }}>
                  {p.emoji}
                </span>
                <span>
                  <b>{p.name}</b>
                  <small>
                    {v}/{f.length} tarefas
                  </small>
                </span>
                <Progress value={f.length ? v / f.length : 0} />
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
