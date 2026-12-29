import React, { useState } from 'react';
import { UserMinus, CheckSquare, Square, Lock, Plus, ShieldCheck } from 'lucide-react';
import type { ControlsStoreState, OffboardingSession, SupportedLang } from '../types';
import { buildDefaultOffboardingChecklist } from '../controlsEngine';
import {
  ControlsBadge,
  ControlsBanner,
  ControlsBtn,
  ControlsCard,
  ControlsEmpty,
  ControlsModal,
  ControlsStat,
  tr,
} from '../controlsPrimitives';

interface Props {
  lang: SupportedLang;
  state: ControlsStoreState;
  staffNames: string[];
  actorName: string;
  readOnly: boolean;
  onUpdate: (updater: (prev: ControlsStoreState) => ControlsStoreState) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const EmployeeOffboardingPanel: React.FC<Props> = ({
  lang,
  state,
  staffNames,
  actorName,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [newOpen, setNewOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(
    state.offboardingSessions[0]?.id || null
  );
  const [form, setForm] = useState({
    staffName: staffNames[0] || '',
    roleTitle: '',
    reason: 'Resignation',
    openTasksCount: '3',
    openQuotesCount: '2',
    assignedSuccessor: '',
  });
  const [confirmClearId, setConfirmClearId] = useState<string | null>(null);

  const activeSession =
    state.offboardingSessions.find((s) => s.id === activeId) ||
    state.offboardingSessions[0] ||
    null;

  const inProgressCount = state.offboardingSessions.filter((s) => s.status === 'in_progress').length;
  const clearedCount = state.offboardingSessions.filter((s) => s.status === 'cleared').length;

  const createSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !form.staffName.trim()) return;
    const openTasks = Math.max(0, Number.parseInt(form.openTasksCount, 10) || 0);
    const openQuotes = Math.max(0, Number.parseInt(form.openQuotesCount, 10) || 0);
    const session: OffboardingSession = {
      id: `off_${Date.now()}`,
      staffId: `stf_${Date.now()}`,
      staffName: form.staffName.trim(),
      roleTitle: form.roleTitle.trim() || 'Team Member',
      initiatedAt: new Date().toISOString(),
      initiatedBy: actorName,
      reason: form.reason.trim() || 'Departure',
      openTasksCount: openTasks,
      openQuotesCount: openQuotes,
      assignedSuccessor: form.assignedSuccessor.trim() || undefined,
      status: 'in_progress',
      payoutReleased: false,
      checklist: buildDefaultOffboardingChecklist(openTasks, openQuotes),
    };
    onUpdate((p) => ({ ...p, offboardingSessions: [session, ...p.offboardingSessions] }));
    setActiveId(session.id);
    setNewOpen(false);
    setForm({
      staffName: '',
      roleTitle: '',
      reason: 'Resignation',
      openTasksCount: '0',
      openQuotesCount: '0',
      assignedSuccessor: '',
    });
    onNotify(tr(lang, 'Offboarding checklist initiated', 'Procédure de départ ouverte', 'تم بدء إجراءات إنهاء الخدمة'), 'success');
  };

  const toggleStep = (sessionId: string, itemId: string) => {
    if (readOnly) return;
    onUpdate((p) => ({
      ...p,
      offboardingSessions: p.offboardingSessions.map((s) => {
        if (s.id !== sessionId || s.status === 'cleared') return s;
        const checklist = s.checklist.map((item) =>
          item.id === itemId
            ? {
                ...item,
                completed: !item.completed,
                completedAt: !item.completed ? new Date().toISOString() : undefined,
                completedBy: !item.completed ? actorName : undefined,
              }
            : item
        );
        return { ...s, checklist };
      }),
    }));
  };

  const allRequiredDone = (s: OffboardingSession) =>
    s.checklist.slice(0, 4).every((c) => c.completed);

  const finalizeClearance = (sessionId: string) => {
    if (readOnly) return;
    onUpdate((p) => ({
      ...p,
      offboardingSessions: p.offboardingSessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: 'cleared',
              clearanceSignedAt: new Date().toISOString(),
              payoutReleased: true,
              checklist: s.checklist.map((c) => ({
                ...c,
                completed: true,
                completedAt: c.completedAt || new Date().toISOString(),
                completedBy: c.completedBy || actorName,
              })),
            }
          : s
      ),
    }));
    setConfirmClearId(null);
    onNotify(
      tr(
        lang,
        'Clearance signed — final payout unlocked and departure archived.',
        'Quitus signé — solde final débloqué.',
        'تم توقيع إبراء الذمة وصرف المستحقات النهائية.'
      ),
      'success'
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <ControlsStat
          label={tr(lang, 'Active Offboardings', 'Départs en cours', 'إنهاء خدمة جاري')}
          value={String(inProgressCount)}
          tone={inProgressCount > 0 ? 'warn' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Cleared Departures', 'Départs clôturés', 'ملفات مكتملة')}
          value={String(clearedCount)}
          tone="ok"
        />
        <ControlsStat
          label={tr(lang, 'Payout Gate', 'Blocage solde final', 'قفل الصرف النهائي')}
          value={tr(lang, 'Steps 1–4 Req.', 'Étapes 1–4 req.', 'الخطوات 1–4 إلزامية')}
          hint={tr(lang, 'No payout before access revoke', 'Aucun solde avant révocation', 'لا صرف قبل إلغاء الصلاحيات')}
        />
      </div>

      <ControlsCard
        title={tr(lang, 'Atomic Employee Offboarding & Access-Revocation', 'Sortie collaborateur & révocation atomique', 'إنهاء خدمة الموظف وإلغاء الصلاحيات')}
        subtitle={tr(
          lang,
          'Prevents ex-employees from keeping logins, shared PINs, or orphaned VIP quotes on day one of departure.',
          'Évite les comptes orphelins, codes partagés non changés et devis clients perdus.',
          'يمنع بقاء الحسابات أو الرموز المشتركة أو ضياع عروض العملاء بعد مغادرة الموظف.'
        )}
        action={
          !readOnly && (
            <ControlsBtn variant="primary" onClick={() => setNewOpen(true)}>
              <Plus size={14} />
              {tr(lang, 'Start Offboarding', 'Ouvrir un départ', 'بدء إجراء مغادرة')}
            </ControlsBtn>
          )
        }
      >
        {state.offboardingSessions.length === 0 ? (
          <ControlsEmpty
            icon={<UserMinus size={18} />}
            title={tr(lang, 'No offboarding workflows open', 'Aucune procédure de départ', 'لا توجد إجراءات مغادرة مفتوحة')}
            description={tr(
              lang,
              'When an employee resigns or leaves, launch a 5-step atomic checklist tying access revocation, asset recovery, and work handover to final payroll release.',
              'Lancez une checklist en 5 étapes liant révocation d’accès, passation et solde final.',
              'ابدأ قائمة من 5 خطوات تربط إلغاء الصلاحيات وتسليم العهد بصرف المستحقات النهائية.'
            )}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              {state.offboardingSessions.map((s) => {
                const done = s.checklist.filter((c) => c.completed).length;
                const selected = activeSession?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveId(s.id)}
                    className={`w-full text-left rtl:text-right rounded-lg border p-3 cursor-pointer transition-colors ${
                      selected
                        ? 'border-[var(--ink)] bg-[var(--bg)]'
                        : 'border-[var(--bd)] bg-[var(--sf)] hover:bg-[var(--bg)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[13px] text-[var(--ink)]">{s.staffName}</span>
                      <ControlsBadge tone={s.status === 'cleared' ? 'ok' : 'warn'}>
                        {done}/{s.checklist.length}
                      </ControlsBadge>
                    </div>
                    <div className="text-[11.5px] text-[var(--ink2)] mt-0.5">
                      {s.roleTitle} · {s.reason}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeSession && (
              <div className="lg:col-span-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)]/60 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[var(--bd)]">
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {activeSession.staffName}
                    </div>
                    <div className="text-[12px] text-[var(--ink2)]">
                      {activeSession.roleTitle} · {tr(lang, 'Successor:', 'Successeur :', 'البديل:')}{' '}
                      <strong>{activeSession.assignedSuccessor || tr(lang, 'Unassigned', 'Non assigné', 'غير محدد')}</strong>
                    </div>
                  </div>
                  <ControlsBadge tone={activeSession.status === 'cleared' ? 'ok' : 'warn'}>
                    {activeSession.status === 'cleared'
                      ? tr(lang, 'Cleared & Payout Unlocked', 'Quitus signé', 'مكتمل ومصرّح بالصرف')
                      : tr(lang, 'Payout Locked Until Verified', 'Solde bloqué', 'الصرف مقفل حتى الإتمام')}
                  </ControlsBadge>
                </div>

                <div className="space-y-2">
                  {activeSession.checklist.map((item) => {
                    const isStep5 = item.step === 5;
                    const disabled =
                      readOnly ||
                      activeSession.status === 'cleared' ||
                      (isStep5 && !allRequiredDone(activeSession));
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          isStep5
                            ? setConfirmClearId(activeSession.id)
                            : toggleStep(activeSession.id, item.id)
                        }
                        className={`w-full flex items-start gap-2.5 rounded-lg border p-3 text-left rtl:text-right transition-colors ${
                          item.completed
                            ? 'border-emerald-500/30 bg-emerald-500/6'
                            : 'border-[var(--bd)] bg-[var(--sf)] hover:bg-[var(--bg)]'
                        } ${disabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {item.completed ? (
                          <CheckSquare size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                        ) : isStep5 && !allRequiredDone(activeSession) ? (
                          <Lock size={16} className="text-[var(--ink2)] shrink-0 mt-0.5" />
                        ) : (
                          <Square size={17} className="text-[var(--ink2)] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium text-[var(--ink)]">
                            {item.step}. {tr(lang, item.titleEn, item.titleFr, item.titleAr)}
                          </div>
                          <div className="text-[11.5px] text-[var(--ink2)] mt-0.5">
                            {tr(lang, item.detailEn, item.detailFr, item.detailAr)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeSession.status !== 'cleared' && !readOnly && (
                  <div className="pt-2 flex justify-end">
                    <ControlsBtn
                      variant="primary"
                      disabled={!allRequiredDone(activeSession)}
                      onClick={() => setConfirmClearId(activeSession.id)}
                    >
                      <ShieldCheck size={14} />
                      {tr(lang, 'Sign Clearance & Unlock Final Payout', 'Signer quitus & débloquer solde', 'توقيع إبراء الذمة وصرف المستحقات')}
                    </ControlsBtn>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </ControlsCard>

      <ControlsModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={tr(lang, 'Start Atomic Offboarding', 'Ouvrir une procédure de départ', 'بدء إنهاء خدمة موظف')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setNewOpen(false)}>{tr(lang, 'Cancel', 'Annuler', 'إلغاء')}</ControlsBtn>
            <ControlsBtn variant="primary" onClick={createSession}>{tr(lang, 'Launch Checklist', 'Lancer checklist', 'إنشاء القائمة')}</ControlsBtn>
          </>
        }
      >
        <form onSubmit={createSession} className="space-y-3 text-[13px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Employee Name *', 'Nom collaborateur *', 'اسم الموظف *')}</span>
              <input
                type="text"
                value={form.staffName}
                onChange={(e) => setForm((p) => ({ ...p, staffName: e.target.value }))}
                list="wave2-staff-names"
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
              <datalist id="wave2-staff-names">
                {staffNames.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Role', 'Poste', 'الدور')}</span>
              <input
                type="text"
                value={form.roleTitle}
                onChange={(e) => setForm((p) => ({ ...p, roleTitle: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Open Tasks', 'Tâches', 'مهام مفتوحة')}</span>
              <input
                type="number"
                min={0}
                value={form.openTasksCount}
                onChange={(e) => setForm((p) => ({ ...p, openTasksCount: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 tabular-nums text-[var(--ink)]"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Open Quotes', 'Devis', 'عروض مفتوحة')}</span>
              <input
                type="number"
                min={0}
                value={form.openQuotesCount}
                onChange={(e) => setForm((p) => ({ ...p, openQuotesCount: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 tabular-nums text-[var(--ink)]"
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Successor', 'Successeur', 'البديل')}</span>
              <input
                type="text"
                value={form.assignedSuccessor}
                onChange={(e) => setForm((p) => ({ ...p, assignedSuccessor: e.target.value }))}
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[12px] text-[var(--ink2)] block mb-1">{tr(lang, 'Departure Reason', 'Motif', 'سبب المغادرة')}</span>
            <input
              type="text"
              value={form.reason}
              onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
              className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]"
            />
          </label>
        </form>
      </ControlsModal>

      <ControlsModal
        open={Boolean(confirmClearId)}
        onClose={() => setConfirmClearId(null)}
        title={tr(lang, 'Confirm Final Clearance', 'Confirmer le quitus final', 'تأكيد إبراء الذمة')}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setConfirmClearId(null)}>{tr(lang, 'Cancel', 'Annuler', 'إلغاء')}</ControlsBtn>
            <ControlsBtn
              variant="primary"
              onClick={() => confirmClearId && finalizeClearance(confirmClearId)}
            >
              {tr(lang, 'Confirm & Unlock Payout', 'Confirmer', 'تأكيد')}
            </ControlsBtn>
          </>
        }
      >
        <ControlsBanner tone="warn">
          {tr(
            lang,
            'This locks the offboarding record as cleared and marks final settlement ready for payroll. Verify logins were revoked remotely before confirming.',
            'Cette action clôture définitivement le dossier de départ et libère le solde final. Vérifiez que les accès distants sont bien révoqués.',
            'يُغلق هذا الإجراء ملف المغادرة نهائيًا ويفتح صرف المستحقات. تأكد من إلغاء جميع الجلسات أولًا.'
          )}
        </ControlsBanner>
      </ControlsModal>
    </div>
  );
};
