import { type View } from './types';

const VIEWS: View[] = ['dashboard', 'board', 'calendar', 'timeline', 'team', 'inbox'];

export const TITLES: Record<View, string> = {
  dashboard: 'Visão geral',
  board: 'Quadro',
  calendar: 'Calendário',
  timeline: 'Cronograma',
  team: 'Equipe',
  inbox: 'Notificações',
};

export const viewFromHash = (): View => {
  const hash = location.hash.slice(1) as View;
  return VIEWS.includes(hash) ? hash : 'board';
};
