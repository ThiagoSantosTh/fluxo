import { type Task } from '../types';

export const DAY_MS = 86400000;

export const HOUR_MS = 3600000;

const pad = (n: number) => String(n).padStart(2, '0');

export const iso = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const today = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

export const addDays = (date: string | Date, days: number) => {
  const d = typeof date == 'string' ? parse(date) : new Date(date);
  d.setDate(d.getDate() + days);
  return iso(d);
};

export const parse = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const diffDays = (from: string, to: string) =>
  Math.round((parse(to).getTime() - parse(from).getTime()) / DAY_MS);

export const day = (offset: number) => addDays(today(), offset);

export const hoursAgo = (h: number) => Date.now() - h * HOUR_MS;

let uid = 100;

export const newId = (prefix = 'id') =>
  `${prefix}${Date.now().toString(36)}${(uid++).toString(36)}`;

const fmtDay = (date: string) => {
  const [t, m, d] = date.split('-').map(Number);
  return new Date(t, m - 1, d)
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    .replace('.', '');
};

export const timeAgo = (at: number) => {
  const t = Math.round((Date.now() - at) / 6e4);
  if (t < 1) return 'agora';
  if (t < 60) return `há ${t} min`;
  const hours = Math.round(t / 60);
  return hours < 24 ? `há ${hours} h` : `há ${Math.round(hours / 24)} d`;
};

export function dueInfo(task: Task) {
  const days = diffDays(iso(today()), task.due);
  return task.status === 'done'
    ? { label: fmtDay(task.due), cls: '' }
    : days < 0
      ? { label: `Atrasada ${-days}d`, cls: 'late' }
      : days === 0
        ? { label: 'Hoje', cls: 'soon' }
        : days === 1
          ? { label: 'Amanhã', cls: 'soon' }
          : { label: fmtDay(task.due), cls: '' };
}
