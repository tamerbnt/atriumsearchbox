import React, { useMemo, useState } from 'react';
import { TrendingUp, History, CheckCircle2, Printer } from 'lucide-react';
import type {
  CatalogPriceItem,
  ControlsStoreState,
  PriceAdjustmentBatch,
  PriceChangeHistoryEntry,
  PriceRoundingRule,
  SupportedLang,
} from '../types';
import { previewBulkPriceAdjustment } from '../controlsEngine';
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
  catalogItems: CatalogPriceItem[];
  actorName: string;
  readOnly: boolean;
  onUpdate: (updater: (prev: ControlsStoreState) => ControlsStoreState) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const BulkPriceAdjustmentPanel: React.FC<Props> = ({
  lang,
  state,
  catalogItems,
  actorName,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [percentChange, setPercentChange] = useState('8');
  const [targetCategory, setTargetCategory] = useState('all');
  const [roundingRule, setRoundingRule] = useState<PriceRoundingRule>('nearest_50');
  const [reason, setReason] = useState('Supplier inflation adjustment');
  const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [printLabels, setPrintLabels] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const effectiveCatalog = useMemo(
    () =>
      catalogItems.map((it) => ({
        ...it,
        currentPriceDzd:
          state.priceCatalogOverrides[it.id] !== undefined
            ? state.priceCatalogOverrides[it.id]
            : it.currentPriceDzd,
      })),
    [catalogItems, state.priceCatalogOverrides]
  );

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(effectiveCatalog.map((i) => i.category).filter(Boolean)))],
    [effectiveCatalog]
  );

  const pctNum = Number.parseFloat(percentChange) || 0;
  const previewRows = useMemo(
    () => previewBulkPriceAdjustment(effectiveCatalog, pctNum, targetCategory, roundingRule),
    [effectiveCatalog, pctNum, targetCategory, roundingRule]
  );

  const avgNewMargin =
    previewRows.length > 0
      ? Math.round(
          (previewRows.reduce((s, r) => s + r.newMarginPct, 0) / previewRows.length) * 10
        ) / 10
      : 0;

  const avgOldMargin =
    previewRows.length > 0
      ? Math.round(
          (previewRows.reduce((s, r) => s + r.oldMarginPct, 0) / previewRows.length) * 10
        ) / 10
      : 0;

  const handleApplyBatch = () => {
    if (readOnly || previewRows.length === 0) return;
    const nowIso = new Date().toISOString();
    const batchId = `pbatch_${Date.now()}`;
    const nextOverrides: Record<string, number> = { ...state.priceCatalogOverrides };
    const newEntries: PriceChangeHistoryEntry[] = [];

    for (const row of previewRows) {
      nextOverrides[row.id] = row.newPriceDzd;
      newEntries.push({
        id: `ph_${Date.now()}_${row.id}`,
        batchId,
        sku: row.sku,
        productName: row.name,
        oldPriceDzd: row.oldPriceDzd,
        newPriceDzd: row.newPriceDzd,
        oldMarginPct: row.oldMarginPct,
        newMarginPct: row.newMarginPct,
        reason: reason.trim() || 'Bulk price update',
        effectiveDate,
        changedBy: actorName,
        changedAt: nowIso,
      });
    }

    const batch: PriceAdjustmentBatch = {
      id: batchId,
      label: `${pctNum >= 0 ? '+' : ''}${pctNum}% · ${targetCategory}`,
      percentChange: pctNum,
      targetCategory,
      roundingRule,
      effectiveDate,
      itemCount: previewRows.length,
      createdBy: actorName,
      createdAt: nowIso,
      printLabelsFlag: printLabels,
    };

    onUpdate((prev) => ({
      ...prev,
      priceCatalogOverrides: nextOverrides,
      priceHistory: [...newEntries, ...prev.priceHistory].slice(0, 200),
      priceBatches: [batch, ...prev.priceBatches],
    }));

    setConfirmOpen(false);
    onNotify(
      tr(
        lang,
        `Updated ${previewRows.length} prices (logged immutably)${printLabels ? ' — label reprint flagged' : ''}.`,
        `${previewRows.length} tarifs mis à jour et journalisés.`,
        `تم تحديث ${previewRows.length} سعرًا وتوثيقها في السجل.`
      ),
      'success'
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'Items Targeted', 'Articles ciblés', 'الأصناف المستهدفة')}
          value={String(previewRows.length)}
        />
        <ControlsStat
          label={tr(lang, 'Avg Margin Before', 'Marge avant', 'الهامش قبل التعديل')}
          value={`${avgOldMargin}%`}
        />
        <ControlsStat
          label={tr(lang, 'Avg Margin After', 'Marge après', 'الهامش بعد التعديل')}
          value={`${avgNewMargin}%`}
          tone={avgNewMargin >= avgOldMargin ? 'ok' : 'warn'}
        />
        <ControlsStat
          label={tr(lang, 'History Entries Logged', 'Historique immuable', 'سجل التغييرات')}
          value={String(state.priceHistory.length)}
        />
      </div>

      {/* Wizard */}
      <ControlsCard
        title={tr(lang, 'Bulk Inflation Price-Adjustment Wizard', 'Assistant de révision tarifaire en masse', 'معالج تعديل الأسعار الجماعي')}
        subtitle={tr(
          lang,
          'Preview exact old-vs-new margins with commercial rounding before locking changes into the immutable price log.',
          'Prévisualisez les nouvelles marges avec arrondi commercial avant validation dans le journal.',
          'عاين الهوامش الجديدة مع التقريب التجاري قبل حفظ التعديل في السجل غير القابل للتعديل.'
        )}
        action={
          !readOnly && previewRows.length > 0 ? (
            <ControlsBtn variant="primary" onClick={() => setConfirmOpen(true)}>
              <TrendingUp size={14} />
              {tr(lang, 'Apply Price Batch', 'Appliquer le lot', 'تطبيق التعديل')}
            </ControlsBtn>
          ) : undefined
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-[12px] mb-4">
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Adjustment %', 'Variation %', 'نسبة التعديل %')}</span>
            <input
              type="number"
              step="0.5"
              value={percentChange}
              onChange={(e) => setPercentChange(e.target.value)}
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Category', 'Catégorie', 'الفئة')}</span>
            <select
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? tr(lang, 'All categories', 'Toutes', 'جميع الفئات') : c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Rounding', 'Arrondi', 'التقريب')}</span>
            <select
              value={roundingRule}
              onChange={(e) => setRoundingRule(e.target.value as PriceRoundingRule)}
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
            >
              <option value="none">{tr(lang, 'Exact DZD', 'Exact', 'دقيق')}</option>
              <option value="nearest_10">{tr(lang, 'Nearest 10 DZD', '10 DZD', 'أقرب 10 دج')}</option>
              <option value="nearest_50">{tr(lang, 'Nearest 50 DZD', '50 DZD', 'أقرب 50 دج')}</option>
              <option value="nearest_100">{tr(lang, 'Nearest 100 DZD', '100 DZD', 'أقرب 100 دج')}</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Effective Date', 'Date effet', 'تاريخ السريان')}</span>
            <input
              type="date"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Reason', 'Motif', 'السبب')}</span>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
            />
          </label>
        </div>

        <label className="inline-flex items-center gap-2 text-[12.5px] mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={printLabels}
            onChange={(e) => setPrintLabels(e.target.checked)}
          />
          <Printer size={13} />
          {tr(lang, 'Flag updated items for shelf/catalog label reprint', 'Marquer pour réimpression des étiquettes prix', 'تحديد الأصناف لإعادة طباعة بطاقات السعر')}
        </label>

        {previewRows.length === 0 ? (
          <ControlsEmpty
            icon={<TrendingUp size={18} />}
            title={tr(lang, 'No catalog items available', 'Aucun article au catalogue', 'لا توجد منتجات في الكتالوج')}
            description={tr(
              lang,
              'Add products to your live catalog to preview and apply bulk inflation adjustments.',
              'Ajoutez des produits à votre catalogue pour simuler et appliquer les révisions tarifaires.',
              'أضف منتجات إلى الكتالوج لمعاينة وتطبيق تعديلات الأسعار.'
            )}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                  <th className="py-2 pr-2 font-medium">SKU / {tr(lang, 'Product', 'Article', 'الصنف')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Cost', 'Coût', 'التكلفة')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Old Price', 'Ancien', 'السابق')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'New Price', 'Nouveau', 'الجديد')}</th>
                  <th className="py-2 pl-2 font-medium text-right">{tr(lang, 'Margin Shift', 'Marge', 'الهامش')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {previewRows.slice(0, 12).map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-2">
                      <div className="font-medium text-[var(--ink)]">{row.name}</div>
                      <div className="text-[11px] text-[var(--ink2)] font-mono" dir="ltr">
                        {row.sku} · {row.category}
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums text-[var(--ink2)]" dir="ltr">
                      {formatDzd(row.unitCostDzd)}
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums text-[var(--ink2)]" dir="ltr">
                      {formatDzd(row.oldPriceDzd)}
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums font-semibold text-[var(--ink)]" dir="ltr">
                      {formatDzd(row.newPriceDzd)}
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <ControlsBadge tone={row.newMarginPct < 15 ? 'bad' : row.newMarginPct >= row.oldMarginPct ? 'ok' : 'warn'}>
                        <span dir="ltr">{row.oldMarginPct}% → {row.newMarginPct}%</span>
                      </ControlsBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ControlsCard>

      {/* Immutable Price-Change History Log */}
      <ControlsCard
        title={tr(lang, 'Immutable Price-Change History Log', 'Journal immuable des prix', 'سجل تغيرات الأسعار غير القابل للتعديل')}
        subtitle={tr(lang, 'Permanent audit trail tracking who changed prices, when, and why.', 'Trace permanente de chaque révision tarifaire.', 'تتبع دائم لمن غيّر الأسعار ومتى ولماذا.')}
      >
        {state.priceHistory.length === 0 ? (
          <div className="flex items-center gap-2 text-[12.5px] text-[var(--ink2)]">
            <History size={15} />
            {tr(lang, 'No bulk adjustments applied yet.', 'Aucune révision appliquée pour le moment.', 'لم يتم تطبيق أي تعديل جماعي بعد.')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                  <th className="py-2 pr-2 font-medium">{tr(lang, 'Product', 'Article', 'الصنف')}</th>
                  <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Change', 'Variation', 'التغير')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Effective', 'Date', 'السريان')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Reason', 'Motif', 'السبب')}</th>
                  <th className="py-2 pl-2 font-medium">{tr(lang, 'By', 'Par', 'بواسطة')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {state.priceHistory.slice(0, 15).map((h) => (
                  <tr key={h.id}>
                    <td className="py-2 pr-2 font-medium text-[var(--ink)]">{h.productName}</td>
                    <td className="py-2 px-2 text-right tabular-nums" dir="ltr">
                      {formatDzd(h.oldPriceDzd)} → <strong>{formatDzd(h.newPriceDzd)}</strong>
                    </td>
                    <td className="py-2 px-2 tabular-nums text-[var(--ink2)]" dir="ltr">{h.effectiveDate}</td>
                    <td className="py-2 px-2 text-[var(--ink2)]">{h.reason}</td>
                    <td className="py-2 pl-2 text-[var(--ink2)]">{h.changedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ControlsCard>

      <ControlsModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={tr(lang, 'Confirm Bulk Price Adjustment', 'Confirmer la révision tarifaire', 'تأكيد تعديل الأسعار')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setConfirmOpen(false)}>{tr(lang, 'Cancel', 'Annuler', 'إلغاء')}</ControlsBtn>
            <ControlsBtn variant="primary" onClick={handleApplyBatch}>
              <CheckCircle2 size={14} />
              {tr(lang, `Commit ${previewRows.length} Items`, `Valider ${previewRows.length} articles`, `تأكيد ${previewRows.length} أصناف`)}
            </ControlsBtn>
          </>
        }
      >
        <ControlsBanner tone="warn">
          {tr(
            lang,
            `You are about to adjust ${previewRows.length} item(s) by ${pctNum >= 0 ? '+' : ''}${pctNum}% (${roundingRule}) effective ${effectiveDate}. Every change is permanently recorded in the audit log.`,
            `Vous allez ajuster ${previewRows.length} article(s) de ${pctNum >= 0 ? '+' : ''}${pctNum}% au ${effectiveDate}. Chaque modification sera journalisée.`,
            `سيتم تعديل ${previewRows.length} صنف بنسبة ${pctNum >= 0 ? '+' : ''}${pctNum}% اعتبارًا من ${effectiveDate} مع تسجيل دائم.`
          )}
        </ControlsBanner>
      </ControlsModal>
    </div>
  );
};
