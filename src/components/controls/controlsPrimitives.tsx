import React, { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { SupportedLang } from './types';

export function tr(lang: SupportedLang, en: string, fr: string, ar: string): string {
  return lang === 'ar' ? ar : lang === 'fr' ? fr : en;
}

export function formatDzd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('en-US')} DZD`;
}

export const ControlsCard: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, children, className = '' }) => (
  <section
    className={`rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-4 sm:p-5 ${className}`}
  >
    {(title || subtitle || action) && (
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          {title && (
            <h3 className="text-[15px] font-semibold text-[var(--ink)] leading-snug">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-[12.5px] text-[var(--ink2)] mt-0.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

export const ControlsStat: React.FC<{
  label: string;
  value: string;
  hint?: string;
  tone?: 'neutral' | 'ok' | 'warn' | 'bad';
}> = ({ label, value, hint, tone = 'neutral' }) => {
  const toneClass =
    tone === 'ok'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'warn'
      ? 'text-amber-600 dark:text-amber-400'
      : tone === 'bad'
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-[var(--ink)]';

  return (
    <div className="rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-3.5">
      <div className="text-[11.5px] font-medium text-[var(--ink2)] truncate">{label}</div>
      <div className={`text-[20px] font-semibold tabular-nums mt-1 ${toneClass}`} dir="ltr">
        {value}
      </div>
      {hint && <div className="text-[11px] text-[var(--ink2)] mt-1 leading-snug">{hint}</div>}
    </div>
  );
};

export const ControlsBadge: React.FC<{
  tone?: 'neutral' | 'ok' | 'warn' | 'bad' | 'accent';
  children: React.ReactNode;
}> = ({ tone = 'neutral', children }) => {
  const cls =
    tone === 'ok'
      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
      : tone === 'warn'
      ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25'
      : tone === 'bad'
      ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25'
      : tone === 'accent'
      ? 'bg-[var(--ax-c1)]/12 text-[var(--ax-c1)] border-[var(--ax-c1)]/25'
      : 'bg-[var(--bg)] text-[var(--ink2)] border-[var(--bd)]';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls}`}
    >
      {children}
    </span>
  );
};

export const ControlsBtn: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md';
  }
> = ({ variant = 'secondary', size = 'sm', className = '', type = 'button', ...props }) => {
  const sizeCls = size === 'md' ? 'px-3.5 py-2 text-[13px]' : 'px-2.5 py-1.5 text-[12px]';
  const varCls =
    variant === 'primary'
      ? 'bg-[var(--ink)] text-[var(--sf)] border-[var(--ink)] hover:opacity-90'
      : variant === 'danger'
      ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
      : variant === 'ghost'
      ? 'bg-transparent text-[var(--ink2)] border-transparent hover:bg-[var(--bg)] hover:text-[var(--ink)]'
      : 'bg-[var(--sf)] text-[var(--ink)] border-[var(--bd)] hover:bg-[var(--bg)]';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--ink)] focus-visible:outline-offset-2 ${sizeCls} ${varCls} ${className}`}
      {...props}
    />
  );
};

export const ControlsBanner: React.FC<{
  tone?: 'info' | 'warn' | 'bad' | 'ok';
  title?: string;
  children: React.ReactNode;
}> = ({ tone = 'info', title, children }) => {
  const Icon =
    tone === 'ok'
      ? CheckCircle2
      : tone === 'warn'
      ? AlertTriangle
      : tone === 'bad'
      ? ShieldAlert
      : Info;
  const cls =
    tone === 'ok'
      ? 'border-emerald-500/25 bg-emerald-500/8 text-emerald-800 dark:text-emerald-200'
      : tone === 'warn'
      ? 'border-amber-500/30 bg-amber-500/8 text-amber-900 dark:text-amber-200'
      : tone === 'bad'
      ? 'border-rose-500/30 bg-rose-500/8 text-rose-800 dark:text-rose-200'
      : 'border-[var(--bd)] bg-[var(--bg)] text-[var(--ink2)]';
  return (
    <div className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-[12.5px] ${cls}`}>
      <Icon size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
};

export const ControlsEmpty: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-[var(--bd)] bg-[var(--bg)]/50 px-6 py-10">
    <div className="w-10 h-10 rounded-full border border-[var(--bd)] bg-[var(--sf)] flex items-center justify-center text-[var(--ink2)] mb-3">
      {icon}
    </div>
    <h4 className="text-[14px] font-semibold text-[var(--ink)]">{title}</h4>
    <p className="text-[12.5px] text-[var(--ink2)] max-w-md mt-1 leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ControlsModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'lg', footer, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const maxW =
    size === 'xl' ? 'max-w-4xl' : size === 'md' ? 'max-w-lg' : 'max-w-2xl';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxW} max-h-[90vh] flex flex-col rounded-2xl border border-[var(--bd)] bg-[var(--sf)] text-[var(--ink)] shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--bd)] shrink-0">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold leading-snug">{title}</h3>
            {subtitle && (
              <p className="text-[12.5px] text-[var(--ink2)] mt-0.5 leading-snug">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink2)] hover:bg-[var(--bg)] hover:text-[var(--ink)] cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3 border-t border-[var(--bd)] bg-[var(--bg)]/60 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
