import { useState, useRef, useEffect, type CSSProperties } from 'react';
import {
  Trash2,
  X,
  Lock,
  CalendarDays,
  ArrowRight,
  SquareCheckBig,
  Plus,
  Link2,
  Paperclip,
  MessageSquare,
  Users,
  Send,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { IconButton, Button } from '../../components/Button';
import { Progress } from '../../components/Progress';
import { Tag } from '../../components/Tag';
import { ME, STATUSES, USERS, PRIORITIES, TAGS, getUser } from '../../data';
import { newId, timeAgo } from '../../lib/dates';
import { fileKind, FILE_ICON, fileSize } from '../../lib/files';
import { useApp } from '../../store';

function renderMentions(text: string) {
  return text.split(/(@\w+)/g).map((t, i) =>
    t.startsWith('@') ? (
      <b key={i} className="mention">
        {t}
      </b>
    ) : (
      t
    ),
  );
}

export function TaskDrawer() {
  const {
    s: e,
    d,
    openTask,
    setOpenTask,
    moveSafe,
    blockedBy,
    deleteTask,
    typing,
    toast,
  } = useApp();
  const task = e.tasks.find(t => t.id === openTask);
  const [comment, setComment] = useState('');
  const [item, setItem] = useState('');
  const [tab, setTab] = useState('comments');
  const fileInput = useRef<any>(null);
  const panel = useRef<any>(null);
  const listEnd = useRef<any>(null);
  useEffect(() => {
    if (!openTask) return;
    const w = e => {
      if (e.key === 'Escape') {
        setOpenTask(null);
      }
    };
    document.addEventListener('keydown', w);
    panel.current?.focus();
    return () => document.removeEventListener('keydown', w);
  }, [openTask, setOpenTask]);
  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: 'nearest' });
  }, [task?.comments.length]);
  if (!task) return null;
  const patch = changes => d({ type: 'update', id: task.id, patch: changes });
  const done = task.checklist.filter(c => c.done).length;
  const blockers = blockedBy(task);
  const candidates = e.tasks.filter(
    t =>
      t.projectId === task.projectId &&
      t.id !== task.id &&
      !task.dependsOn.includes(t.id) &&
      !t.dependsOn.includes(task.id),
  );
  const blocks = e.tasks.filter(t => t.dependsOn.includes(task.id));
  const typingUser = typing?.endsWith(`:${task.id}`) ? typing.split(':')[0] : null;
  const history = e.activity.filter(a => a.taskId === task.id);
  const mentioning = /@\w*$/.test(comment);
  const send = () => {
    if (comment.trim()) {
      d({ type: 'comment', id: task.id, text: comment.trim(), by: ME });
      setComment('');
    }
  };
  const attach = files => {
    if (files) {
      [...files].forEach(f =>
        d({
          type: 'attach',
          id: task.id,
          file: { id: newId('a'), name: f.name, size: f.size, kind: fileKind(f.name) },
        }),
      );
      toast({
        tone: 'ok',
        text: `${files.length} anexo${files.length > 1 ? 's' : ''} adicionado${files.length > 1 ? 's' : ''}`,
      });
    }
  };
  return (
    <div
      className="drawer-wrap"
      onMouseDown={w => {
        if (w.target === w.currentTarget) {
          setOpenTask(null);
        }
      }}
    >
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
        ref={panel}
        tabIndex={-1}
        onDragOver={w => w.preventDefault()}
        onDrop={w => {
          w.preventDefault();
          attach(w.dataTransfer.files);
        }}
      >
        <header className="drawer-h">
          <div className="drawer-crumb">
            <Tag name={task.tag} />
            <span>#{task.id.toUpperCase()}</span>
          </div>
          <div className="drawer-act">
            <IconButton label="Excluir tarefa" onClick={() => deleteTask(task.id)}>
              <Trash2 size={17} />
            </IconButton>
            <IconButton label="Fechar" onClick={() => setOpenTask(null)}>
              <X size={18} />
            </IconButton>
          </div>
        </header>
        <div className="drawer-body">
          <input
            className="drawer-title"
            value={task.title}
            onChange={w => patch({ title: w.target.value })}
            aria-label="Título"
          />
          {blockers.length > 0 && (
            <div className="banner warn">
              <Lock size={15} />
              Bloqueada por <b>{blockers.map(t => t.title).join(', ')}</b>. Não pode ir para revisão
              ou concluído.
            </div>
          )}
          <dl className="props">
            <dt>Status</dt>
            <dd>
              <div className="status-pills">
                {STATUSES.map(st => (
                  <button
                    key={st.id}
                    className={task.status === st.id ? 'on' : ''}
                    style={{ '--c': st.color } as CSSProperties}
                    onClick={() => moveSafe(task.id, st.id, 0)}
                  >
                    <i />
                    {st.name}
                  </button>
                ))}
              </div>
            </dd>
            <dt>Responsáveis</dt>
            <dd className="assignees">
              {USERS.map(u => {
                const selected = task.assignees.includes(u.id);
                return (
                  <button
                    key={u.id}
                    className={selected ? 'on' : ''}
                    aria-pressed={selected}
                    title={u.name}
                    onClick={() =>
                      patch({
                        assignees: selected
                          ? task.assignees.filter(id => id !== u.id)
                          : [...task.assignees, u.id],
                      })
                    }
                  >
                    <Avatar id={u.id} size={28} />
                  </button>
                );
              })}
            </dd>
            <dt>Datas</dt>
            <dd className="dates">
              <label>
                <CalendarDays size={15} />
                <input
                  type="date"
                  value={task.start}
                  max={task.due}
                  onChange={w => w.target.value && patch({ start: w.target.value })}
                />
              </label>
              <ArrowRight size={14} />
              <label>
                <input
                  type="date"
                  value={task.due}
                  min={task.start}
                  onChange={w => w.target.value && patch({ due: w.target.value })}
                />
              </label>
            </dd>
            <dt>Prioridade</dt>
            <dd>
              <select
                value={task.priority}
                onChange={w => patch({ priority: w.target.value })}
                className="select"
              >
                {Object.entries(PRIORITIES).map(([w, info]) => (
                  <option key={w} value={w}>
                    {info.name}
                  </option>
                ))}
              </select>
              <select
                value={task.tag}
                onChange={w => patch({ tag: w.target.value })}
                className="select"
              >
                {Object.keys(TAGS).map(w => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </dd>
          </dl>
          <section className="dsec">
            <h5>Descrição</h5>
            <textarea
              className="desc"
              value={task.desc}
              placeholder="Adicione detalhes, critérios de aceite, links…"
              onChange={w => patch({ desc: w.target.value })}
              rows={3}
            />
          </section>
          <section className="dsec">
            <h5>
              <SquareCheckBig size={15} />
              Checklist{' '}
              <em>
                {done}/{task.checklist.length}
              </em>
            </h5>
            {task.checklist.length > 0 && (
              <Progress
                value={done / task.checklist.length}
                tone={done === task.checklist.length ? 'ok' : undefined}
              />
            )}
            <ul className="checks">
              {task.checklist.map(c => (
                <li key={c.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={c.done}
                      onChange={() => d({ type: 'toggleCheck', id: task.id, checkId: c.id })}
                    />
                    <span>{c.text}</span>
                  </label>
                </li>
              ))}
            </ul>
            <form
              className="inline-add"
              onSubmit={w => {
                w.preventDefault();
                if (item.trim()) {
                  d({ type: 'addCheck', id: task.id, text: item.trim() });
                  setItem('');
                }
              }}
            >
              <Plus size={15} />
              <input
                value={item}
                onChange={w => setItem(w.target.value)}
                placeholder="Adicionar item"
              />
            </form>
          </section>
          <section className="dsec">
            <h5>
              <Link2 size={15} />
              Dependências
            </h5>
            <div className="deps">
              {task.dependsOn.map(depId => {
                const dep = e.tasks.find(t => t.id === depId);
                return dep ? (
                  <span key={depId} className={`dep ${dep.status === 'done' ? 'ok' : ''}`}>
                    <i />
                    {dep.title}
                    <button
                      aria-label="Remover dependência"
                      onClick={() => patch({ dependsOn: task.dependsOn.filter(x => x !== depId) })}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ) : null;
              })}
              {candidates.length > 0 && (
                <select
                  className="select sm"
                  value=""
                  onChange={w =>
                    w.target.value && patch({ dependsOn: [...task.dependsOn, w.target.value] })
                  }
                >
                  <option value="">+ Depende de…</option>
                  {candidates.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {blocks.length > 0 && (
              <p className="muted small">Bloqueia: {blocks.map(t => t.title).join(', ')}</p>
            )}
          </section>
          <section className="dsec">
            <h5>
              <Paperclip size={15} />
              Anexos <em>{task.attachments.length}</em>
            </h5>
            <div className="files">
              {task.attachments.map(f => {
                const Icon = FILE_ICON[f.kind];
                return (
                  <div key={f.id} className={`file k-${f.kind}`}>
                    <Icon size={18} />
                    <span>
                      <b>{f.name}</b>
                      <small>{fileSize(f.size)}</small>
                    </span>
                    <IconButton
                      label="Remover anexo"
                      className="sm"
                      onClick={() => d({ type: 'unattach', id: task.id, fileId: f.id })}
                    >
                      <X size={14} />
                    </IconButton>
                  </div>
                );
              })}
              <button className="drop" onClick={() => fileInput.current?.click()}>
                <Paperclip size={16} />
                Solte arquivos aqui ou clique para anexar
              </button>
              <input
                ref={fileInput}
                type="file"
                multiple
                hidden
                onChange={w => {
                  attach(w.target.files);
                  w.target.value = '';
                }}
              />
            </div>
          </section>
          <section className="dsec">
            <div className="dtabs">
              <button className={tab === 'comments' ? 'on' : ''} onClick={() => setTab('comments')}>
                <MessageSquare size={15} />
                Comentários <em>{task.comments.length}</em>
              </button>
              <button className={tab === 'activity' ? 'on' : ''} onClick={() => setTab('activity')}>
                <Users size={15} />
                Atividade
              </button>
            </div>
            {tab === 'comments' ? (
              <>
                <ul className="comments">
                  {task.comments.length === 0 && (
                    <li className="muted small">
                      Nenhum comentário ainda. Use @ para mencionar alguém.
                    </li>
                  )}
                  {task.comments.map(c => (
                    <li key={c.id} className={c.author === ME ? 'me' : ''}>
                      <Avatar id={c.author} size={30} />
                      <div>
                        <span>
                          <b>{getUser(c.author).name}</b>
                          <small>{timeAgo(c.at)}</small>
                        </span>
                        <p>{renderMentions(c.text)}</p>
                      </div>
                    </li>
                  ))}
                  {typingUser && (
                    <li className="typing-row">
                      <Avatar id={typingUser} size={30} />
                      <span className="typing">
                        <i />
                        <i />
                        <i />
                      </span>
                      <small>{getUser(typingUser).name.split(' ')[0]} está digitando…</small>
                    </li>
                  )}
                  <div ref={listEnd} />
                </ul>
                <form
                  className="composer"
                  onSubmit={w => {
                    w.preventDefault();
                    send();
                  }}
                >
                  {mentioning && (
                    <div className="mentions">
                      {USERS.filter(u => u.id !== ME).map(u => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() =>
                            setComment(comment.replace(/@\w*$/, `@${u.name.split(' ')[0]} `))
                          }
                        >
                          <Avatar id={u.id} size={22} />
                          {u.name}
                        </button>
                      ))}
                    </div>
                  )}
                  <Avatar id={ME} size={30} />
                  <textarea
                    value={comment}
                    onChange={w => setComment(w.target.value)}
                    placeholder="Escreva um comentário… use @ para mencionar"
                    rows={1}
                    onKeyDown={w => {
                      if (w.key === 'Enter' && !w.shiftKey) {
                        w.preventDefault();
                        send();
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    type="submit"
                    disabled={!comment.trim()}
                    icon={<Send size={14} />}
                    aria-label="Enviar"
                  />
                </form>
              </>
            ) : (
              <ul className="acts">
                {history.length === 0 && <li className="muted small">Sem atividade registrada.</li>}
                {history.map(a => (
                  <li key={a.id}>
                    <Avatar id={a.who} size={24} />
                    <span>
                      <b>{getUser(a.who).name.split(' ')[0]}</b> {a.text}
                    </span>
                    <small>{timeAgo(a.at)}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
