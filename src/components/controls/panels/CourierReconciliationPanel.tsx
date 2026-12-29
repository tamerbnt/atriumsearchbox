import React, { useMemo, useState } from 'react';
import { Truck, Upload, Printer, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ControlsStoreState, CourierMatchStatus, SupportedLang } from '../types';
import { parseCourierSettlementCsv, reconcileCourierSettlement } from '../controlsEngine';
import { SAMPLE_COURIER_CSV } from '../controlsStorage';
import {
  ControlsBadge,
  ControlsBanner,
  ControlsBtn,
  ControlsCard,
  ControlsEmpty,
  ControlsModal,
  ControlsStat,
  formatDzd,
  tr,
} from '../controlsPrimitives';

interface Props {
  lang: SupportedLang;
  state: ControlsStoreState;
  readOnly: boolean;
  onUpdate: (updater: (prev: ControlsStoreState) => ControlsStoreState) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const MATCH_BADGE: Record<
  CourierMatchStatus,
  { tone: 'ok' | 'warn' | 'bad' | 'neutral'; en: string; fr: string; ar: string }
> = {
  matched: { tone: 'ok', en: 'Matched', fr: 'Rapproché', ar: 'مطابق' },
  missing_remittance: { tone: 'bad', en: 'Short Payout', fr: 'Écart versement', ar: 'نقص في التحويل' },
  overcharged_return_fee: { tone: 'warn', en: 'Fee Overcharge', fr: 'Surfacturation frais', ar: 'رسوم زائدة' },
  status_mismatch: { tone: 'bad', en: 'Status Mismatch', fr: 'Statut divergent', ar: 'اختلاف حالة' },
  unrecognized_tracking: { tone: 'neutral', en: 'Unknown Tracking', fr: 'Colis inconnu', ar: 'رقم غير معروف' },
};

export const CourierReconciliationPanel: React.FC<Props> = ({
  lang,
  state,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [carrierName, setCarrierName] = useState('Yalidine Express');
  const [ccpAccount, setCcpAccount] = useState('');
  const [ccpKey, setCcpKey] = useState('');
  const [csvText, setCsvText] = useState('');
  const [onlyDiscrepancies, setOnlyDiscrepancies] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);

  const latestBatch = state.courierBatches[0] || null;
  const visibleLines = useMemo(() => {
    if (!latestBatch) return [];
    return onlyDiscrepancies
      ? latestBatch.lines.filter((l) => l.matchStatus !== 'matched')
      : latestBatch.lines;
  }, [latestBatch, onlyDiscrepancies]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  const handleRunReconciliation = () => {
    if (readOnly) return;
    const parsed = parseCourierSettlementCsv(csvText);
    if (parsed.rows.length === 0) {
      onNotify(
        tr(lang, 'Paste or upload a CSV with header + tracking rows.', 'Importez un CSV valide avec en-tête et numéros de suivi.', 'أدخل ملف CSV صحيحًا مع الترويسة وأرقام التتبع.'),
        'warning'
      );
      return;
    }
    const batch = reconcileCourierSettlement({
      carrierName,
      ccpAccount,
      ccpKey,
      csvRows: parsed.rows,
      orders: state.courierOrders,
    });
    onUpdate((p) => ({ ...p, courierBatches: [batch, ...p.courierBatches].slice(0, 10) }));
    onNotify(
      tr(
        lang,
        `Reconciled ${batch.totalLines} parcels — ${batch.discrepancyCount} discrepancy(ies) found.`,
        `${batch.totalLines} colis rapprochés — ${batch.discrepancyCount} écart(s).`,
        `تمت مطابقة ${batch.totalLines} طردًا — ${batch.discrepancyCount} فرق.`
      ),
      batch.discrepancyCount > 0 ? 'warning' : 'success'
    );
  };

  const handleApproveBatch = () => {
    if (readOnly || !latestBatch) return;
    if (!latestBatch.ccpValid) {
      onNotify(
        tr(lang, 'Cannot approve settlement while CCP Clé 97 check fails.', 'Impossible d’approuver : clé CCP 97 invalide.', 'لا يمكن الاعتماد قبل تصحيح مفتاح CCP 97.'),
        'warning'
      );
      return;
    }
    onUpdate((p) => ({
      ...p,
      courierBatches: p.courierBatches.map((b) =>
        b.id === latestBatch.id ? { ...b, approvedAt: new Date().toISOString(), approvedBy: 'Owner' } : b
      ),
    }));
    onNotify(tr(lang, 'Settlement batch approved.', 'Lot de versement approuvé.', 'تم اعتماد دفعة التحويل.'), 'success');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'Expected Net Payout', 'Net attendu', 'الصافي المتوقع')}
          value={latestBatch ? formatDzd(latestBatch.totalExpectedNetDzd) : '—'}
        />
        <ControlsStat
          label={tr(lang, 'Courier Remitted', 'Versé transporteur', 'المحول من الشركة')}
          value={latestBatch ? formatDzd(latestBatch.totalRemittedDzd) : '—'}
        />
        <ControlsStat
          label={tr(lang, 'Cash Discrepancy', 'Écart financier', 'الفارق المالي')}
          value={latestBatch ? formatDzd(latestBatch.totalDeltaDzd) : '—'}
          tone={!latestBatch ? 'neutral' : latestBatch.totalDeltaDzd < 0 ? 'bad' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'CCP Clé 97 Status', 'Statut CCP Clé 97', 'فحص CCP مفتاح 97')}
          value={
            !latestBatch
              ? '—'
              : latestBatch.ccpValid
              ? tr(lang, 'Valid', 'Valide', 'صحيح')
              : tr(lang, 'Check', 'Erreur', 'خطأ')
          }
          tone={!latestBatch ? 'neutral' : latestBatch.ccpValid ? 'ok' : 'bad'}
        />
      </div>

      {/* Importer */}
      <ControlsCard
        title={tr(lang, 'Courier Settlement Reconciliation (Recouvrement)', 'Rapprochement virements transporteur', 'مطابقة تحويلات شركات التوصيل')}
        subtitle={tr(
          lang,
          'Import Yalidine / ZR Express payout CSVs to catch short-paid delivered parcels, overcharged return fees, and status mismatches before closing the week.',
          'Importez le CSV Yalidine / ZR Express pour détecter les écarts de versement et frais de retour surfacturés.',
          'استورد كشف التحويل لكشف الطرود غير المحولة والرسوم المبالغ فيها واختلافات الحالة.'
        )}
        action={
          <ControlsBtn
            onClick={() => {
              setCsvText(SAMPLE_COURIER_CSV);
              setCcpAccount('0012345678');
              setCcpKey('17');
            }}
          >
            {tr(lang, 'Load Sample CSV', 'Charger CSV test', 'تحميل CSV تجريبي')}
          </ControlsBtn>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[12px] mb-3">
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Carrier', 'Transporteur', 'شركة التوصيل')}</span>
            <select
              value={carrierName}
              onChange={(e) => setCarrierName(e.target.value)}
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
            >
              <option>Yalidine Express</option>
              <option>ZR Express</option>
              <option>Maystro Delivery</option>
              <option>Other CSV</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'CCP Account (Optional Mod-97)', 'Compte CCP (Clé 97)', 'حساب CCP')}</span>
            <input
              type="text"
              value={ccpAccount}
              onChange={(e) => setCcpAccount(e.target.value)}
              placeholder="0012345678"
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'CCP Key (2 digits)', 'Clé CCP', 'مفتاح CCP')}</span>
            <input
              type="text"
              maxLength={2}
              value={ccpKey}
              onChange={(e) => setCcpKey(e.target.value)}
              placeholder="17"
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
        </div>

        <textarea
          rows={4}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="tracking,status,remitted_dzd,fee_dzd"
          className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3 font-mono text-[12px] text-[var(--ink)] mb-3"
          dir="ltr"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1.5 text-[12px] font-medium cursor-pointer hover:bg-[var(--bg)]">
            <Upload size={13} />
            {tr(lang, 'Upload CSV File', 'Choisir fichier CSV', 'رفع ملف CSV')}
            <input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} />
          </label>
          <ControlsBtn variant="primary" disabled={readOnly || !csvText.trim()} onClick={handleRunReconciliation}>
            <Truck size={14} />
            {tr(lang, 'Run Line-by-Line Match', 'Lancer le rapprochement', 'بدء المطابقة')}
          </ControlsBtn>
        </div>
      </ControlsCard>

      {/* Results */}
      {!latestBatch ? (
        <ControlsEmpty
          icon={<Truck size={18} />}
          title={tr(lang, 'No reconciliation batch yet', 'Aucun rapprochement lancé', 'لا توجد مطابقة منفذة بعد')}
          description={tr(
            lang,
            'Upload a carrier payout CSV (or click Load Sample CSV above) to match every tracking code against your local dispatch log.',
            'Importez un CSV transporteur pour rapprocher chaque colis avec vos expéditions.',
            'ارفع كشف تحويل الشركة لمطابقة كل طرد مع سجل الشحنات.'
          )}
        />
      ) : (
        <ControlsCard
          title={`${latestBatch.carrierName} · ${latestBatch.matchedCount}/${latestBatch.totalLines} ${tr(lang, 'Matched', 'Rapprochés', 'مطابق')}`}
          action={
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDiscrepancies}
                  onChange={(e) => setOnlyDiscrepancies(e.target.checked)}
                />
                {tr(lang, 'Only discrepancies', 'Écarts seuls', 'الفروقات فقط')}
              </label>
              <ControlsBtn onClick={() => setDisputeOpen(true)}>
                <Printer size={13} />
                {tr(lang, 'Dispute Brief', 'Fiche litige', 'ملخص الاعتراض')}
              </ControlsBtn>
              {!readOnly && !latestBatch.approvedAt && (
                <ControlsBtn variant="primary" onClick={handleApproveBatch}>
                  <CheckCircle2 size={13} />
                  {tr(lang, 'Approve Batch', 'Approuver', 'اعتماد')}
                </ControlsBtn>
              )}
            </div>
          }
        >
          {!latestBatch.ccpValid && latestBatch.ccpError && (
            <div className="mb-3">
              <ControlsBanner tone="bad" title={tr(lang, 'CCP Clé 97 Warning', 'Alerte Clé CCP 97', 'تحذير مفتاح CCP 97')}>
                {latestBatch.ccpError}
              </ControlsBanner>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                  <th className="py-2 pr-2 font-medium">{tr(lang, 'Tracking / Order', 'Suivi / Cmd', 'التتبع / الطلب')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Status', 'Statut', 'الحالة')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Expected', 'Attendu', 'المتوقع')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Remitted', 'Versé', 'المحول')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Delta', 'Écart', 'الفرق')}</th>
                  <th className="py-2 pl-2 font-medium">{tr(lang, 'Note', 'Détail', 'ملاحظة')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {visibleLines.map((line, i) => {
                  const badge = MATCH_BADGE[line.matchStatus];
                  return (
                    <tr key={`${line.trackingCode}-${i}`}>
                      <td className="py-2.5 pr-2">
                        <div className="font-mono text-[12px] font-medium text-[var(--ink)]" dir="ltr">
                          {line.trackingCode}
                        </div>
                        <div className="text-[11px] text-[var(--ink2)]">{line.orderRef}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <ControlsBadge tone={badge.tone}>
                          {tr(lang, badge.en, badge.fr, badge.ar)}
                        </ControlsBadge>
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums" dir="ltr">
                        {formatDzd(line.expectedNetDzd)}
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums font-medium" dir="ltr">
                        {formatDzd(line.remittedDzd)}
                      </td>
                      <td
                        className={`py-2.5 px-2 text-right tabular-nums font-semibold ${
                          line.deltaDzd < -10
                            ? 'text-rose-600 dark:text-rose-400'
                            : line.deltaDzd > 10
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                        dir="ltr"
                      >
                        {line.deltaDzd >= 0 ? '+' : ''}
                        {formatDzd(line.deltaDzd)}
                      </td>
                      <td className="py-2.5 pl-2 text-[var(--ink2)]">{line.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ControlsCard>
      )}

      <ControlsModal
        open={disputeOpen}
        onClose={() => setDisputeOpen(false)}
        title={tr(lang, 'Carrier Discrepancy Dispute Summary', 'Fiche de réclamation transporteur', 'ملخص اعتراض شركة التوصيل')}
        size="lg"
        footer={
          <>
            <ControlsBtn onClick={() => setDisputeOpen(false)}>{tr(lang, 'Close', 'Fermer', 'إغلاق')}</ControlsBtn>
            <ControlsBtn variant="primary" onClick={() => window.print()}>
              <Printer size={13} />
              {tr(lang, 'Print / Save PDF', 'Imprimer / PDF', 'طباعة')}
            </ControlsBtn>
          </>
        }
      >
        {latestBatch && (
          <div className="space-y-3 text-[12.5px]">
            <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
              <AlertTriangle size={15} className="text-amber-500" />
              {latestBatch.carrierName} — {latestBatch.discrepancyCount} {tr(lang, 'discrepancy line(s)', 'anomalie(s)', 'فروقات')} ({formatDzd(latestBatch.totalDeltaDzd)})
            </div>
            <ul className="space-y-1.5 list-disc pl-5 rtl:pl-0 rtl:pr-5 text-[var(--ink2)]">
              {latestBatch.lines
                .filter((l) => l.matchStatus !== 'matched')
                .map((l, idx) => (
                  <li key={`${l.trackingCode}-${idx}`}>
                    <strong className="font-mono text-[var(--ink)]" dir="ltr">{l.trackingCode}</strong>: {l.note} ({formatDzd(l.deltaDzd)})
                  </li>
                ))}
            </ul>
          </div>
        )}
      </ControlsModal>
    </div>
  );
};
