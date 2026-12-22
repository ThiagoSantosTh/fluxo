import { CircleCheck, TriangleAlert, Info, X } from 'lucide-react';
import { useApp } from '../store';
import { Avatar } from './Avatar';

export function Toasts() {
  const { toasts, dismiss } = useApp();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.tone ?? 'info'}`}>
          {t.who ? (
            <Avatar id={t.who} size={24} />
          ) : t.tone === 'ok' ? (
            <CircleCheck size={18} />
          ) : t.tone === 'warn' ? (
            <TriangleAlert size={18} />
          ) : (
            <Info size={18} />
          )}
          <span>{t.text}</span>
          {t.action && (
            <button
              className="toast-act"
              onClick={() => {
                t.action!.run();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button className="toast-x" aria-label="Fechar" onClick={() => dismiss(t.id)}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
