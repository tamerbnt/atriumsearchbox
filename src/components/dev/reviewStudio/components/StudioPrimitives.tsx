import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Printer, X, Check, AlertTriangle } from 'lucide-react';
import type { SupportedLanguage } from '../../../../types/index';
import type { LocalizedText, ReviewDecision, ReviewStatus, VerbDef } from '../types';
import { FEATURE_EXPLANATIONS } from '../featureExplanations';

export function pickText(text: LocalizedText, lang: SupportedLanguage): string {
  if (lang === 'ar') return text.ar;
  if (lang === 'fr') return text.fr;
  return text.en;
}

export function formatDzd(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return `${safe.toLocaleString('en-US').replace(/,/g, ' ')} DZD`;
}

export function formatPct(value: number, digits = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(digits)}%`;
}

export function tr(lang: SupportedLanguage, en: string, fr: string, ar: string): string {
  if (lang === 'ar') return ar;
  if (lang === 'fr') return fr;
  return en;
}

export const KpiStrip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{children}</div>
);

export const KpiMetric: React.FC<{
  label: string;
  value: string;
  sub?: string;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
}> = ({ label, value, sub, tone = 'neutral' }) => {
  const toneClass =
    tone === 'good'
      ? 'text-[#16A34A]'
      : tone === 'warn'
      ? 'text-[#D97706]'
      : tone === 'bad'
      ? 'text-[#DC2626]'
      : 'text-[var(--ink)]';
  const toneLabel =
    tone === 'good'
      ? 'Healthy'
      : tone === 'warn'
      ? 'Watch'
      : tone === 'bad'
      ? 'Alert'
      : null;

  return (
    <div className="rounded-[12px] border border-[var(--ax-bdr,var(--line))] bg-[var(--ax-soft,transparent)] px-3.5 py-3 flex flex-col gap-1 min-w-0">
      <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--ink-2,var(--ink))]/70 truncate">
        <span className="truncate">{label}</span>
        {toneLabel && (
          <span className={`text-[11px] font-medium shrink-0 ${toneClass}`}>{toneLabel}</span>
        )}
      </div>
      <div
        className={`text-[22px] leading-[26px] font-bold tabular-nums tracking-tight truncate ${toneClass}`}
        style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}
      >
        {value}
      </div>
      {sub && <div className="text-[11.5px] text-[var(--ink)]/60 truncate">{sub}</div>}
    </div>
  );
};

export const ActionBtn: React.FC<{
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  type?: 'button' | 'submit';
}> = ({ onClick, children, variant = 'secondary', disabled = false, type = 'button' }) => {
  const cls =
    variant === 'primary'
      ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#FFFFFF)] border border-transparent hover:opacity-90'
      : variant === 'ghost'
      ? 'bg-transparent text-[var(--ink)]/80 border border-transparent hover:bg-[var(--ax-soft,rgba(0,0,0,0.05))]'
      : 'bg-[var(--ax-slab,transparent)] text-[var(--ink)] border border-[var(--ax-bdr,var(--line))] hover:bg-[var(--ax-soft,rgba(0,0,0,0.04))]';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-opacity disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--ax-c1,#CF5A2E)] focus-visible:outline-offset-2 ${cls}`}
    >
      {children}
    </button>
  );
};

export const SectionBlock: React.FC<{
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, right, children }) => (
  <div className="pt-4 border-t border-[var(--ax-bdr,var(--line))] flex flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <h4 className="text-[13.5px] font-semibold text-[var(--ink)]">{title}</h4>
        {subtitle && <p className="text-[12px] text-[var(--ink)]/65">{subtitle}</p>}
      </div>
      {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
    </div>
    {children}
  </div>
);

export const FieldInput: React.FC<{
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: 'text' | 'number' | 'password';
  placeholder?: string;
  min?: number;
  max?: number;
}> = ({ label, value, onChange, type = 'text', placeholder, min, max }) => (
  <label className="flex flex-col gap-1 min-w-0">
    <span className="text-[11.5px] text-[var(--ink)]/65 truncate">{label}</span>
    <input
      type={type}
      value={value}
      min={min}
      max={max}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[var(--ink)] text-[13px] tabular-nums focus-visible:outline-2 focus-visible:outline-[var(--ax-c1,#CF5A2E)] focus-visible:outline-offset-0"
    />
  </label>
);

export const VerbCardShell: React.FC<{
  verb: VerbDef;
  language: SupportedLanguage;
  categoryLabels: string[];
  decision: ReviewDecision | undefined;
  onDecisionChange: (verbId: string, status: ReviewStatus, note: string) => void;
  isLeadForCategory?: boolean;
  dataSourceLabel: string;
  children: React.ReactNode;
}> = ({
  verb,
  language,
  categoryLabels,
  decision,
  onDecisionChange,
  isLeadForCategory,
  dataSourceLabel,
  children,
}) => {
  const [showQuestions, setShowQuestions] = useState(false);
  const status: ReviewStatus = decision?.status || 'pending';
  const note = decision?.note || '';

  const statusMeta: Record<ReviewStatus, { label: string; color: string }> = {
    pending: { label: tr(language, 'Pending', 'En attente', 'قيد المراجعة'), color: 'text-[var(--ink)]/60' },
    approved: { label: tr(language, 'Approved', 'Approuvé', 'معتمد'), color: 'text-[#16A34A]' },
    needs_tweak: { label: tr(language, 'Needs Tweak', 'À ajuster', 'يحتاج تعديل'), color: 'text-[#D97706]' },
  };

  const waveLabel =
    verb.wave === 'wave1'
      ? tr(language, 'Wave 1 · Quick Win', 'Vague 1 · Rapide', 'الموجة 1 · سريعة')
      : verb.wave === 'wave2'
      ? tr(language, 'Wave 2 · Routine', 'Vague 2 · Routine', 'الموجة 2 · روتين')
      : tr(language, 'Wave 3 · Major', 'Vague 3 · Majeur', 'الموجة 3 · رئيسي');

  return (
    <section
      id={`verb-${verb.id}`}
      className="rounded-[16px] border border-[var(--ax-bdr,var(--line))] bg-[var(--ax-slab,transparent)] p-5 sm:p-6 flex flex-col gap-4"
    >
      {/* Verb Header with Plain-Language Explanation */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--ink)]/60">
              <span>{String(verb.order).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{verb.family}</span>
              <span aria-hidden="true">·</span>
              <span>Batch {verb.batch}</span>
              <span aria-hidden="true">·</span>
              <span>{waveLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{dataSourceLabel}</span>
              {isLeadForCategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--ax-c1,#CF5A2E)]">
                    {tr(language, 'Core for this category', 'Clé pour cette catégorie', 'أساسي لهذا النشاط')}
                  </span>
                </>
              )}
            </div>

            <h3
              className="text-[24px] leading-[28px] font-bold text-[var(--ink)] tracking-tight"
              style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}
            >
              {pickText(verb.name, language)}{' '}
              <span className="text-[16px] font-medium text-[var(--ink)]/50">
                {language === 'fr' ? verb.name.en : verb.name.fr}
              </span>
            </h3>

            <p className="text-[13.5px] leading-[20px] text-[var(--ink)]/85">
              {pickText(verb.problemSummary, language)}
            </p>

            <div className="text-[12.5px] text-[var(--ink)]/70">
              <span className="font-semibold text-[var(--ink)]">
                {tr(language, 'Owner gets:', 'Le dirigeant obtient :', 'يحصل المالك على:')}{' '}
              </span>
              {pickText(verb.ownerGets, language)}
            </div>

            <div className="text-[12px] text-[var(--ink)]/55">
              <span className="font-medium text-[var(--ink)]/70">
                {tr(language, 'Used by:', 'Catégories :', 'الأنشطة:')}{' '}
              </span>
              {categoryLabels.join(' · ')}
            </div>
          </div>

          {/* Reviewer Sign-Off Controls */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)]">
              {(['pending', 'approved', 'needs_tweak'] as ReviewStatus[]).map((st) => {
                const active = status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onDecisionChange(verb.id, st, note)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? st === 'approved'
                          ? 'bg-[#16A34A] text-white'
                          : st === 'needs_tweak'
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[var(--ink)] text-[var(--app,#fff)]'
                        : 'text-[var(--ink)]/65 hover:text-[var(--ink)]'
                    }`}
                  >
                    {st === 'approved' && <Check size={12} aria-hidden="true" />}
                    {st === 'needs_tweak' && <AlertTriangle size={12} aria-hidden="true" />}
                    {statusMeta[st].label}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => onDecisionChange(verb.id, status, e.target.value)}
              placeholder={tr(language, 'Reviewer note (saved locally)...', 'Note de revue (locale)...', 'ملاحظة المراجع (محلية)...')}
              className="w-[260px] max-w-full h-8 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12px] text-[var(--ink)] placeholder:text-[var(--ink)]/40 focus-visible:outline-2 focus-visible:outline-[var(--ax-c1,#CF5A2E)]"
            />
          </div>
        </div>

        {/* Expandable CSV Problem Questions */}
        <div>
          <button
            type="button"
            onClick={() => setShowQuestions((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--ax-c1,#CF5A2E)] hover:underline cursor-pointer"
          >
            {showQuestions ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
            {tr(
              language,
              `${showQuestions ? 'Hide' : 'Show'} ${verb.questions.length} owner problem questions`,
              `${showQuestions ? 'Masquer' : 'Voir'} les ${verb.questions.length} questions terrain`,
              `${showQuestions ? 'إخفاء' : 'عرض'} ${verb.questions.length} أسئلة للمشكلات`
            )}
          </button>

          {showQuestions && (
            <ul className="mt-2 pt-2 border-t border-[var(--ax-bdr,var(--line))] grid grid-cols-1 md:grid-cols-2 gap-1.5 text-[12.5px] text-[var(--ink)]/80">
              {verb.questions.map((item) => (
                <li key={item.qNo} className="flex items-start gap-2">
                  <span className="text-[var(--ink)]/45 tabular-nums shrink-0">{item.qNo}.</span>
                  <span>{pickText(item, language)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Live Interactive Feature Content */}
      <div className="flex flex-col gap-4">{children}</div>

      {/* Plain-Language Problem & Solution Breakdown (Always Visible Under Every Feature) */}
      <div className="pt-4 border-t border-[var(--ax-bdr,var(--line))] grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-3.5 flex flex-col gap-1.5">
          <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#D97706]">
            {tr(language, 'The Problem', 'Le problème', 'المشكلة')}
          </div>
          <p className="text-[12.5px] leading-[19px] text-[var(--ink)]/85">
            {pickText(FEATURE_EXPLANATIONS[verb.id].problem, language)}
          </p>
        </div>

        <div className="rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-3.5 flex flex-col gap-1.5">
          <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#16A34A]">
            {tr(language, 'How This Feature Solves It', 'Comment cette fonctionnalité la résout', 'كيف تحل هذه الميزة المشكلة')}
          </div>
          <p className="text-[12.5px] leading-[19px] text-[var(--ink)]/85">
            {pickText(FEATURE_EXPLANATIONS[verb.id].howItSolves, language)}
          </p>
        </div>
      </div>
    </section>
  );
};

export const MiniProgressBar: React.FC<{
  pct: number;
  tone?: 'accent' | 'good' | 'warn' | 'bad';
  heightClass?: string;
}> = ({ pct, tone = 'accent', heightClass = 'h-2' }) => {
  const clamped = Math.max(0, Math.min(100, pct));
  const bg =
    tone === 'good'
      ? 'bg-[#16A34A]'
      : tone === 'warn'
      ? 'bg-[#D97706]'
      : tone === 'bad'
      ? 'bg-[#DC2626]'
      : 'bg-[var(--ax-c1,#CF5A2E)]';

  return (
    <div className={`w-full rounded-full bg-[var(--ax-bdr,rgba(128,128,128,0.2))]/60 overflow-hidden ${heightClass}`}>
      <div className={`h-full transition-all duration-200 ${bg}`} style={{ width: `${clamped}%` }} />
    </div>
  );
};

export const EmptyDataNotice: React.FC<{ language: SupportedLanguage; label: string }> = ({
  language,
  label,
}) => (
  <div className="rounded-[10px] border border-dashed border-[var(--ax-bdr,var(--line))] px-4 py-3 text-[12.5px] text-[var(--ink)]/65">
    {tr(
      language,
      `No live ${label} records found for this workspace. Switch to Demo or Hybrid mode to preview with sample Algerian DZD data.`,
      `Aucune donnée réelle « ${label} » dans cet espace. Passez en mode Démo ou Hybride pour tester avec des données d’exemple.`,
      `لا توجد سجلات حية لـ «${label}». بدّل إلى وضع العرض التجريبي أو الهجين للمعاينة.`
    )}
  </div>
);

export const PrintPreviewModal: React.FC<{
  title: string;
  sections: { heading: string; lines: string[] }[];
  onClose: () => void;
  language: SupportedLanguage;
}> = ({ title, sections, onClose, language }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[16px] border border-[var(--ax-bdr,var(--line))] bg-[var(--ax-slab,#FFFFFF)] text-[var(--ink)] p-6 flex flex-col gap-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[var(--ax-bdr,var(--line))] pb-3">
        <div>
          <div className="text-[11.5px] text-[var(--ink)]/55">
            {tr(language, 'Printable Owner Brief · Preview', 'Fiche imprimable · Aperçu', 'ملخص قابل للطباعة · معاينة')}
          </div>
          <h3
            className="text-[22px] font-bold text-[var(--ink)]"
            style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}
          >
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ActionBtn onClick={() => window.print()} variant="primary">
            <Printer size={14} aria-hidden="true" />
            {tr(language, 'Print', 'Imprimer', 'طباعة')}
          </ActionBtn>
          <ActionBtn onClick={onClose} variant="ghost">
            <X size={16} aria-hidden="true" />
          </ActionBtn>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {sections.map((sec, idx) => (
          <div key={idx} className="flex flex-col gap-1.5">
            <h4 className="text-[13px] font-semibold text-[var(--ink)]">{sec.heading}</h4>
            <ul className="flex flex-col gap-1 text-[13px] text-[var(--ink)]/80 tabular-nums">
              {sec.lines.map((line, i) => (
                <li key={i} className="border-b border-[var(--ax-bdr,var(--line))]/50 pb-1 last:border-b-0">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </div>
);
