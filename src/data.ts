import { day, hoursAgo, parse, HOUR_MS, DAY_MS } from './lib/dates';
import { type Status, type PriorityLevel, type Task, type Activity } from './types';

export const STATUSES: { id: Status; name: string; color: string }[] = [
  { id: 'todo', name: 'A fazer', color: '#94A3B8' },
  { id: 'doing', name: 'Em andamento', color: '#6366F1' },
  { id: 'review', name: 'Em revisão', color: '#F59E0B' },
  { id: 'done', name: 'Concluído', color: '#10B981' },
];

export const PRIORITIES: Record<PriorityLevel, { name: string; color: string }> = {
  low: { name: 'Baixa', color: '#64748B' },
  med: { name: 'Média', color: '#2563EB' },
  high: { name: 'Alta', color: '#EA580C' },
  urgent: { name: 'Urgente', color: '#DC2626' },
};

export const TAGS: Record<string, { bg: string; fg: string }> = {
  Pesquisa: { bg: '#FEF3C7', fg: '#92400E' },
  Design: { bg: '#EDE9FE', fg: '#5B21B6' },
  'Front-end': { bg: '#DBEAFE', fg: '#1E40AF' },
  'Back-end': { bg: '#DCFCE7', fg: '#166534' },
  Branding: { bg: '#FCE7F3', fg: '#9D174D' },
  QA: { bg: '#E0F2FE', fg: '#075985' },
  Conteúdo: { bg: '#FFEDD5', fg: '#9A3412' },
};

export const USERS = [
  { id: 'u1', name: 'Thiago Santos', role: 'Product Designer', color: '#6366F1', online: true },
  { id: 'u2', name: 'Laila Rashid', role: 'UX Researcher', color: '#EC4899', online: true },
  { id: 'u3', name: 'Diego Moraes', role: 'Front-end', color: '#0EA5E9', online: true },
  { id: 'u4', name: 'Carol Lima', role: 'Back-end', color: '#10B981', online: false },
  { id: 'u5', name: 'Arthur Reis', role: 'QA', color: '#F59E0B', online: true },
  { id: 'u6', name: 'Mariana Alves', role: 'Product Manager', color: '#8B5CF6', online: false },
];

export const ME = 'u1';

export const PROJECTS = [
  {
    id: 'p1',
    name: 'Website Revamp',
    color: '#6366F1',
    emoji: '🌐',
    members: ['u1', 'u2', 'u3', 'u5', 'u6'],
    desc: 'Novo site institucional com foco em conversão.',
  },
  {
    id: 'p2',
    name: 'App Mobile',
    color: '#EC4899',
    emoji: '📱',
    members: ['u1', 'u3', 'u4', 'u5'],
    desc: 'App de fidelidade para iOS e Android.',
  },
  {
    id: 'p3',
    name: 'Portal do Cliente',
    color: '#10B981',
    emoji: '🧾',
    members: ['u2', 'u4', 'u6'],
    desc: 'Área logada com faturas e suporte.',
  },
];

const toChecklist = (items: [string, boolean][]) =>
  items.map(([text, done], i) => ({
    id: `c${i}${Math.random().toString(36).slice(2, 6)}`,
    text,
    done,
  }));

const SEED: any[] = [
  {
    id: 't1',
    projectId: 'p1',
    title: 'Entrevistas com clientes',
    desc: 'Conduzir 6 entrevistas para entender por que visitantes saem sem pedir orçamento.',
    status: 'done',
    tag: 'Pesquisa',
    priority: 'high',
    assignees: ['u2', 'u1'],
    start: day(-14),
    due: day(-8),
    dependsOn: [],
    checklist: [
      ['Roteiro aprovado', true],
      ['6 entrevistas', true],
      ['Síntese em afinidade', true],
    ],
    comments: [['u2', 'Síntese no FigJam, principais dores marcadas em vermelho.', 200]],
    attachments: [{ name: 'sintese-entrevistas.pdf', size: 24e5, kind: 'pdf' }],
  },
  {
    id: 't2',
    projectId: 'p1',
    title: 'Arquitetura da informação',
    desc: 'Novo mapa do site com base nas entrevistas e no card sorting.',
    status: 'done',
    tag: 'Design',
    priority: 'med',
    assignees: ['u1'],
    start: day(-8),
    due: day(-4),
    dependsOn: ['t1'],
    checklist: [
      ['Card sorting', true],
      ['Sitemap v2', true],
    ],
  },
  {
    id: 't3',
    projectId: 'p1',
    title: 'Wireframes da home',
    desc: 'Baixa fidelidade da home, serviços e contato. Validar hierarquia antes do visual.',
    status: 'review',
    tag: 'Design',
    priority: 'high',
    assignees: ['u1', 'u6'],
    start: day(-4),
    due: day(1),
    dependsOn: ['t2'],
    checklist: [
      ['Home', true],
      ['Serviços', true],
      ['Contato', true],
      ['Versão mobile', false],
    ],
    comments: [
      ['u6', 'Adorei o bloco de prova social logo após o herói. Dá para testar com 5 usuários?', 5],
      ['u1', '@Mariana sim! Marquei com a Laila para quinta.', 3],
    ],
    attachments: [
      { name: 'wireframes-home.fig', size: 58e5, kind: 'fig' },
      { name: 'referencias.png', size: 86e4, kind: 'img' },
    ],
  },
  {
    id: 't4',
    projectId: 'p1',
    title: 'Design system: componentes base',
    desc: 'Botões, inputs, cards e tokens de cor/tipografia no Figma e no código.',
    status: 'doing',
    tag: 'Design',
    priority: 'high',
    assignees: ['u1', 'u3'],
    start: day(-3),
    due: day(4),
    dependsOn: [],
    checklist: [
      ['Tokens', true],
      ['Botões', true],
      ['Inputs', false],
      ['Cards', false],
      ['Documentação', false],
    ],
    comments: [['u3', 'Tokens já estão no Tailwind config 🎉', 20]],
  },
  {
    id: 't5',
    projectId: 'p1',
    title: 'Desenvolver home responsiva',
    desc: 'Implementar a home a partir dos wireframes aprovados e do design system.',
    status: 'todo',
    tag: 'Front-end',
    priority: 'med',
    assignees: ['u3'],
    start: day(5),
    due: day(11),
    dependsOn: ['t3', 't4'],
    checklist: [
      ['Herói', false],
      ['Serviços', false],
      ['Formulário', false],
    ],
  },
  {
    id: 't6',
    projectId: 'p1',
    title: 'Formulário de orçamento',
    desc: 'Formulário em etapas com validação e envio para o CRM.',
    status: 'doing',
    tag: 'Back-end',
    priority: 'urgent',
    assignees: ['u4', 'u3'],
    start: day(-2),
    due: day(0),
    dependsOn: [],
    checklist: [
      ['Endpoint', true],
      ['Validação', false],
      ['Integração CRM', false],
    ],
    comments: [['u4', 'O CRM pede token novo, aguardando o cliente.', 26]],
  },
  {
    id: 't7',
    projectId: 'p1',
    title: 'Textos da home e serviços',
    desc: 'Copy orientado a benefício, revisado pelo cliente.',
    status: 'todo',
    tag: 'Conteúdo',
    priority: 'low',
    assignees: ['u6'],
    start: day(1),
    due: day(6),
    dependsOn: ['t2'],
    checklist: [
      ['Home', false],
      ['Serviços', false],
    ],
  },
  {
    id: 't8',
    projectId: 'p1',
    title: 'Testes de usabilidade',
    desc: 'Teste moderado com 5 usuários no protótipo navegável.',
    status: 'todo',
    tag: 'QA',
    priority: 'med',
    assignees: ['u2', 'u5'],
    start: day(5),
    due: day(8),
    dependsOn: ['t3'],
    checklist: [
      ['Roteiro', false],
      ['Recrutamento', false],
      ['Relatório', false],
    ],
  },
  {
    id: 't9',
    projectId: 'p1',
    title: 'Identidade visual atualizada',
    desc: 'Refinar logo, paleta e fotografia.',
    status: 'done',
    tag: 'Branding',
    priority: 'med',
    assignees: ['u1'],
    start: day(-12),
    due: day(-6),
    dependsOn: [],
    checklist: [
      ['Logo', true],
      ['Paleta', true],
      ['Guia', true],
    ],
  },
  {
    id: 't10',
    projectId: 'p1',
    title: 'QA cross-browser',
    desc: 'Chrome, Safari, Firefox e Edge; iOS e Android.',
    status: 'todo',
    tag: 'QA',
    priority: 'high',
    assignees: ['u5'],
    start: day(12),
    due: day(14),
    dependsOn: ['t5'],
    checklist: [
      ['Desktop', false],
      ['Mobile', false],
    ],
  },
  {
    id: 't11',
    projectId: 'p1',
    title: 'Ajustes de acessibilidade',
    desc: 'Contraste, foco visível e navegação por teclado.',
    status: 'review',
    tag: 'Front-end',
    priority: 'med',
    assignees: ['u3', 'u5'],
    start: day(-2),
    due: day(2),
    dependsOn: [],
    checklist: [
      ['Contraste AA', true],
      ['Foco visível', true],
      ['Leitor de tela', false],
    ],
  },
  {
    id: 't12',
    projectId: 'p2',
    title: 'Fluxo de cadastro',
    desc: 'Cadastro em 3 passos com login social.',
    status: 'doing',
    tag: 'Design',
    priority: 'high',
    assignees: ['u1'],
    start: day(-3),
    due: day(3),
    dependsOn: [],
    checklist: [
      ['Wireflow', true],
      ['UI', false],
    ],
  },
  {
    id: 't13',
    projectId: 'p2',
    title: 'API de pontos',
    desc: 'Endpoints de saldo e resgate.',
    status: 'todo',
    tag: 'Back-end',
    priority: 'med',
    assignees: ['u4'],
    start: day(1),
    due: day(10),
    dependsOn: [],
    checklist: [],
  },
  {
    id: 't14',
    projectId: 'p3',
    title: 'Tela de faturas',
    desc: 'Lista com filtros e segunda via em PDF.',
    status: 'review',
    tag: 'Front-end',
    priority: 'med',
    assignees: ['u2', 'u4'],
    start: day(-5),
    due: day(1),
    dependsOn: [],
    checklist: [
      ['Lista', true],
      ['Filtros', true],
      ['PDF', false],
    ],
  },
];

export function seedTasks(): Task[] {
  return SEED.map((t, i) => ({
    ...t,
    checklist: toChecklist(t.checklist ?? []),
    comments: (t.comments ?? []).map(([author, text, hours], j) => ({
      id: `m${i}${j}`,
      author,
      text,
      at: hoursAgo(hours),
    })),
    attachments: (t.attachments ?? []).map((file, j) => ({ ...file, id: `a${i}${j}` })),
    order: i,
    createdAt: hoursAgo(400 - i * 10),
    doneAt: t.status === 'done' ? parse(t.due).getTime() + 15 * HOUR_MS - DAY_MS : undefined,
  }));
}

export function seedActivity(): Activity[] {
  return [
    {
      id: 'ac1',
      who: 'u3',
      text: 'concluiu “Tokens” em Design system',
      taskId: 't4',
      at: hoursAgo(1),
    },
    { id: 'ac2', who: 'u6', text: 'comentou em Wireframes da home', taskId: 't3', at: hoursAgo(5) },
    {
      id: 'ac3',
      who: 'u1',
      text: 'moveu Wireframes da home para Em revisão',
      taskId: 't3',
      at: hoursAgo(7),
    },
    {
      id: 'ac4',
      who: 'u4',
      text: 'anexou um arquivo em Formulário de orçamento',
      taskId: 't6',
      at: hoursAgo(26),
    },
    {
      id: 'ac5',
      who: 'u2',
      text: 'concluiu Entrevistas com clientes',
      taskId: 't1',
      at: hoursAgo(48),
    },
  ];
}

export const WEEKS: [string, number][] = [
  ['S-5', 6],
  ['S-4', 9],
  ['S-3', 7],
  ['S-2', 11],
  ['S-1', 12],
];

export const getUser = (id: string) => USERS.find(u => u.id === id)!;
export const getStatus = (id: Status) => STATUSES.find(st => st.id === id)!;
export const getProject = (id: string) => PROJECTS.find(p => p.id === id)!;
