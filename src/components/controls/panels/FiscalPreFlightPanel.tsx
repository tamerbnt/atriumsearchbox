import React, { useMemo, useState } from 'react';
import { FileCheck2, CheckCircle2, AlertTriangle, ShieldAlert, Printer } from 'lucide-react';
import type { SupportedLang } from '../types';
import { runFiscalPreFlightValidation, type FiscalAuditInput } from '../controlsEngine';
import {
  ControlsBadge,
  ControlsBanner,
  ControlsBtn,
  ControlsCard,
  ControlsModal,
  ControlsStat,
  tr,
} from '../controlsPrimitives';

interface Props {
  lang: SupportedLang;
  auditInput: FiscalAuditInput;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const FiscalPreFlightPanel: React.FC<Props> = ({ lang, auditInput, onNotify }) => {
  const [ccpOverride, setCcpOverride] = useState(auditInput.ccpAccount || '');
  const [keyOverride, setKeyOverride] = useState(auditInput.ccpKey || '');
  const [reportOpen, setReportOpen] = useState(false);

  const checks = useMemo(
    () =>
      runFiscalPreFlightValidation({
        ...auditInput,
        ccpAccount: ccpOverride || auditInput.ccpAccount,
        ccpKey: keyOverride || auditInput.ccpKey,
      }),
    [auditInput, ccpOverride, keyOverride]
  );

  const passCount = checks.filter((c) => c.severity === 'pass').length;
  const warningCount = checks.filter((c) => c.severity === 'warning').length;
  const blockerCount = checks.filter((c) => c.severity === 'blocker').length;
  const readyPct = Math.round((passCount / Math.max(1, checks.length)) * 100);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'Filing Readiness', 'Score de conformité', 'جاهزية التصريح')}
          value={`${readyPct}%`}
          tone={blockerCount > 0 ? 'bad' : warningCount > 0 ? 'warn' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Blockers', 'Points bloquants', 'عوائق حرجة')}
          value={String(blockerCount)}
          tone={blockerCount > 0 ? 'bad' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Warnings', 'Alertes', 'تنبيهات')}
          value={String(warningCount)}
          tone={warningCount > 0 ? 'warn' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Checks Passed', 'Contrôles validés', 'فحوص ناجحة')}
          value={`${passCount}/${checks.length}`}
          tone="ok"
        />
      </div>

      <ControlsCard
        title={tr(lang, 'G50 / CNAS / CASNOS / DAS Pre-Flight Validator', 'Validateur pré-dépôt G50 / CNAS / CASNOS / DAS', 'مدقق ما قبل إيداع G50 / CNAS / CASNOS')}
        subtitle={tr(
          lang,
          'Runs automated live checks on fiscal IDs, CCP Clé 97, invoice sequence gaps, duplicate vendor bills, and staff NSS numbers before exporting to your accountant.',
          'Contrôle identifiants fiscaux, CCP Clé 97, trous de numérotation, doublons et NSS avant l’envoi au comptable.',
          'يفحص المعرّفات الجبائية وCCP 97 وفجوات الترقيم والفواتير المكررة وNSS قبل الإرسال للمحاسب.'
        )}
        action={
          <ControlsBtn variant="primary" onClick={() => setReportOpen(true)}>
            <Printer size={13} />
            {tr(lang, 'Accountant Report', 'Rapport comptable', 'تقرير المحاسب')}
          </ControlsBtn>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 pb-4 border-b border-[var(--bd)] text-[12px]">
          <label className="block sm:col-span-2">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Verify CCP Account (Optional test)', 'Tester compte CCP', 'اختبار حساب CCP')}</span>
            <input
              type="text"
              value={ccpOverride}
              onChange={(e) => setCcpOverride(e.target.value)}
              placeholder="0012345678"
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'CCP Key', 'Clé', 'المفتاح')}</span>
            <input
              type="text"
              maxLength={2}
              value={keyOverride}
              onChange={(e) => setKeyOverride(e.target.value)}
              placeholder="17"
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
        </div>

        <div className="space-y-2.5">
          {checks.map((c) => {
            const Icon =
              c.severity === 'pass'
                ? CheckCircle2
                : c.severity === 'blocker'
                ? ShieldAlert
                : AlertTriangle;
            const tone = c.severity === 'pass' ? 'ok' : c.severity === 'blocker' ? 'bad' : 'warn';
            return (
              <div
                key={c.id}
                className="rounded-xl border border-[var(--bd)] bg-[var(--bg)]/60 p-3.5 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Icon
                    size={17}
                    className={`shrink-0 mt-0.5 ${
                      c.severity === 'pass'
                        ? 'text-emerald-600'
                        : c.severity === 'blocker'
                        ? 'text-rose-600'
                        : 'text-amber-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[var(--ink)]">
                      {tr(lang, c.titleEn, c.titleFr, c.titleAr)}
                    </div>
                    <div className="text-[12px] text-[var(--ink2)] mt-0.5 leading-relaxed">
                      {c.detail}
                    </div>
                    {c.items.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {c.items.slice(0, 6).map((item, idx) => (
                          <ControlsBadge key={`${c.id}-${idx}`} tone={tone}>
                            {item}
                          </ControlsBadge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <ControlsBadge tone={tone}>
                  {c.severity === 'pass'
                    ? tr(lang, 'PASS', 'OK', 'سليم')
                    : c.severity === 'blocker'
                    ? tr(lang, 'BLOCKER', 'BLOQUANT', 'عائق')
                    : tr(lang, 'WARNING', 'ALERTE', 'تنبيه')}
                </ControlsBadge>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-end">
          <ControlsBtn
            onClick={() =>
              onNotify(
                tr(lang, 'Pre-flight scan refreshed against live workspace data.', 'Contrôle actualisé sur vos données réelles.', 'تم تحديث الفحص وفق البيانات الحية.'),
                'info'
              )
            }
          >
            <FileCheck2 size={14} />
            {tr(lang, 'Re-run Validation', 'Relancer le contrôle', 'إعادة الفحص')}
          </ControlsBtn>
        </div>
      </ControlsCard>

      {blockerCount > 0 && (
        <ControlsBanner tone="bad" title={tr(lang, 'Fix blockers before accountant submission', 'Corrigez les points bloquants avant dépôt', 'عالج العوائق قبل إرسال الملف للمحاسب')}>
          {tr(
            lang,
            'Resolve missing fiscal identifiers, CCP Clé 97 mismatches, or invoice gaps in Business Settings before exporting G50 / CNAS filings.',
            'Corrigez les identifiants manquants, clé CCP ou trous de facturation dans les paramètres entreprise.',
            'أكمل المعرّفات الجبائية ومفتاح CCP وفجوات الترقيم قبل تصدير ملفات G50 / CNAS.'
          )}
        </ControlsBanner>
      )}

      <ControlsModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={tr(lang, 'Printable Accountant Pre-Flight Report', 'Rapport de contrôle pré-comptable', 'تقرير الجاهزية للمحاسب')}
        subtitle={auditInput.businessName}
        size="lg"
        footer={
          <>
            <ControlsBtn onClick={() => setReportOpen(false)}>{tr(lang, 'Close', 'Fermer', 'إغلاق')}</ControlsBtn>
            <ControlsBtn variant="primary" onClick={() => window.print()}>
              <Printer size={13} />
              {tr(lang, 'Print / Save PDF', 'Imprimer / PDF', 'طباعة')}
            </ControlsBtn>
          </>
        }
      >
        <div className="space-y-3 text-[12.5px]">
          <div className="font-semibold text-[var(--ink)]">
            {tr(lang, 'Readiness Score:', 'Conformité :', 'نسبة الجاهزية:')} {readyPct}% ({blockerCount} {tr(lang, 'blockers', 'bloquants', 'عوائق')}, {warningCount} {tr(lang, 'warnings', 'alertes', 'تنبيهات')})
          </div>
          <ul className="space-y-2">
            {checks.map((c) => (
              <li key={c.id} className="rounded-lg border border-[var(--bd)] px-3 py-2 flex justify-between gap-3">
                <span>
                  <strong className="text-[var(--ink)]">{tr(lang, c.titleEn, c.titleFr, c.titleAr)}</strong>
                  <span className="block text-[var(--ink2)]">{c.detail}</span>
                </span>
                <ControlsBadge tone={c.severity === 'pass' ? 'ok' : c.severity === 'blocker' ? 'bad' : 'warn'}>
                  {c.severity.toUpperCase()}
                </ControlsBadge>
              </li>
            ))}
          </ul>
        </div>
      </ControlsModal>
    </div>
  );
};
