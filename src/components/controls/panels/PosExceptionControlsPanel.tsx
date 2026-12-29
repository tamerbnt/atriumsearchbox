import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Plus,
  Users,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  ControlsStoreState,
  PosExceptionEvent,
  PosExceptionKind,
  RoleDiscountCap,
  SupportedLang,
} from '../types';
import {
  buildCashierExceptionStats,
  buildOverrideCollusionMatrix,
  evaluateDiscountCap,
} from '../controlsEngine';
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

const KIND_LABELS: Record<PosExceptionKind, { en: string; fr: string; ar: string }> = {
  post_total_void: { en: 'Post-total void', fr: 'Annulation après total', ar: 'إلغاء بعد الإجمالي' },
  discount_override: { en: 'Discount override', fr: 'Remise exceptionnelle', ar: 'تجاوز خصم' },
  manual_price_entry: { en: 'Manual price', fr: 'Prix manuel', ar: 'سعر يدوي' },
  no_sale_drawer_open: { en: 'No-sale drawer', fr: 'Ouverture sans vente', ar: 'فتح درج بدون بيع' },
};

export const PosExceptionControlsPanel: React.FC<Props> = ({
  lang,
  state,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [simRole, setSimRole] = useState('cashier');
  const [simPct, setSimPct] = useState('12');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState<{
    kind: PosExceptionKind;
    cashierName: string;
    approverName: string;
    amountDzd: string;
    discountPct: string;
    reasonCode: string;
    receiptRef: string;
  }>({
    kind: 'post_total_void',
    cashierName: '',
    approverName: '',
    amountDzd: '',
    discountPct: '',
    reasonCode: state.posSettings.reasonCodes[0] || 'Billing correction',
    receiptRef: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const stats = useMemo(
    () => buildCashierExceptionStats(state.posExceptions),
    [state.posExceptions]
  );
  const pairs = useMemo(
    () => buildOverrideCollusionMatrix(state.posExceptions),
    [state.posExceptions]
  );
  const simResult = useMemo(
    () => evaluateDiscountCap(simRole, Number.parseFloat(simPct) || 0, state.posSettings),
    [simRole, simPct, state.posSettings]
  );

  const unreviewedCount = state.posExceptions.filter((e) => !e.reviewed).length;
  const outlierCount = stats.filter((s) => s.isOutlier).length;
  const flaggedPairsCount = pairs.filter((p) => p.flagged).length;

  const updateCap = (roleKey: string, patch: Partial<RoleDiscountCap>) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      posSettings: {
        ...prev.posSettings,
        roleCaps: prev.posSettings.roleCaps.map((cap) =>
          cap.roleKey === roleKey ? { ...cap, ...patch } : cap
        ),
      },
    }));
  };

  const toggleReviewed = (id: string) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      posExceptions: prev.posExceptions.map((ev) =>
        ev.id === id ? { ...ev, reviewed: !ev.reviewed } : ev
      ),
    }));
  };

  const handleLogEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    if (!newEvent.cashierName.trim() || !newEvent.reasonCode.trim()) {
      setFormError(
        tr(
          lang,
          'Cashier name and reason code are required.',
          'Nom du caissier et motif requis.',
          'اسم الكاشير وسبب العملية مطلوبان.'
        )
      );
      return;
    }
    const ev: PosExceptionEvent = {
      id: `exc_${Date.now()}`,
      occurredAt: new Date().toISOString(),
      kind: newEvent.kind,
      cashierName: newEvent.cashierName.trim(),
      approverName: newEvent.approverName.trim() || undefined,
      amountDzd: Math.max(0, Number.parseFloat(newEvent.amountDzd) || 0),
      discountPct: newEvent.discountPct ? Number.parseFloat(newEvent.discountPct) : undefined,
      reasonCode: newEvent.reasonCode.trim(),
      receiptRef: newEvent.receiptRef.trim() || `REF-${String(Date.now()).slice(-4)}`,
      reviewed: false,
    };
    onUpdate((prev) => ({ ...prev, posExceptions: [ev, ...prev.posExceptions] }));
    setFormError(null);
    setLogModalOpen(false);
    setNewEvent({
      kind: 'post_total_void',
      cashierName: '',
      approverName: '',
      amountDzd: '',
      discountPct: '',
      reasonCode: state.posSettings.reasonCodes[0] || 'Billing correction',
      receiptRef: '',
    });
    onNotify(tr(lang, 'Exception logged to audit feed', 'Exception enregistrée', 'تم تسجيل الاستثناء'), 'success');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'Unreviewed Exceptions', 'Exceptions à revoir', 'استثناءات غير مراجعة')}
          value={String(unreviewedCount)}
          tone={unreviewedCount > 0 ? 'warn' : 'ok'}
          hint={tr(lang, 'Voids, overrides & no-sales', 'Annulations, remises & tiroirs', 'إلغاءات وتجاوزات وفتح درج')}
        />
        <ControlsStat
          label={tr(lang, 'Outlier Cashiers', 'Caissiers atypiques', 'كاشير غير اعتيادي')}
          value={String(outlierCount)}
          tone={outlierCount > 0 ? 'bad' : 'ok'}
          hint={tr(lang, '≥ 2× store event average', '≥ 2× la moyenne équipe', 'أكثر من ضعف المتوسط')}
        />
        <ControlsStat
          label={tr(lang, 'Repeated Override Pairs', 'Paires d’approbation répétées', 'أزواج تجاوز متكررة')}
          value={String(flaggedPairsCount)}
          tone={flaggedPairsCount > 0 ? 'bad' : 'ok'}
          hint={tr(lang, 'Same manager × cashier ≥ 3×', 'Même manager × caissier ≥ 3×', 'نفس المدير مع نفس الكاشير ≥ 3')}
        />
        <ControlsStat
          label={tr(lang, 'Value Exposed', 'Montant exposé', 'القيمة المعرضة')}
          value={formatDzd(state.posExceptions.reduce((s, e) => s + e.amountDzd, 0))}
          tone="neutral"
          hint={tr(lang, 'Logged across exceptions', 'Total des anomalies', 'إجمالي العمليات المسجلة')}
        />
      </div>

      {/* Role Discount / Void Caps Settings */}
      <ControlsCard
        title={tr(lang, 'Role Discount, Void & Drawer Caps', 'Plafonds remises, annulations & tiroir par rôle', 'سقوف الخصم والإلغاء وفتح الدرج حسب الدور')}
        subtitle={tr(
          lang,
          'Enforce hard limits at checkout so theft cannot hide inside a balanced drawer.',
          'Bloque les dérives pendant le shift même si la caisse est juste le soir.',
          'يفرض حدودًا صارمة أثناء العمل لمنع التسرب حتى لو توازن الصندوق مساءً.'
        )}
        action={
          !readOnly && (
            <ControlsBtn variant="primary" onClick={() => setLogModalOpen(true)}>
              <Plus size={14} />
              {tr(lang, 'Log Exception', 'Logger une exception', 'تسجيل استثناء')}
            </ControlsBtn>
          )
        }
      >
        <div className="flex flex-wrap gap-4 mb-4 pb-3 border-b border-[var(--bd)] text-[12.5px]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              disabled={readOnly}
              checked={state.posSettings.enforceReasonCodes}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  posSettings: { ...prev.posSettings, enforceReasonCodes: e.target.checked },
                }))
              }
            />
            {tr(lang, 'Require mandatory reason code on every discount', 'Motif obligatoire sur toute remise', 'فرض سبب موثق لكل خصم')}
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              disabled={readOnly}
              checked={state.posSettings.requireManagerApprovalForPostTotalVoid}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  posSettings: {
                    ...prev.posSettings,
                    requireManagerApprovalForPostTotalVoid: e.target.checked,
                  },
                }))
              }
            />
            {tr(lang, 'Lock post-total voids behind manager approval', 'Annulation après total = validation manager', 'قفل الإلغاء بعد الإجمالي بموافقة المدير')}
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                <th className="py-2 pr-3 font-medium">{tr(lang, 'Role', 'Rôle', 'الدور')}</th>
                <th className="py-2 px-2 font-medium">{tr(lang, 'Max Discount %', 'Remise max %', 'أقصى خصم %')}</th>
                <th className="py-2 px-2 font-medium">{tr(lang, 'Manager Override > %', 'PIN manager > %', 'موافقة المدير > %')}</th>
                <th className="py-2 px-2 font-medium text-center">{tr(lang, 'Post-Total Void', 'Annul. après total', 'إلغاء بعد الإجمالي')}</th>
                <th className="py-2 px-2 font-medium text-center">{tr(lang, 'Manual Price', 'Prix manuel', 'سعر يدوي')}</th>
                <th className="py-2 pl-2 font-medium text-center">{tr(lang, 'No-Sale Drawer', 'Tiroir sans vente', 'درج بدون بيع')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {state.posSettings.roleCaps.map((cap) => (
                <tr key={cap.roleKey}>
                  <td className="py-2.5 pr-3 font-medium text-[var(--ink)]">{cap.roleLabel}</td>
                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      disabled={readOnly}
                      value={cap.maxDiscountPct}
                      onChange={(e) =>
                        updateCap(cap.roleKey, { maxDiscountPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                      }
                      className="w-20 rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2 py-1 tabular-nums text-[var(--ink)]"
                      dir="ltr"
                    />
                  </td>
                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      disabled={readOnly}
                      value={cap.requirePinAbovePct}
                      onChange={(e) =>
                        updateCap(cap.roleKey, {
                          requirePinAbovePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-20 rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2 py-1 tabular-nums text-[var(--ink)]"
                      dir="ltr"
                    />
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={cap.allowPostTotalVoid}
                      onChange={(e) => updateCap(cap.roleKey, { allowPostTotalVoid: e.target.checked })}
                    />
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={cap.allowManualPriceEntry}
                      onChange={(e) => updateCap(cap.roleKey, { allowManualPriceEntry: e.target.checked })}
                    />
                  </td>
                  <td className="py-2.5 pl-2 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={cap.allowNoSaleDrawerOpen}
                      onChange={(e) => updateCap(cap.roleKey, { allowNoSaleDrawerOpen: e.target.checked })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Live Policy Tester */}
        <div className="mt-4 pt-4 border-t border-[var(--bd)] flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink2)]">
            <SlidersHorizontal size={13} />
            {tr(lang, 'Test policy rule:', 'Tester une règle :', 'اختبار القاعدة:')}
          </span>
          <select
            value={simRole}
            onChange={(e) => setSimRole(e.target.value)}
            className="rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1 text-[12px] text-[var(--ink)]"
          >
            {state.posSettings.roleCaps.map((c) => (
              <option key={c.roleKey} value={c.roleKey}>{c.roleLabel}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={100}
            value={simPct}
            onChange={(e) => setSimPct(e.target.value)}
            className="w-20 rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2 py-1 text-[12px] tabular-nums text-[var(--ink)]"
            dir="ltr"
          />
          <span className="text-[12px] text-[var(--ink2)]">%</span>
          <ControlsBadge tone={simResult.requiresManagerPin ? 'warn' : 'ok'}>
            {simResult.requiresManagerPin ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
            {simResult.reason}
          </ControlsBadge>
        </div>
      </ControlsCard>

      {/* Exception Report & Collusion Matrix */}
      {state.posExceptions.length === 0 ? (
        <ControlsEmpty
          icon={<ShieldAlert size={18} />}
          title={tr(lang, 'No exceptions logged yet', 'Aucune exception enregistrée', 'لا توجد استثناءات مسجلة بعد')}
          description={tr(
            lang,
            'All shifts are clean. Post-total voids, manual price overrides, and drawer opens logged during checkout will appear here automatically.',
            'Aucune anomalie sur la période. Les annulations, remises forcées et ouvertures tiroir apparaîtront ici.',
            'جميع الورديات نظيفة. ستظهر هنا الإلغاءات والتجاوزات وعمليات فتح الدرج.'
          )}
          action={
            !readOnly ? (
              <ControlsBtn variant="primary" onClick={() => setLogModalOpen(true)}>
                <Plus size={14} />
                {tr(lang, 'Log First Exception', 'Logger un événement', 'تسجيل أول استثناء')}
              </ControlsBtn>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <ControlsCard
            className="xl:col-span-2"
            title={tr(lang, 'Cashier Exception Log', 'Journal des exceptions caisse', 'سجل استثناءات الصندوق')}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-[12.5px] border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                    <th className="py-2 pr-2 font-medium">{tr(lang, 'Receipt', 'Ticket', 'المرجع')}</th>
                    <th className="py-2 px-2 font-medium">{tr(lang, 'Type', 'Type', 'النوع')}</th>
                    <th className="py-2 px-2 font-medium">{tr(lang, 'Cashier', 'Caissier', 'الكاشير')}</th>
                    <th className="py-2 px-2 font-medium">{tr(lang, 'Reason', 'Motif', 'السبب')}</th>
                    <th className="py-2 px-2 font-medium text-right">{tr(lang, 'Amount', 'Montant', 'المبلغ')}</th>
                    <th className="py-2 pl-2 font-medium text-right">{tr(lang, 'Status', 'Statut', 'الحالة')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bd)]">
                  {state.posExceptions.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2.5 pr-2 font-mono text-[11.5px] text-[var(--ink)]" dir="ltr">
                        {ev.receiptRef}
                      </td>
                      <td className="py-2.5 px-2">
                        <ControlsBadge tone={ev.kind === 'post_total_void' ? 'bad' : 'warn'}>
                          {tr(lang, KIND_LABELS[ev.kind].en, KIND_LABELS[ev.kind].fr, KIND_LABELS[ev.kind].ar)}
                        </ControlsBadge>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-medium text-[var(--ink)]">{ev.cashierName}</div>
                        {ev.approverName && (
                          <div className="text-[11px] text-[var(--ink2)]">
                            {tr(lang, 'By', 'Par', 'بواسطة')} {ev.approverName}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-[var(--ink2)]">{ev.reasonCode}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums font-medium" dir="ltr">
                        {formatDzd(ev.amountDzd)}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <ControlsBtn
                          disabled={readOnly}
                          variant={ev.reviewed ? 'ghost' : 'secondary'}
                          onClick={() => toggleReviewed(ev.id)}
                        >
                          {ev.reviewed
                            ? tr(lang, 'Reviewed', 'Revu', 'تمت المراجعة')
                            : tr(lang, 'Mark reviewed', 'Valider', 'اعتماد المراجعة')}
                        </ControlsBtn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ControlsCard>

          <ControlsCard
            title={tr(lang, 'Override Collusion Watch', 'Matrice Manager × Caissier', 'مراقبة التجاوزات المتكررة')}
            subtitle={tr(lang, 'Flags repeated approvals between the same pair.', 'Alerte dès 3 validations entre la même paire.', 'ينبه عند تكرار الموافقة بين نفس الزوج 3 مرات.')}
          >
            {pairs.length === 0 ? (
              <p className="text-[12.5px] text-[var(--ink2)]">
                {tr(lang, 'No manager overrides recorded.', 'Aucune validation manager.', 'لا توجد موافقات مدير مسجلة.')}
              </p>
            ) : (
              <div className="space-y-2.5">
                {pairs.map((pair) => (
                  <div
                    key={`${pair.approverName}-${pair.cashierName}`}
                    className={`rounded-lg border p-3 ${
                      pair.flagged
                        ? 'border-rose-500/35 bg-rose-500/6'
                        : 'border-[var(--bd)] bg-[var(--bg)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--ink)]">
                        <Users size={13} />
                        {pair.approverName} → {pair.cashierName}
                      </span>
                      <ControlsBadge tone={pair.flagged ? 'bad' : 'neutral'}>
                        {pair.count}×
                      </ControlsBadge>
                    </div>
                    <div className="text-[11.5px] text-[var(--ink2)] mt-1 tabular-nums" dir="ltr">
                      {formatDzd(pair.totalAmountDzd)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-[var(--bd)] space-y-2">
              <div className="text-[11.5px] font-semibold text-[var(--ink2)] uppercase tracking-wide">
                {tr(lang, 'Cashier Outlier Watch', 'Écarts par caissier', 'مقارنة الكاشيرات')}
              </div>
              {stats.map((s) => (
                <div key={s.cashierName} className="flex items-center justify-between text-[12.5px]">
                  <span className="text-[var(--ink)]">{s.cashierName}</span>
                  <ControlsBadge tone={s.isOutlier ? 'bad' : 'ok'}>
                    {s.totalEvents} {tr(lang, 'events', 'évts', 'عمليات')}
                    {s.isOutlier ? ' · OUTLIER' : ''}
                  </ControlsBadge>
                </div>
              ))}
            </div>
          </ControlsCard>
        </div>
      )}

      {flaggedPairsCount > 0 && (
        <ControlsBanner tone="warn" title={tr(lang, 'Review required', 'Vérification recommandée', 'تتطلب مراجعة')}>
          {tr(
            lang,
            'Repeated override activity detected between the same manager and cashier. Audit underlying receipts and verify physical stock.',
            'Des validations répétées entre le même binôme ont été détectées. Contrôlez les tickets et le stock physique.',
            'تم رصد موافقات متكررة بين نفس المدير والكاشير. يُنصح بمراجعة الفواتير والمخزون.'
          )}
        </ControlsBanner>
      )}

      <ControlsModal
        open={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        title={tr(lang, 'Log POS Exception Event', 'Enregistrer une exception caisse', 'تسجيل استثناء صندوق')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setLogModalOpen(false)}>
              {tr(lang, 'Cancel', 'Annuler', 'إلغاء')}
            </ControlsBtn>
            <ControlsBtn variant="primary" onClick={handleLogEvent}>
              {tr(lang, 'Save Exception', 'Enregistrer', 'حفظ')}
            </ControlsBtn>
          </>
        }
      >
        <form onSubmit={handleLogEvent} className="space-y-3 text-[13px]">
          {formError && <ControlsBanner tone="bad">{formError}</ControlsBanner>}
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink2)] mb-1">
              {tr(lang, 'Exception Type', 'Type', 'نوع الاستثناء')}
            </label>
            <select
              value={newEvent.kind}
              onChange={(e) => setNewEvent((p) => ({ ...p, kind: e.target.value as PosExceptionKind }))}
              className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
            >
              {(Object.keys(KIND_LABELS) as PosExceptionKind[]).map((k) => (
                <option key={k} value={k}>
                  {tr(lang, KIND_LABELS[k].en, KIND_LABELS[k].fr, KIND_LABELS[k].ar)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[var(--ink2)] mb-1">
                {tr(lang, 'Cashier Name *', 'Caissier *', 'اسم الكاشير *')}
              </label>
              <input
                type="text"
                value={newEvent.cashierName}
                onChange={(e) => setNewEvent((p) => ({ ...p, cashierName: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--ink2)] mb-1">
                {tr(lang, 'Approving Manager', 'Manager valideur', 'المدير الموافق')}
              </label>
              <input
                type="text"
                value={newEvent.approverName}
                onChange={(e) => setNewEvent((p) => ({ ...p, approverName: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[var(--ink2)] mb-1">
                {tr(lang, 'Amount (DZD)', 'Montant (DZD)', 'المبلغ (دج)')}
              </label>
              <input
                type="number"
                min={0}
                value={newEvent.amountDzd}
                onChange={(e) => setNewEvent((p) => ({ ...p, amountDzd: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)] tabular-nums"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--ink2)] mb-1">
                {tr(lang, 'Receipt Ref', 'Réf. ticket', 'مرجع التذكرة')}
              </label>
              <input
                type="text"
                value={newEvent.receiptRef}
                onChange={(e) => setNewEvent((p) => ({ ...p, receiptRef: e.target.value }))}
                placeholder="TCK-2045"
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
                dir="ltr"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink2)] mb-1">
              {tr(lang, 'Reason Code *', 'Motif *', 'سبب العملية *')}
            </label>
            <select
              value={newEvent.reasonCode}
              onChange={(e) => setNewEvent((p) => ({ ...p, reasonCode: e.target.value }))}
              className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
            >
              {state.posSettings.reasonCodes.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </form>
      </ControlsModal>
    </div>
  );
};
