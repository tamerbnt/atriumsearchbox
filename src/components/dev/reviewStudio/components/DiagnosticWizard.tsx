import React, { useMemo, useState } from 'react';
import { X, RotateCcw, Download } from 'lucide-react';
import type { SupportedLanguage } from '../../../../types/index';
import type { VerbFamilyId } from '../types';
import { TOTAL_PROBLEM_QUESTIONS, VERB_FAMILIES, VERB_REGISTRY } from '../verbRegistry';
import { ActionBtn, MiniProgressBar, pickText, tr } from './StudioPrimitives';

interface DiagnosticWizardProps {
  language: SupportedLanguage;
  scores: Record<string, number>;
  onScoreChange: (key: string, val: number) => void;
  onReset: () => void;
  onExport: () => void;
  onClose: () => void;
}

export const DiagnosticWizard: React.FC<DiagnosticWizardProps> = ({
  language,
  scores,
  onScoreChange,
  onReset,
  onExport,
  onClose,
}) => {
  const [familyFilter, setFamilyFilter] = useState<VerbFamilyId | 'all'>('all');
  const [batchFilter, setBatchFilter] = useState<'all' | 'A' | 'B'>('all');

  const visibleVerbs = useMemo(
    () =>
      VERB_REGISTRY.filter(
        (v) =>
          (familyFilter === 'all' || v.family === familyFilter) &&
          (batchFilter === 'all' || v.batch === batchFilter)
      ),
    [familyFilter, batchFilter]
  );

  const totalAnswered = Object.keys(scores).length;

  const rankedVerbs = useMemo(() => {
    return VERB_REGISTRY.map((verb) => {
      const vals = verb.questions
        .map((q) => scores[`${verb.id}:${q.qNo}`])
        .filter((n): n is number => typeof n === 'number');
      const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      return { verb, avg, answered: vals.length };
    })
      .filter((item) => item.avg !== null)
      .sort((a, b) => (a.avg ?? 0) - (b.avg ?? 0));
  }, [scores]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr(language, '144-Question Verb Diagnostic', 'Diagnostic 144 questions', 'تشخيص 144 سؤالًا')}
      className="fixed inset-0 z-[115] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-[18px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,#F3EDE7)] text-[var(--ink)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[var(--ax-bdr,var(--line))] flex flex-wrap items-center justify-between gap-3 bg-[var(--ax-slab,transparent)]">
          <div>
            <div className="text-[12px] text-[var(--ink)]/60 tabular-nums">
              {totalAnswered} / {TOTAL_PROBLEM_QUESTIONS}{' '}
              {tr(language, 'questions scored · 0 = Crisis, 4 = Solid system', 'questions notées · 0 = Crise, 4 = Solide', 'سؤالًا مُقيّمًا · 0 = أزمة، 4 = نظام متين')}
            </div>
            <h2
              className="text-[24px] font-bold text-[var(--ink)]"
              style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}
            >
              {tr(language, '144-Question Verb Diagnostic Wizard', 'Assistant Diagnostic (144 Questions)', 'معالج التشخيص (144 سؤالًا)')}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <ActionBtn onClick={onExport}>
              <Download size={14} aria-hidden="true" />
              {tr(language, 'Export', 'Exporter', 'تصدير')}
            </ActionBtn>
            <ActionBtn onClick={onReset} variant="ghost">
              <RotateCcw size={14} aria-hidden="true" />
              {tr(language, 'Reset', 'Réinitialiser', 'مسح')}
            </ActionBtn>
            <ActionBtn onClick={onClose} variant="ghost">
              <X size={16} aria-hidden="true" />
            </ActionBtn>
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-[var(--ax-bdr,var(--line))] flex flex-wrap items-center justify-between gap-3 bg-[var(--ax-slab,transparent)]">
          <div className="flex flex-wrap items-center gap-1">
            {[{ id: 'all' as const, label: tr(language, 'All Families', 'Toutes', 'الكل') }, ...VERB_FAMILIES.map((f) => ({ id: f.id, label: pickText(f.label, language) }))].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFamilyFilter(opt.id)}
                className={`px-3 py-1.5 rounded-[7px] text-[12px] font-medium cursor-pointer transition-colors ${
                  familyFilter === opt.id
                    ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#FFFFFF)]'
                    : 'text-[var(--ink)]/70 hover:bg-[var(--ax-soft,rgba(0,0,0,0.05))]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {(['all', 'A', 'B'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBatchFilter(b)}
                className={`px-2.5 py-1 rounded-[7px] text-[12px] font-medium cursor-pointer ${
                  batchFilter === b
                    ? 'bg-[var(--ink)] text-[var(--app,#fff)]'
                    : 'text-[var(--ink)]/65 hover:bg-[var(--ax-soft,rgba(0,0,0,0.05))]'
                }`}
              >
                {b === 'all' ? tr(language, 'Batch A+B', 'Lots A+B', 'الدفعتان') : `Batch ${b}`}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Questions List */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {visibleVerbs.map((verb) => (
              <div
                key={verb.id}
                className="rounded-[12px] border border-[var(--ax-bdr,var(--line))] bg-[var(--ax-slab,transparent)] p-4 flex flex-col gap-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-semibold text-[15px] text-[var(--ink)]">
                    {verb.order}. {pickText(verb.name, language)}
                  </div>
                  <div className="text-[11.5px] text-[var(--ink)]/55">
                    {verb.family} · Batch {verb.batch}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {verb.questions.map((item) => {
                    const key = `${verb.id}:${item.qNo}`;
                    const current = scores[key];
                    return (
                      <div
                        key={key}
                        className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ax-bdr,var(--line))]/60 pt-2"
                      >
                        <span className="text-[12.5px] text-[var(--ink)]/85 flex-1 min-w-[200px]">
                          {item.qNo}. {pickText(item, language)}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {[0, 1, 2, 3, 4].map((val) => {
                            const active = current === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() => onScoreChange(key, val)}
                                className={`w-7 h-7 rounded-[6px] text-[12px] font-semibold tabular-nums cursor-pointer border transition-colors ${
                                  active
                                    ? val <= 1
                                      ? 'bg-[#DC2626] text-white border-[#DC2626]'
                                      : val === 2
                                      ? 'bg-[#D97706] text-white border-[#D97706]'
                                      : 'bg-[#16A34A] text-white border-[#16A34A]'
                                    : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/70 hover:text-[var(--ink)]'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Live Weakest-Verb Ranking */}
          <div className="rounded-[12px] border border-[var(--ax-bdr,var(--line))] bg-[var(--ax-slab,transparent)] p-4 flex flex-col gap-3 self-start sticky top-0">
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--ink)]">
                {tr(language, 'Weakest Verbs First', 'Verbes prioritaires', 'الأولويات الأضعف أولًا')}
              </h3>
              <p className="text-[12px] text-[var(--ink)]/60">
                {tr(language, 'Rate questions on the left to rank restructuring priority.', 'Notez les questions pour classer les urgences.', 'قيّم الأسئلة لترتيب الأولويات.')}
              </p>
            </div>

            {rankedVerbs.length === 0 ? (
              <p className="text-[12.5px] text-[var(--ink)]/55 py-4">
                {tr(language, 'No answers yet. Tap 0–4 on any question to start.', 'Aucune réponse. Cliquez de 0 à 4 pour commencer.', 'لا توجد إجابات بعد.')}
              </p>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
                {rankedVerbs.map(({ verb, avg, answered }) => {
                  const score = avg ?? 0;
                  const tone = score < 1.5 ? 'bad' : score < 2.8 ? 'warn' : 'good';
                  return (
                    <div key={verb.id} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[var(--ink)] truncate">
                          {pickText(verb.name, language)}
                        </span>
                        <span className="tabular-nums text-[var(--ink)]/70 shrink-0">
                          {score.toFixed(1)}/4 · {answered}/{verb.questions.length}
                        </span>
                      </div>
                      <MiniProgressBar pct={(score / 4) * 100} tone={tone} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
