import { type ReactNode, type ButtonHTMLAttributes } from 'react';

export function Button({
  variant = 'primary',
  size,
  icon,
  children,
  ...l
}: {
  variant?: 'primary' | 'ghost' | 'soft';
  size?: 'sm';
  icon?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...l} className={`btn ${variant} ${size ?? ''} ${l.className ?? ''}`}>
      {icon}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  ...props
}: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      aria-label={label}
      title={label}
      className={`iconbtn ${props.className ?? ''}`}
    >
      {children}
    </button>
  );
}
