import type { LucideIcon } from 'lucide-react';
import type { View } from '../types';
import { useState, useRef, useEffect } from 'react';
import {
  Menu,
  PanelLeft,
  Search,
  Sun,
  Moon,
  Bell,
  Columns3,
  CalendarDays,
  SquareChartGantt,
  Plus,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import { AvatarStack, Avatar } from '../components/Avatar';
import { IconButton, Button } from '../components/Button';
import { Progress } from '../components/Progress';
import { Toasts } from '../components/Toasts';
import { USERS, ME, getProject } from '../data';
import { Board } from '../features/board/Board';
import { Calendar } from '../features/calendar/Calendar';
import { Dashboard } from '../features/dashboard/Dashboard';
import { Notifications } from '../features/inbox/Notifications';
import { TaskDrawer } from '../features/task/TaskDrawer';
import { Team } from '../features/team/Team';
import { Timeline } from '../features/timeline/Timeline';
import { newId, iso, today, addDays } from '../lib/dates';
import { useApp } from '../store';
import { viewFromHash, TITLES } from '../views';
import { CommandPalette } from './CommandPalette';
import { Sidebar } from './Sidebar';

const TABS: [View, LucideIcon, string][] = [
  ['dashboard', LayoutDashboard, 'Início'],
  ['board', Columns3, 'Quadro'],
  ['calendar', CalendarDays, 'Agenda'],
  ['timeline', SquareChartGantt, 'Cronograma'],
  ['team', Users, 'Equipe'],
];

export function Shell() {
  const { s, d, setOpenTask, openTask } = useApp();
  const [view, setView] = useState(viewFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('fluxo-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const main = useRef<any>(null);
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem('fluxo-theme', dark ? 'dark' : 'light');
    } catch {}
  }, [dark]);
  useEffect(() => {
    const onKey = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const go = next => {
    if (location.hash.slice(1) !== next) {
      location.hash = next;
    }
    setView(next);
    main.current?.scrollTo(0, 0);
  };
  const project = getProject(s.projectId);
  const tasks = s.tasks.filter(t => t.projectId === project.id);
  const progress = tasks.length ? tasks.filter(t => t.status === 'done').length / tasks.length : 0;
  const online = USERS.filter(u => u.online).map(u => u.id);
  const isProjectView = view === 'board' || view === 'calendar' || view === 'timeline';
  const createTask = () => {
    const id = newId('t');
    d({
      type: 'add',
      task: {
        id,
        projectId: s.projectId,
        title: 'Nova tarefa',
        desc: '',
        status: 'todo',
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
    setOpenTask(id);
  };
  return (
    <div className={`app ${collapsed ? 'collapsed' : ''}`}>
      <Sidebar view={view} go={go} open={menuOpen} close={() => setMenuOpen(false)} />
      <div className="main" ref={main}>
        <header className="topbar">
          <IconButton label="Abrir menu" className="only-m" onClick={() => setMenuOpen(true)}>
            <Menu size={20} />
          </IconButton>
          <IconButton
            label="Recolher menu"
            className="only-d"
            onClick={() => setCollapsed(v => !v)}
          >
            <PanelLeft size={19} />
          </IconButton>
          <h1>{TITLES[view]}</h1>
          <button className="search-btn" onClick={() => setSearchOpen(true)}>
            <Search size={16} />
            <span>Buscar tarefas…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="top-r">
            <span className="presence only-d" title="Online agora">
              <AvatarStack ids={online} max={4} size={28} />
            </span>
            <IconButton label="Buscar" className="only-m" onClick={() => setSearchOpen(true)}>
              <Search size={19} />
            </IconButton>
            <IconButton
              label={dark ? 'Tema claro' : 'Tema escuro'}
              onClick={() => setDark(v => !v)}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </IconButton>
            <IconButton label="Notificações" onClick={() => go('inbox')} className="bell">
              <Bell size={18} />
              <i />
            </IconButton>
            <span className="only-d">
              <Avatar id={ME} size={34} presence />
            </span>
          </div>
        </header>
        {isProjectView && (
          <div className="proj-head">
            <span className="proj-ic big" style={{ background: project.color + '1f' }}>
              {project.emoji}
            </span>
            <div className="proj-info">
              <h2>{project.name}</h2>
              <div className="proj-prog">
                <Progress value={progress} />
                <small>
                  {Math.round(progress * 100)}% concluído · {tasks.length} tarefas
                </small>
              </div>
            </div>
            <div className="proj-tabs" role="tablist">
              {['board', 'calendar', 'timeline'].map(tab => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={view === tab}
                  className={view === tab ? 'on' : ''}
                  onClick={() => go(tab)}
                >
                  {tab === 'board' ? (
                    <Columns3 size={16} />
                  ) : tab === 'calendar' ? (
                    <CalendarDays size={16} />
                  ) : (
                    <SquareChartGantt size={16} />
                  )}
                  {TITLES[tab]}
                </button>
              ))}
            </div>
            <AvatarStack ids={project.members} max={4} size={30} />
            <Button icon={<Plus size={16} />} onClick={createTask} className="new-task">
              Nova tarefa
            </Button>
          </div>
        )}
        <div key={view} className="content">
          {view === 'dashboard' && <Dashboard />}
          {view === 'board' && <Board />}
          {view === 'calendar' && <Calendar />}
          {view === 'timeline' && <Timeline />}
          {view === 'team' && <Team />}
          {view === 'inbox' && <Notifications />}
        </div>
      </div>
      <nav className="tabbar" aria-label="Navegação principal">
        {TABS.map(([id, Icon, label]) => (
          <button key={id} className={view === id ? 'on' : ''} onClick={() => go(id)}>
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {isProjectView && !openTask && (
        <button className="fab" aria-label="Nova tarefa" onClick={createTask}>
          <Plus size={24} />
        </button>
      )}
      {openTask && <TaskDrawer />}
      {searchOpen && <CommandPalette onClose={() => setSearchOpen(false)} />}
      <Toasts />
    </div>
  );
}
