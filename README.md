# Fluxo

Gestão de tarefas para times pequenos. As mesmas tarefas aparecem em quadro, calendário e linha do tempo, e dá para arrastar em qualquer uma das visões.

![Quadro](docs/board.jpg)

## O que dá para fazer

- Arrastar cartões entre colunas e mudar datas no calendário e na linha do tempo
- Ligar tarefas por dependência: se uma está bloqueada, o app avisa
- Comentar com @menção, anexar arquivo e dividir em subtarefas
- Ver a carga de cada pessoa e o andamento do projeto
- Buscar qualquer coisa com Ctrl+K
- Tema claro e escuro

![Linha do tempo](docs/timeline.jpg)

![No celular](docs/celular.jpg)

## Rodando

```bash
npm install
npm run dev
```

## Organização

```
src/
  features/   board, calendar, timeline, dashboard, team, inbox e task
  components/ botões, avatares, menus
  layout/     barra lateral e busca
  reducer.ts  todas as mudanças de estado
  data.ts     projeto de exemplo
```

React, TypeScript, Vite e dnd-kit. Não tem back-end: tudo fica no `localStorage`, e as mudanças dos colegas são simuladas em `useSimulatedTeam.ts`.

## Próximos passos

- Back-end com tempo real de verdade
- Convite de pessoas
- Automação de status

---

Design e front-end por [Thiago Santos](https://thiago-santos-portfolio.vercel.app/).
