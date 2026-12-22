import type { ReactNode } from 'react';
import {
  ChevronsUpDown,
  Plus,
  X,
  LayoutDashboard,
  Inbox,
  Columns3,
  CalendarDays,
  SquareChartGantt,
  Users,
  Settings,
  RotateCcw,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { IconButton } from '../components/Button';
import { Dropdown } from '../components/Dropdown';
import { Logo } from '../components/Logo';
import { ME, PROJECTS, getUser } from '../data';
import { DAY_MS } from '../lib/dates';
import { useApp } from '../store';
import { type View } from '../types';

export function Sidebar({
  view,
  go,
  open,
  close,
}: {
  view: View;
  go: (v: View) => void;
  open: boolean;
  close: () => void;
}) {
  const { s, d } = useApp();
  const unread = Math.min(
    99,
    s.activity.filter(a => a.who !== ME && Date.now() - a.at < DAY_MS * 3).length,
  );
  const NavItem = ({
    v,
    icon,
    label,
    badge,
  }: {
    v: View;
    icon: ReactNode;
    label: string;
    badge?: number;
  }) => (
    <button
      className={`nav-item ${view === v ? 'on' : ''}`}
      onClick={() => {
        go(v);
        close();
      }}
      aria-current={view === v ? 'page' : undefined}
    >
      {icon}
      <span>{label}</span>
      {badge ? <em>{badge}</em> : null}
    </button>
  );
  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={close} />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Navegação">
        <Dropdown
          align="left"
          trigger={u => (
            <button className="ws" onClick={u}>
              <Logo />
              <span>
                <b>Fluxo Studio</b>
                <small>Plano Pro · 6 membros</small>
              </span>
              <ChevronsUpDown size={16} />
            </button>
          )}
        >
          {u => (
            <>
              <div className="menu-label">Workspaces</div>
              <button className="menu-item on" onClick={u}>
                <Logo />
                Fluxo Studio
              </button>
              <button className="menu-item" onClick={u}>
                <Plus size={16} />
                Criar workspace
              </button>
            </>
          )}
        </Dropdown>
        <IconButton label="Fechar menu" className="side-x" onClick={close}>
          <X size={18} />
        </IconButton>
        <nav>
          <span className="nav-label">Geral</span>
          <NavItem v="dashboard" icon={<LayoutDashboard size={18} />} label="Visão geral" />
          <NavItem v="inbox" icon={<Inbox size={18} />} label="Notificações" badge={unread} />
          <NavItem v="board" icon={<Columns3 size={18} />} label="Quadro" />
          <NavItem v="calendar" icon={<CalendarDays size={18} />} label="Calendário" />
          <NavItem v="timeline" icon={<SquareChartGantt size={18} />} label="Cronograma" />
          <NavItem v="team" icon={<Users size={18} />} label="Equipe" />
          <span className="nav-label">Projetos</span>
          {PROJECTS.map(u => {
            const c = s.tasks.filter(p => p.projectId === u.id);
            return (
              <button
                key={u.id}
                className={`nav-item proj ${s.projectId === u.id ? 'on' : ''}`}
                onClick={() => {
                  d({ type: 'project', id: u.id });
                  if (view === 'team' || view === 'inbox') {
                    go('board');
                  }
                  close();
                }}
              >
                <span className="proj-dot" style={{ background: u.color }} />
                <span>{u.name}</span>
                <em className="soft">{c.filter(p => p.status !== 'done').length}</em>
              </button>
            );
          })}
          <button className="nav-item add">
            <Plus size={16} />
            <span>Novo projeto</span>
          </button>
          <span className="nav-label">Configurações</span>
          <button className="nav-item">
            <Settings size={18} />
            <span>Preferências</span>
          </button>
          <button
            className="nav-item"
            onClick={() => {
              d({ type: 'reset' });
              close();
            }}
          >
            <RotateCcw size={18} />
            <span>Restaurar demo</span>
          </button>
        </nav>
        <div className="side-foot">
          <Avatar id={ME} size={36} presence />
          <span>
            <b>{getUser(ME).name}</b>
            <small>{getUser(ME).role}</small>
          </span>
        </div>
      </aside>
    </>
  );
}
