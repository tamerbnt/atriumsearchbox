import React, { useMemo, useState } from 'react';
import { Clock, ArrowRightLeft, Lock, RefreshCw, Plus, CheckCircle2 } from 'lucide-react';
import type { ControlsStoreState, LeadSlaRecord, SupportedLang } from '../types';
import { evaluateLeadSlaStatus, evaluateQuoteExpiryBucket } from '../controlsEngine';
import {
  ControlsBadge,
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

export const SalesSlaQuoteExpiryPanel: React.FC<Props> = ({
  lang,
  state,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    leadName: '',
    channel: 'whatsapp' as LeadSlaRecord['channel'],
    assignedRep: '',
    backupRep: '',
  });

  const evaluatedLeads = useMemo(
    () =>
      state.leadSlaRecords.map((l) => ({
        lead: l,
        sla: evaluateLeadSlaStatus(l, state.leadSlaSettings),
      })),
    [state.leadSlaRecords, state.leadSlaSettings]
  );

  const evaluatedQuotes = useMemo(
    () =>
      state.quoteExpiryRecords.map((q) => ({
        quote: q,
        expiry: evaluateQuoteExpiryBucket(q),
      })),
    [state.quoteExpiryRecords]
  );

  const breachedCount = evaluatedLeads.filter((x) => x.sla.status === 'breached_reassign').length;
  const dueSoonQuotes = evaluatedQuotes.filter(
    (x) => x.expiry.bucket === 'due_2d' || x.expiry.bucket === 'due_7d'
  ).length;
  const expiredCount = evaluatedQuotes.filter((x) => x.expiry.bucket === 'expired').length;

  const markResponded = (id: string) => {
    if (readOnly) return;
    onUpdate((p) => ({
      ...p,
      leadSlaRecords: p.leadSlaRecords.map((l) =>
        l.id === id ? { ...l, firstRespondedAt: new Date().toISOString() } : l
      ),
    }));
    onNotify(tr(lang, 'First response timestamp recorded', 'Réponse horodatée', 'تم تسجيل وقت أول رد'), 'success');
  };

  const reassignLead = (lead: LeadSlaRecord) => {
    if (readOnly) return;
    onUpdate((p) => ({
      ...p,
      leadSlaRecords: p.leadSlaRecords.map((l) =>
        l.id === lead.id
          ? {
              ...l,
              assignedRep: lead.backupRep || 'Owner',
              reassignedTo: lead.backupRep || 'Owner',
              reassignedAt: new Date().toISOString(),
            }
          : l
      ),
    }));
    onNotify(
      tr(lang, `Reassigned to ${lead.backupRep || 'Owner'}`, `Réassigné à ${lead.backupRep || 'Dirigeant'}`, `أعيد الإسناد إلى ${lead.backupRep || 'المالك'}`),
      'info'
    );
  };

  const lockExpiredQuotesNow = () => {
    if (readOnly) return;
    onUpdate((p) => ({
      ...p,
      quoteExpiryRecords: p.quoteExpiryRecords.map((q) => {
        const b = evaluateQuoteExpiryBucket(q);
        return b.bucket === 'expired' && q.status !== 'expired_locked'
          ? { ...q, status: 'expired_locked' }
          : q;
      }),
    }));
    onNotify(tr(lang, 'Expired quotes locked against stale pricing', 'Devis expirés verrouillés', 'تم قفل العروض المنتهية'), 'success');
  };

  const refreshQuoteValidity = (id: string) => {
    if (readOnly) return;
    const nextExp = new Date(
      Date.now() + state.leadSlaSettings.defaultQuoteValidityDays * 86_400_000
    ).toISOString();
    onUpdate((p) => ({
      ...p,
      quoteExpiryRecords: p.quoteExpiryRecords.map((q) =>
        q.id === id ? { ...q, expiresAt: nextExp, status: 'refreshed' } : q
      ),
    }));
    onNotify(tr(lang, 'Quote validity refreshed', 'Validité prolongée', 'تم تجديد صلاحية العرض'), 'info');
  };

  const addLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !newLead.leadName.trim()) return;
    const rec: LeadSlaRecord = {
      id: `sla_${Date.now()}`,
      leadName: newLead.leadName.trim(),
      channel: newLead.channel,
      assignedRep: newLead.assignedRep.trim() || 'Sales Rep',
      backupRep: newLead.backupRep.trim() || 'Manager',
      receivedAt: new Date().toISOString(),
    };
    onUpdate((p) => ({ ...p, leadSlaRecords: [rec, ...p.leadSlaRecords] }));
    setNewLead({ leadName: '', channel: 'whatsapp', assignedRep: '', backupRep: '' });
    setAddLeadOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'WhatsApp SLA Target', 'Cible WhatsApp', 'هدف رد واتساب')}
          value={`${state.leadSlaSettings.whatsappSlaMinutes}m`}
          hint={tr(lang, 'Auto-reassign at', 'Réassignation à', 'إعادة إسناد عند') + ` ${state.leadSlaSettings.autoReassignMinutes}m`}
        />
        <ControlsStat
          label={tr(lang, 'SLA Breaches Open', 'SLA dépassés', 'تجاوزات مفتوحة')}
          value={String(breachedCount)}
          tone={breachedCount > 0 ? 'bad' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Quotes Expiring ≤ 7d', 'Devis proches expiration', 'عروض تقترب من الانتهاء')}
          value={String(dueSoonQuotes)}
          tone={dueSoonQuotes > 0 ? 'warn' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Expired Quotes', 'Devis expirés', 'عروض منتهية')}
          value={String(expiredCount)}
          tone={expiredCount > 0 ? 'bad' : 'ok'}
        />
      </div>

      {/* SLA & Quote Validity Settings */}
      <ControlsCard
        title={tr(lang, 'Speed-to-Lead SLA & Quote Expiry Rules', 'Règles SLA & expiration devis', 'إعدادات سرعة الرد وصلاحية العروض')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'WhatsApp SLA (min)', 'WhatsApp (min)', 'واتساب (دقيقة)')}</span>
            <input
              type="number"
              min={1}
              disabled={readOnly}
              value={state.leadSlaSettings.whatsappSlaMinutes}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  leadSlaSettings: { ...p.leadSlaSettings, whatsappSlaMinutes: Math.max(1, Number(e.target.value) || 2) },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Web Form SLA (min)', 'Formulaire (min)', 'نموذج الويب (دقيقة)')}</span>
            <input
              type="number"
              min={1}
              disabled={readOnly}
              value={state.leadSlaSettings.webFormSlaMinutes}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  leadSlaSettings: { ...p.leadSlaSettings, webFormSlaMinutes: Math.max(1, Number(e.target.value) || 5) },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Auto-Reassign (min)', 'Réassignation (min)', 'إعادة الإسناد (دقيقة)')}</span>
            <input
              type="number"
              min={2}
              disabled={readOnly}
              value={state.leadSlaSettings.autoReassignMinutes}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  leadSlaSettings: { ...p.leadSlaSettings, autoReassignMinutes: Math.max(2, Number(e.target.value) || 7) },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Quote Validity (days)', 'Validité devis (j)', 'صلاحية العرض (أيام)')}</span>
            <input
              type="number"
              min={1}
              disabled={readOnly}
              value={state.leadSlaSettings.defaultQuoteValidityDays}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  leadSlaSettings: { ...p.leadSlaSettings, defaultQuoteValidityDays: Math.max(1, Number(e.target.value) || 30) },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 tabular-nums text-[var(--ink)]"
              dir="ltr"
            />
          </label>
        </div>
      </ControlsCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Live Lead SLA Queue */}
        <ControlsCard
          title={tr(lang, 'Inbound Lead SLA Queue', 'File d’attente SLA leads', 'قائمة متابعة سرعة الرد')}
          action={
            !readOnly && (
              <ControlsBtn variant="primary" onClick={() => setAddLeadOpen(true)}>
                <Plus size={14} />
                {tr(lang, 'Add Lead', 'Ajouter', 'إضافة عميل محتمل')}
              </ControlsBtn>
            )
          }
        >
          {evaluatedLeads.length === 0 ? (
            <ControlsEmpty
              icon={<Clock size={18} />}
              title={tr(lang, 'No active leads in SLA queue', 'Aucun lead actif', 'لا توجد استفسارات نشطة')}
              description={tr(lang, 'New WhatsApp and web enquiries appear here with live response countdowns.', 'Les nouvelles demandes apparaissent ici avec compte à rebours SLA.', 'تظهر الاستفسارات الجديدة هنا مع عداد الاستجابة.')}
            />
          ) : (
            <div className="space-y-2.5">
              {evaluatedLeads.map(({ lead, sla }) => (
                <div
                  key={lead.id}
                  className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[var(--ink)]">{lead.leadName}</div>
                    <div className="text-[11.5px] text-[var(--ink2)]">
                      {lead.channel.toUpperCase()} · {lead.assignedRep} · {sla.elapsedMinutes}m / {sla.targetMinutes}m
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ControlsBadge
                      tone={
                        sla.status === 'responded_ok'
                          ? 'ok'
                          : sla.status === 'breached_reassign' || sla.status === 'responded_late'
                          ? 'bad'
                          : sla.status === 'warning'
                          ? 'warn'
                          : 'accent'
                      }
                    >
                      {sla.status === 'responded_ok'
                        ? tr(lang, 'On Time', 'À l’heure', 'في الوقت')
                        : sla.status === 'breached_reassign'
                        ? tr(lang, 'Breached', 'Dépassé', 'متجاوز')
                        : sla.status === 'warning'
                        ? tr(lang, 'Due Soon', 'Urgent', 'قريب الانتهاء')
                        : sla.status === 'responded_late'
                        ? tr(lang, 'Late Reply', 'Tardif', 'رد متأخر')
                        : tr(lang, 'On Track', 'En cours', 'جاري')}
                    </ControlsBadge>
                    {!lead.firstRespondedAt && !readOnly && (
                      <>
                        {sla.status === 'breached_reassign' && (
                          <ControlsBtn onClick={() => reassignLead(lead)}>
                            <ArrowRightLeft size={12} />
                            {tr(lang, 'Reassign', 'Réassigner', 'إعادة إسناد')}
                          </ControlsBtn>
                        )}
                        <ControlsBtn variant="primary" onClick={() => markResponded(lead.id)}>
                          <CheckCircle2 size={12} />
                          {tr(lang, 'Mark Replied', 'Répondu', 'تم الرد')}
                        </ControlsBtn>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ControlsCard>

        {/* Quote Expiry Lock Queue */}
        <ControlsCard
          title={tr(lang, 'Quote Expiry Lock Queue', 'Verrouillage d’expiration devis', 'قفل العروض المنتهية الصلاحية')}
          action={
            !readOnly && expiredCount > 0 ? (
              <ControlsBtn variant="danger" onClick={lockExpiredQuotesNow}>
                <Lock size={13} />
                {tr(lang, 'Lock Expired Now', 'Verrouiller expirés', 'قفل المنتهية')}
              </ControlsBtn>
            ) : undefined
          }
        >
          {evaluatedQuotes.length === 0 ? (
            <ControlsEmpty
              icon={<Lock size={18} />}
              title={tr(lang, 'No pending quotes', 'Aucun devis en attente', 'لا توجد عروض معلقة')}
              description={tr(lang, 'Quotes approaching T-7d / T-2d or past validity appear here so stale prices cannot be accepted.', 'Les devis proches de l’expiration apparaissent ici pour protéger vos marges.', 'تظهر هنا العروض القريبة من الانتهاء لحماية الأسعار.')}
            />
          ) : (
            <div className="space-y-2.5">
              {evaluatedQuotes.map(({ quote, expiry }) => (
                <div
                  key={quote.id}
                  className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--ink)]">
                      <span className="font-mono text-[11.5px] mr-1.5" dir="ltr">{quote.quoteNumber}</span>
                      {quote.clientName}
                    </div>
                    <div className="text-[11.5px] text-[var(--ink2)] tabular-nums" dir="ltr">
                      {formatDzd(quote.amountDzd)} ·{' '}
                      {expiry.daysLeft > 0 ? `${expiry.daysLeft}d left` : `${Math.abs(expiry.daysLeft)}d overdue`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ControlsBadge
                      tone={
                        expiry.bucket === 'expired'
                          ? 'bad'
                          : expiry.bucket === 'due_2d'
                          ? 'warn'
                          : expiry.bucket === 'due_7d'
                          ? 'accent'
                          : 'ok'
                      }
                    >
                      {quote.status === 'expired_locked'
                        ? tr(lang, 'Locked', 'Verrouillé', 'مقفل')
                        : expiry.bucket === 'expired'
                        ? tr(lang, 'Expired', 'Expiré', 'منتهي')
                        : expiry.bucket === 'due_2d'
                        ? 'T-2d'
                        : expiry.bucket === 'due_7d'
                        ? 'T-7d'
                        : tr(lang, 'Active', 'Valide', 'ساري')}
                    </ControlsBadge>
                    {!readOnly && (
                      <ControlsBtn onClick={() => refreshQuoteValidity(quote.id)}>
                        <RefreshCw size={12} />
                        {tr(lang, 'Refresh', 'Prolonger', 'تجديد')}
                      </ControlsBtn>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ControlsCard>
      </div>

      <ControlsModal
        open={addLeadOpen}
        onClose={() => setAddLeadOpen(false)}
        title={tr(lang, 'Track Inbound Lead SLA', 'Suivre un nouveau lead', 'إضافة استفسار للمتابعة')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setAddLeadOpen(false)}>{tr(lang, 'Cancel', 'Annuler', 'إلغاء')}</ControlsBtn>
            <ControlsBtn variant="primary" onClick={addLead}>{tr(lang, 'Start SLA Timer', 'Démarrer SLA', 'بدء العداد')}</ControlsBtn>
          </>
        }
      >
        <form onSubmit={addLead} className="space-y-3 text-[13px]">
          <label className="block">
            <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Lead / Company *', 'Prospect / Société *', 'العميل / الشركة *')}</span>
            <input
              type="text"
              value={newLead.leadName}
              onChange={(e) => setNewLead((p) => ({ ...p, leadName: e.target.value }))}
              className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Channel', 'Canal', 'القناة')}</span>
              <select
                value={newLead.channel}
                onChange={(e) => setNewLead((p) => ({ ...p, channel: e.target.value as LeadSlaRecord['channel'] }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-2 text-[var(--ink)]"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="web_form">Web Form</option>
                <option value="phone">Phone</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Assigned Rep', 'Commercial', 'المسؤول')}</span>
              <input
                type="text"
                value={newLead.assignedRep}
                onChange={(e) => setNewLead((p) => ({ ...p, assignedRep: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Backup Rep', 'Relais', 'البديل')}</span>
              <input
                type="text"
                value={newLead.backupRep}
                onChange={(e) => setNewLead((p) => ({ ...p, backupRep: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </label>
          </div>
        </form>
      </ControlsModal>
    </div>
  );
};
