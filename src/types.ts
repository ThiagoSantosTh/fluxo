export type Status = 'todo' | 'doing' | 'review' | 'done';
export type PriorityLevel = 'low' | 'med' | 'high' | 'urgent';
export type FileKind = 'img' | 'pdf' | 'doc' | 'fig' | 'zip';

export type CheckItem = { id: string; text: string; done: boolean };
export type Comment = { id: string; author: string; text: string; at: number };
export type Attachment = { id: string; name: string; size: number; kind: FileKind };

export type Task = {
  id: string;
  projectId: string;
  title: string;
  desc: string;
  status: Status;
  tag: string;
  priority: PriorityLevel;
  assignees: string[];
  start: string;
  due: string;
  dependsOn: string[];
  checklist: CheckItem[];
  comments: Comment[];
  attachments: Attachment[];
  order: number;
  createdAt: number;
  doneAt?: number;
};

export type Activity = { id: string; who: string; text: string; taskId?: string; at: number };
export type Toast = {
  id: string;
  text: string;
  tone?: 'ok' | 'warn' | 'info';
  who?: string;
  action?: { label: string; run: () => void };
};
export type View = 'dashboard' | 'board' | 'calendar' | 'timeline' | 'team' | 'inbox';
