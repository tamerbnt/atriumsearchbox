import React, { useMemo, useState } from 'react';
import { ShieldCheck, PhoneCall, Plus, Lock, Unlock, AlertTriangle } from 'lucide-react';
import type { CodRefusalRecord, ControlsStoreState, SupportedLang } from '../types';
import { evaluateCodPhoneRisk, normalizeDzPhone } from '../controlsEngine';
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

export const CodRiskGatePanel: React.FC<Props> = ({
  lang,
  state,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [checkPhone, setCheckPhone] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [unblockTarget, setUnblockTarget] = useState<CodRefusalRecord | null>(null);
  const [unblockReason, setUnblockReason] = useState('');
  const [newRec, setNewRec] = useState({
    phone: '',
    customerName: '',
    wilaya: '16 - Alger',
    reason: '',
    totalOrders: '2',
    refusedOrders: '1',
    manualBlock: false,
  });
  const [formError, setFormError] = useState<string | null>(null);

  const checkResult = useMemo(
    () =>
      checkPhone.trim().length >= 8
        ? evaluateCodPhoneRisk(checkPhone, state.codRefusals, state.codSettings)
        : null,
    [checkPhone, state.codRefusals, state.codSettings]
  );

  const totalRefusals = state.codRefusals.reduce((s, r) => s + r.refusedOrders, 0);
  const blockedCount = state.codRefusals.filter((r) => r.manualBlock).length;
  const depositReqCount = state.codRefusals.filter(
    (r) => !r.manualBlock && r.refusedOrders >= state.codSettings.requireDepositAtRefusals
  ).length;
  const totalBurnedDzd = totalRefusals * state.codSettings.avgReturnCostDzd;

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    const norm = normalizeDzPhone(newRec.phone);
    if (norm.length < 9 || !newRec.reason.trim()) {
      setFormError(
        tr(
          lang,
          'Valid phone number and refusal reason are required.',
          'Numéro de téléphone valide et motif requis.',
          'رقم هاتف صحيح وسبب الرفض مطلوبان.'
        )
      );
      return;
    }
    const rec: CodRefusalRecord = {
      id: `cod_${Date.now()}`,
      normalizedPhone: norm,
      displayPhone: newRec.phone.trim(),
      customerName: newRec.customerName.trim() || tr(lang, 'Unknown Buyer', 'Client inconnu', 'مشتري غير معروف'),
      wilaya: newRec.wilaya.trim() || '16 - Alger',
      totalOrders: Math.max(1, Number.parseInt(newRec.totalOrders, 10) || 1),
      refusedOrders: Math.max(1, Number.parseInt(newRec.refusedOrders, 10) || 1),
      lastRefusalAt: new Date().toISOString(),
      lastReason: newRec.reason.trim(),
      manualBlock: newRec.manualBlock,
      manualBlockReason: newRec.manualBlock ? newRec.reason.trim() : undefined,
    };
    onUpdate((prev) => ({ ...prev, codRefusals: [rec, ...prev.codRefusals] }));
    setAddOpen(false);
    setFormError(null);
    setNewRec({
      phone: '',
      customerName: '',
      wilaya: '16 - Alger',
      reason: '',
      totalOrders: '2',
      refusedOrders: '1',
      manualBlock: false,
    });
    onNotify(tr(lang, 'Refusal record saved (tenant-only)', 'Refus enregistré (interne uniquement)', 'تم حفظ سجل الرفض داخليًا'), 'success');
  };

  const confirmUnblock = () => {
    if (!unblockTarget || readOnly || !unblockReason.trim()) return;
    onUpdate((prev) => ({
      ...prev,
      codRefusals: prev.codRefusals.map((r) =>
        r.id === unblockTarget.id
          ? {
              ...r,
              manualBlock: false,
              manualUnblockedAt: new Date().toISOString(),
              manualUnblockReason: unblockReason.trim(),
            }
          : r
      ),
    }));
    setUnblockTarget(null);
    setUnblockReason('');
    onNotify(tr(lang, 'Phone unblocked with audit reason', 'Numéro débloqué avec motif', 'تم إلغاء الحظر مع توثيق السبب'), 'info');
  };

  const toggleBlock = (rec: CodRefusalRecord) => {
    if (readOnly) return;
    if (rec.manualBlock) {
      setUnblockTarget(rec);
      return;
    }
    onUpdate((prev) => ({
      ...prev,
      codRefusals: prev.codRefusals.map((r) =>
        r.id === rec.id
          ? { ...r, manualBlock: true, manualBlockReason: 'Manual block from COD Gate' }
          : r
      ),
    }));
  };

  return (
    <div className="space-y-4">
      <ControlsBanner tone="info" title={tr(lang, 'Privacy-Safe Tenant-Only Scope (Law 18-07)', 'Liste strictement interne (Loi 18-07)', 'قائمة داخلية خاصة بالمتجر فقط')}>
        {tr(
          lang,
          'Refusal history stays strictly inside your workspace — never shared across external merchants.',
          'L’historique des refus reste exclusivement dans votre boutique — aucun partage externe.',
          'يبقى سجل الرفض داخل حسابك فقط ولا تتم مشاركته مع أي متجر آخر.'
        )}
      </ControlsBanner>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'Flagged Phones', 'Numéros suivis', 'أرقام مرصودة')}
          value={String(state.codRefusals.length)}
          tone="neutral"
        />
        <ControlsStat
          label={tr(lang, 'Deposit Required', 'Acompte exigé', 'يتطلب عربونًا')}
          value={String(depositReqCount)}
          tone={depositReqCount > 0 ? 'warn' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Manually Blocked', 'Bloqués', 'محظور يدويًا')}
          value={String(blockedCount)}
          tone={blockedCount > 0 ? 'bad' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Est. Return Burn', 'Coût retours estimé', 'خسارة المرتجعات المقدرة')}
          value={formatDzd(totalBurnedDzd)}
          tone={totalBurnedDzd > 0 ? 'bad' : 'ok'}
          hint={`${formatDzd(state.codSettings.avgReturnCostDzd)} / ${tr(lang, 'refusal', 'refus', 'رفض')}`}
        />
      </div>

      {/* Live Pre-Dispatch Phone Check & Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ControlsCard
          title={tr(lang, 'Pre-Dispatch Phone Risk Check', 'Vérification risque avant envoi', 'فحص الرقم قبل الشحن')}
          subtitle={tr(lang, 'Check a buyer phone before pushing the parcel to Yalidine / ZR Express.', 'Vérifiez le téléphone avant de créer le bordereau transporteur.', 'تحقق من رقم المشتري قبل إرسال الطرد لشركة التوصيل.')}
        >
          <div className="flex gap-2">
            <input
              type="tel"
              value={checkPhone}
              onChange={(e) => setCheckPhone(e.target.value)}
              placeholder="0550 11 22 33"
              className="flex-1 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--ink)] tabular-nums"
              dir="ltr"
            />
            <ControlsBtn onClick={() => setCheckPhone('')}>
              {tr(lang, 'Clear', 'Effacer', 'مسح')}
            </ControlsBtn>
          </div>
          {checkResult && (
            <div className="mt-3 rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3 text-[12.5px] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[var(--ink)]" dir="ltr">
                  {checkResult.normalizedPhone}
                </span>
                <ControlsBadge
                  tone={
                    checkResult.riskLevel === 'blocked' || checkResult.riskLevel === 'deposit_required'
                      ? 'bad'
                      : checkResult.riskLevel === 'warn'
                      ? 'warn'
                      : 'ok'
                  }
                >
                  {checkResult.riskLevel === 'blocked'
                    ? tr(lang, 'Blocked — Do Not Ship COD', 'Bloqué — Stop COD', 'محظور — لا تشحن COD')
                    : checkResult.riskLevel === 'deposit_required'
                    ? tr(lang, `Require ${state.codSettings.defaultDepositPct}% Deposit`, `Exiger acompte ${state.codSettings.defaultDepositPct}%`, `اطلب عربون ${state.codSettings.defaultDepositPct}%`)
                    : checkResult.riskLevel === 'warn'
                    ? tr(lang, 'Confirm + Prefer Stop-Desk', 'Confirmer + Stop-Desk', 'تأكيد + الاستلام من المكتب')
                    : tr(lang, 'Clean — Allow COD', 'Fiable — COD autorisé', 'موثوق — مسموح COD')}
                </ControlsBadge>
              </div>
              <div className="text-[var(--ink2)]">
                {checkResult.totalOrders === 0
                  ? tr(lang, 'No prior refusals recorded in this store.', 'Aucun refus précédent dans votre boutique.', 'لا توجد مرتجعات سابقة لهذا الرقم.')
                  : `${checkResult.refusedOrders}/${checkResult.totalOrders} ${tr(lang, 'refused', 'refusés', 'مرفوض')} (${checkResult.refusalRatePct}%) · ${formatDzd(checkResult.estimatedLossDzd)}`}
              </div>
            </div>
          )}
        </ControlsCard>

        <ControlsCard
          title={tr(lang, 'Risk Gate Threshold Settings', 'Seuils du filtre COD', 'إعدادات عتبات المخاطر')}
        >
          <div className="grid grid-cols-2 gap-3 text-[12px]">
            <label className="block">
              <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Warn at refusals', 'Alerte dès (refus)', 'تنبيه عند (رفض)')}</span>
              <input
                type="number"
                min={1}
                disabled={readOnly}
                value={state.codSettings.warnAtRefusals}
                onChange={(e) =>
                  onUpdate((p) => ({
                    ...p,
                    codSettings: { ...p.codSettings, warnAtRefusals: Math.max(1, Number(e.target.value) || 1) },
                  }))
                }
                className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Require deposit at', 'Acompte exigé dès', 'طلب عربون عند')}</span>
              <input
                type="number"
                min={1}
                disabled={readOnly}
                value={state.codSettings.requireDepositAtRefusals}
                onChange={(e) =>
                  onUpdate((p) => ({
                    ...p,
                    codSettings: {
                      ...p.codSettings,
                      requireDepositAtRefusals: Math.max(1, Number(e.target.value) || 2),
                    },
                  }))
                }
                className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Deposit %', 'Acompte (%)', 'نسبة العربون %')}</span>
              <input
                type="number"
                min={5}
                max={100}
                disabled={readOnly}
                value={state.codSettings.defaultDepositPct}
                onChange={(e) =>
                  onUpdate((p) => ({
                    ...p,
                    codSettings: {
                      ...p.codSettings,
                      defaultDepositPct: Math.max(5, Math.min(100, Number(e.target.value) || 30)),
                    },
                  }))
                }
                className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Avg loss / refusal (DZD)', 'Coût moyen / refus', 'خسارة الرفض الواحد')}</span>
              <input
                type="number"
                min={100}
                disabled={readOnly}
                value={state.codSettings.avgReturnCostDzd}
                onChange={(e) =>
                  onUpdate((p) => ({
                    ...p,
                    codSettings: {
                      ...p.codSettings,
                      avgReturnCostDzd: Math.max(100, Number(e.target.value) || 1450),
                    },
                  }))
                }
                className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
                dir="ltr"
              />
            </label>
          </div>
        </ControlsCard>
      </div>

      {/* Registry */}
      <ControlsCard
        title={tr(lang, 'Tenant Refusal History Registry', 'Registre interne des refus COD', 'سجل مرتجعات الهواتف')}
        action={
          !readOnly && (
            <ControlsBtn variant="primary" onClick={() => setAddOpen(true)}>
              <Plus size={14} />
              {tr(lang, 'Add Refusal', 'Ajouter un refus', 'إضافة رفض')}
            </ControlsBtn>
          )
        }
      >
        {state.codRefusals.length === 0 ? (
          <ControlsEmpty
            icon={<PhoneCall size={18} />}
            title={tr(lang, 'No COD refusals flagged', 'Aucun refus COD enregistré', 'لا توجد أرقام مرفوضة بعد')}
            description={tr(
              lang,
              'Record refused parcels here to automatically warn staff before dispatching repeat orders.',
              'Ajoutez les colis refusés pour alerter automatiquement l’équipe avant le prochain envoi.',
              'أضف الطرود المرفوضة ليتم تنبيه الفريق تلقائيًا قبل شحن أي طلب مكرر.'
            )}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                  <th className="py-2 pr-2 font-medium">{tr(lang, 'Phone / Buyer', 'Téléphone / Client', 'الهاتف / العميل')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Wilaya', 'Wilaya', 'الولاية')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Refusals', 'Refus', 'الرفض')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Last Reason', 'Dernier motif', 'آخر سبب')}</th>
                  <th className="py-2 px-2 font-medium">{tr(lang, 'Gate Status', 'Décision', 'الحالة')}</th>
                  <th className="py-2 pl-2 font-medium text-right">{tr(lang, 'Action', 'Action', 'إجراء')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {state.codRefusals.map((r) => {
                  const res = evaluateCodPhoneRisk(r.normalizedPhone, state.codRefusals, state.codSettings);
                  return (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-2">
                        <div className="font-mono text-[12px] font-medium text-[var(--ink)]" dir="ltr">
                          {r.displayPhone}
                        </div>
                        <div className="text-[11px] text-[var(--ink2)]">{r.customerName}</div>
                      </td>
                      <td className="py-2.5 px-2 text-[var(--ink2)]">{r.wilaya}</td>
                      <td className="py-2.5 px-2 tabular-nums" dir="ltr">
                        {r.refusedOrders}/{r.totalOrders} ({res.refusalRatePct}%)
                      </td>
                      <td className="py-2.5 px-2 text-[var(--ink2)]">{r.lastReason}</td>
                      <td className="py-2.5 px-2">
                        <ControlsBadge
                          tone={
                            res.riskLevel === 'blocked'
                              ? 'bad'
                              : res.riskLevel === 'deposit_required'
                              ? 'bad'
                              : 'warn'
                          }
                        >
                          {res.riskLevel === 'blocked' ? (
                            <Lock size={11} />
                          ) : res.riskLevel === 'deposit_required' ? (
                            <AlertTriangle size={11} />
                          ) : (
                            <ShieldCheck size={11} />
                          )}
                          {res.riskLevel === 'blocked'
                            ? tr(lang, 'Blocked', 'Bloqué', 'محظور')
                            : res.riskLevel === 'deposit_required'
                            ? tr(lang, 'Deposit Req.', 'Acompte', 'عربون')
                            : tr(lang, 'Stop-Desk / Confirm', 'Stop-Desk', 'تأكيد')}
                        </ControlsBadge>
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <ControlsBtn
                          disabled={readOnly}
                          variant={r.manualBlock ? 'secondary' : 'danger'}
                          onClick={() => toggleBlock(r)}
                        >
                          {r.manualBlock ? (
                            <>
                              <Unlock size={12} />
                              {tr(lang, 'Unblock', 'Débloquer', 'إلغاء الحظر')}
                            </>
                          ) : (
                            <>
                              <Lock size={12} />
                              {tr(lang, 'Block', 'Bloquer', 'حظر')}
                            </>
                          )}
                        </ControlsBtn>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </ControlsCard>

      <ControlsModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={tr(lang, 'Log COD Parcel Refusal', 'Ajouter un refus COD', 'إضافة سجل رفض COD')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setAddOpen(false)}>{tr(lang, 'Cancel', 'Annuler', 'إلغاء')}</ControlsBtn>
            <ControlsBtn variant="primary" onClick={handleAddRecord}>{tr(lang, 'Save Record', 'Enregistrer', 'حفظ')}</ControlsBtn>
          </>
        }
      >
        <form onSubmit={handleAddRecord} className="space-y-3 text-[13px]">
          {formError && <ControlsBanner tone="bad">{formError}</ControlsBanner>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Phone *', 'Téléphone *', 'الهاتف *')}</span>
              <input
                type="tel"
                value={newRec.phone}
                onChange={(e) => setNewRec((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Customer Name', 'Client', 'العميل')}</span>
              <input
                type="text"
                value={newRec.customerName}
                onChange={(e) => setNewRec((p) => ({ ...p, customerName: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Wilaya', 'Wilaya', 'الولاية')}</span>
              <input
                type="text"
                value={newRec.wilaya}
                onChange={(e) => setNewRec((p) => ({ ...p, wilaya: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Total Orders', 'Commandes', 'الطلبات')}</span>
              <input
                type="number"
                min={1}
                value={newRec.totalOrders}
                onChange={(e) => setNewRec((p) => ({ ...p, totalOrders: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)] tabular-nums"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Refused', 'Refusés', 'مرفوض')}</span>
              <input
                type="number"
                min={1}
                value={newRec.refusedOrders}
                onChange={(e) => setNewRec((p) => ({ ...p, refusedOrders: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)] tabular-nums"
                dir="ltr"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Refusal Reason *', 'Motif *', 'سبب الرفض *')}</span>
            <input
              type="text"
              value={newRec.reason}
              onChange={(e) => setNewRec((p) => ({ ...p, reason: e.target.value }))}
              placeholder={tr(lang, 'e.g. Unreachable after 3 attempts', 'Ex: injoignable après 3 appels', 'مثال: لا يرد بعد 3 محاولات')}
              className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
            <input
              type="checkbox"
              checked={newRec.manualBlock}
              onChange={(e) => setNewRec((p) => ({ ...p, manualBlock: e.target.checked }))}
            />
            {tr(lang, 'Immediately place manual COD block on this number', 'Bloquer immédiatement ce numéro en COD', 'حظر فوري للدفع عند الاستلام لهذا الرقم')}
          </label>
        </form>
      </ControlsModal>

      <ControlsModal
        open={Boolean(unblockTarget)}
        onClose={() => setUnblockTarget(null)}
        title={tr(lang, 'Confirm Manual Unblock', 'Confirmer le déblocage', 'تأكيد إلغاء الحظر')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setUnblockTarget(null)}>{tr(lang, 'Cancel', 'Annuler', 'إلغاء')}</ControlsBtn>
            <ControlsBtn variant="primary" disabled={!unblockReason.trim()} onClick={confirmUnblock}>
              {tr(lang, 'Unblock Phone', 'Débloquer', 'إلغاء الحظر')}
            </ControlsBtn>
          </>
        }
      >
        <p className="text-[12.5px] text-[var(--ink2)] mb-3">
          {tr(
            lang,
            `Provide an audit reason for unblocking ${unblockTarget?.displayPhone || ''}.`,
            `Indiquez un motif d’audit pour débloquer ${unblockTarget?.displayPhone || ''}.`,
            `أدخل سببًا لإلغاء حظر ${unblockTarget?.displayPhone || ''}.`
          )}
        </p>
        <input
          type="text"
          value={unblockReason}
          onChange={(e) => setUnblockReason(e.target.value)}
          placeholder={tr(lang, 'e.g. Paid deposit verified via CCP', 'Ex: acompte confirmé via CCP', 'مثال: تم تأكيد العربون')}
          className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[13px] text-[var(--ink)]"
        />
      </ControlsModal>
    </div>
  );
};
