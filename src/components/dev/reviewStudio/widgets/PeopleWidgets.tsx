import React, { useState } from 'react';
import { Printer, CheckCircle2 } from 'lucide-react';
import type { SharedWidgetProps } from '../types';
import {
  ActionBtn,
  EmptyDataNotice,
  FieldInput,
  KpiMetric,
  KpiStrip,
  MiniProgressBar,
  SectionBlock,
  formatDzd,
  formatPct,
  tr,
} from '../components/StudioPrimitives';

// ── 15. REORGANISE ─────────────────────────────────────────────────────────
export const ReorganiseWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint, onNotify }) => {
  const [deputy, setDeputy] = useState(dataset.staff[1]?.name || 'Designated Deputy');
  const [absenceOn, setAbsenceOn] = useState(false);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Stages Stuck > 24h', 'Étapes bloquées >24h', 'مراحل متوقفة >24 ساعة')} value="18%" tone="warn" />
        <KpiMetric label={tr(language, 'Repeat Mistakes (30d)', 'Erreurs répétées (30j)', 'أخطاء متكررة')} value="6" tone="bad" />
        <KpiMetric label={tr(language, 'Single-Owner Tasks', 'Tâches sans doublure', 'مهام بلا بديل')} value="39%" tone="warn" />
        <KpiMetric label={tr(language, '2-Week Coverage', 'Couverture 2 sem.', 'تغطية أسبوعين')} value={absenceOn ? 'Active' : 'Standby'} tone={absenceOn ? 'good' : 'neutral'} />
      </KpiStrip>

      <SectionBlock
        title={tr(language, 'Role Handover Sheet & 2-Week Absence Switch', 'Fiche de passation & relais absence 2 semaines', 'ورقة التسليم ووضع الغياب')}
        right={
          <ActionBtn
            onClick={() =>
              onOpenPrint('2-Week Role Handover Sheet', [
                { heading: 'Acting Manager', lines: [`Deputy: ${deputy}`, `Status: ${absenceOn ? 'Coverage Active' : 'Draft Ready'}`] },
                { heading: 'Daily Checkpoints', lines: ['08:30 Opening cash & order review', '13:00 Midday bottleneck check', '18:30 Blind drawer close & summary'] },
                { heading: 'Escalation Rules', lines: ['Routine refunds < 5,000 DZD: Deputy decides', 'Supplier PO > 150,000 DZD: Hold for Owner', 'Disputes/legal: Immediate call'] },
              ])
            }
          >
            <Printer size={13} aria-hidden="true" />
            Handover Sheet
          </ActionBtn>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={deputy}
            onChange={(e) => setDeputy(e.target.value)}
            className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]"
          >
            {(dataset.staff.length ? dataset.staff : [{ id: 'd', name: 'Designated Deputy', role: 'Lead' }]).map((s) => (
              <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
            ))}
          </select>
          <ActionBtn
            variant={absenceOn ? 'primary' : 'secondary'}
            onClick={() => {
              setAbsenceOn((v) => !v);
              onNotify(!absenceOn ? `2-week coverage routed to ${deputy}` : 'Coverage switched back to Owner', 'info');
            }}
          >
            {absenceOn ? 'Coverage Active — Turn Off' : 'Simulate 2-Week Away'}
          </ActionBtn>
        </div>
      </SectionBlock>
    </>
  );
};

// ── 16. DELEGATE ───────────────────────────────────────────────────────────
export const DelegateWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [taskTitle, setTaskTitle] = useState('Close daily cash & upload Z slip');
  const [criteria1, setCriteria1] = useState('All bills counted starting from 0');
  const [criteria2, setCriteria2] = useState('Variance note written if != 0 DZD');
  const [photoRequired, setPhotoRequired] = useState(true);
  const [delegatedCount, setDelegatedCount] = useState(0);

  const s = dataset.summary;
  const ownerTaskPct = s.totalOpenTasksCount > 0 ? (s.ownerRoutineTasksCount / s.totalOpenTasksCount) * 100 : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Owner Routine Tasks', 'Tâches routine dirigeant', 'مهام روتينية للمالك')} value={`${Math.max(0, s.ownerRoutineTasksCount - delegatedCount)}`} sub={formatPct(ownerTaskPct)} tone={ownerTaskPct > 30 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Urgent Firefighting %', 'Urgences imprévues', 'نسبة الطوارئ')} value={formatPct(s.urgentFirefightingPct)} tone={s.urgentFirefightingPct > 30 ? 'bad' : 'warn'} />
        <KpiMetric label={tr(language, 'Task Rework / Bounce', 'Tâches renvoyées', 'إعادة مراجعة المهام')} value={formatPct(s.taskReworkPct)} />
        <KpiMetric label={tr(language, 'Delegated Today', 'Déléguées ici', 'تم تفويضها')} value={`${delegatedCount}`} tone="good" />
      </KpiStrip>

      <SectionBlock title={tr(language, '"Definition of Done" Delegation Brief Builder', 'Brief de délégation « travail fini »', 'قالب تفويض بمعايير واضحة')}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <FieldInput label="Task Outcome" value={taskTitle} onChange={setTaskTitle} />
          <FieldInput label="Acceptance Check 1" value={criteria1} onChange={setCriteria1} />
          <FieldInput label="Acceptance Check 2" value={criteria2} onChange={setCriteria2} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
            <input type="checkbox" checked={photoRequired} onChange={(e) => setPhotoRequired(e.target.checked)} />
            Require photo proof before marking Done
          </label>
          <ActionBtn
            variant="primary"
            onClick={() => {
              setDelegatedCount((c) => c + 1);
              onNotify(`Delegated "${taskTitle}" with ${photoRequired ? 'photo proof + ' : ''}2 checks`, 'success');
            }}
          >
            <CheckCircle2 size={13} aria-hidden="true" />
            Hand Over Task
          </ActionBtn>
        </div>
        <div className="text-[12px] text-[var(--ink)]/65 border-t border-[var(--ax-bdr,var(--line))]/50 pt-2">
          <strong className="text-[var(--ink)]">Weekly delegation candidates:</strong> Invoice follow-up SMS · Daily stock check · Standard quote drafting · Supplier PO reminders
        </div>
      </SectionBlock>
    </>
  );
};

// ── 17. TRAIN ──────────────────────────────────────────────────────────────
const SKILL_LEVELS: Array<{ label: string; cls: string }> = [
  { label: 'Cannot', cls: 'text-[#DC2626] bg-[#DC2626]/10' },
  { label: 'Learning', cls: 'text-[#D97706] bg-[#D97706]/10' },
  { label: 'Solo', cls: 'text-[#16A34A] bg-[#16A34A]/10' },
  { label: 'Trainer', cls: 'text-[var(--ax-c1,#CF5A2E)] bg-[var(--ax-c1,#CF5A2E)]/12 font-semibold' },
];

export const TrainWidget: React.FC<SharedWidgetProps> = ({ dataset, language }) => {
  const [matrix, setMatrix] = useState<Record<string, 0 | 1 | 2 | 3>>(() => {
    const init: Record<string, 0 | 1 | 2 | 3> = {};
    dataset.staff.forEach((st) => {
      dataset.skillNames.forEach((sk) => {
        init[`${st.id}:${sk}`] = st.skills[sk] ?? 0;
      });
    });
    return init;
  });

  const backupReadySkills = dataset.skillNames.filter((sk) => {
    const capable = dataset.staff.filter((st) => (matrix[`${st.id}:${sk}`] ?? st.skills[sk] ?? 0) >= 2).length;
    return capable >= 2;
  }).length;
  const backupPct = dataset.skillNames.length ? (backupReadySkills / dataset.skillNames.length) * 100 : 0;
  const avgOnboard = dataset.staff.length
    ? dataset.staff.reduce((s, st) => s + st.onboardingPct, 0) / dataset.staff.length
    : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Skills With ≥2 Backups', 'Postes avec doublure', 'مهارات لها بديل')} value={formatPct(backupPct)} tone={backupPct >= 75 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Day 1–14 Onboarding', 'Intégration J1–J14', 'إكمال التدريب الأولي')} value={formatPct(avgOnboard)} />
        <KpiMetric label={tr(language, 'Repeated Qs / Week', 'Questions répétées / sem', 'أسئلة مكررة أسبوعيًا')} value={`${dataset.summary.repeatedQuestionsPerWk}`} tone={dataset.summary.repeatedQuestionsPerWk > 10 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Active Playbooks', 'Fiches SOP actives', 'الأدلة المكتوبة')} value={`${dataset.skillNames.length}`} />
      </KpiStrip>

      {dataset.staff.length === 0 ? (
        <EmptyDataNotice language={language} label="staff" />
      ) : (
        <SectionBlock
          title={tr(language, 'Interactive Skills & Cross-Training Matrix', 'Matrice de polyvalence (cliquer pour changer)', 'مصفوفة المهارات والبدائل')}
          subtitle={tr(language, 'Click any cell to cycle: Cannot → Learning → Solo → Trainer', 'Cliquez une cellule pour faire évoluer le niveau.', 'انقر لتغيير مستوى الإتقان.')}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] border-collapse">
              <thead>
                <tr className="text-[var(--ink)]/55 border-b border-[var(--ax-bdr,var(--line))]">
                  <th className="py-2 text-start font-medium">Staff</th>
                  {dataset.skillNames.map((sk) => (
                    <th key={sk} className="py-2 text-center font-medium">{sk}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataset.staff.map((st) => (
                  <tr key={st.id} className="border-b border-[var(--ax-bdr,var(--line))]/50">
                    <td className="py-1.5 font-medium text-[var(--ink)]">{st.name}</td>
                    {dataset.skillNames.map((sk) => {
                      const key = `${st.id}:${sk}`;
                      const lvl = (matrix[key] ?? st.skills[sk] ?? 0) as 0 | 1 | 2 | 3;
                      const meta = SKILL_LEVELS[lvl];
                      return (
                        <td key={sk} className="py-1.5 text-center px-1">
                          <button
                            type="button"
                            onClick={() =>
                              setMatrix((prev) => ({
                                ...prev,
                                [key]: (((prev[key] ?? st.skills[sk] ?? 0) + 1) % 4) as 0 | 1 | 2 | 3,
                              }))
                            }
                            className={`px-2 py-1 rounded-[6px] text-[11px] cursor-pointer min-w-[64px] ${meta.cls}`}
                          >
                            {meta.label}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionBlock>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'SOP / Playbook Library (FR / AR / EN)', 'Bibliothèque de procédures (SOP)', 'مكتبة أدلة العمل')}>
          {dataset.skillNames.slice(0, 4).map((sk) => (
            <div key={sk} className="flex items-center justify-between text-[12.5px] border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
              <span><strong>{sk}</strong> · Step-by-step checklist</span>
              <span className="text-[11.5px] text-[#16A34A]">Verified</span>
            </div>
          ))}
        </SectionBlock>

        <SectionBlock title={tr(language, 'First-14-Days Auto-Onboarding Plan', 'Plan d’intégration J1–J14', 'خطة تدريب أول 14 يومًا')}>
          {[
            'Day 1–2: Shadow opening/closing & rules',
            'Day 3–5: Supervised tasks with checklist',
            'Day 6–10: Solo execution + peer sign-off',
            'Day 11–14: Solo certification & review',
          ].map((step) => (
            <label key={step} className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input type="checkbox" defaultChecked={step.startsWith('Day 1')} />
              <span>{step}</span>
            </label>
          ))}
        </SectionBlock>
      </div>
    </>
  );
};

// ── 18. HIRE ───────────────────────────────────────────────────────────────
export const HireWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint }) => {
  const [steps, setSteps] = useState({ scorecard: true, practical: false, reference: false, probation30: false });
  const avgAttendance = dataset.staff.length
    ? dataset.staff.reduce((s, st) => s + st.attendancePct, 0) / dataset.staff.length
    : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Annual Turnover', 'Rotation annuelle', 'معدل الدوران السنوي')} value={formatPct(dataset.summary.annualTurnoverPct)} tone={dataset.summary.annualTurnoverPct > 25 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Replacement Cost', 'Coût remplacement', 'تكلفة الاستبدال')} value={formatDzd(dataset.summary.replacementCostDzd)} />
        <KpiMetric label={tr(language, 'Avg Attendance', 'Assiduité moy.', 'متوسط الحضور')} value={formatPct(avgAttendance)} />
        <KpiMetric label={tr(language, 'Team Size', 'Effectif', 'عدد الفريق')} value={`${dataset.staff.length}`} />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Weekly Output per Staff Member', 'Performance hebdomadaire', 'الإنتاجية الأسبوعية')}>
          {dataset.staff.length === 0 ? (
            <EmptyDataNotice language={language} label="staff" />
          ) : (
            dataset.staff.map((st) => (
              <div key={st.id} className="flex items-center justify-between text-[12.5px] border-b border-[var(--ax-bdr,var(--line))]/50 pb-1">
                <span><strong>{st.name}</strong> · <span className="text-[var(--ink)]/55">{st.role}</span></span>
                <span className="tabular-nums">{formatDzd(st.weeklyRevenueDzd)}/wk · {st.attendancePct}%</span>
              </div>
            ))
          )}
        </SectionBlock>

        <SectionBlock
          title={tr(language, 'Structured Hiring Checklist & Scorecard', 'Checklist recrutement', 'قائمة التوظيف المنظم')}
          right={
            <ActionBtn
              onClick={() =>
                onOpenPrint('Role Scorecard Template', [
                  { heading: '3 Core Outcomes', lines: ['1. Hit weekly revenue/output target', '2. Zero unapproved discounts or errors', '3. Train 1 backup colleague'] },
                  { heading: '3 Weekly KPIs', lines: ['On-time completion %', 'Attendance %', 'Customer satisfaction score'] },
                ])
              }
            >
              <Printer size={13} aria-hidden="true" />
              Scorecard
            </ActionBtn>
          }
        >
          {[
            { k: 'scorecard' as const, label: 'Written role scorecard before posting ad' },
            { k: 'practical' as const, label: 'Paid 2-hour practical work test' },
            { k: 'reference' as const, label: '2 previous manager reference calls' },
            { k: 'probation30' as const, label: '30 / 60 / 90-day review scheduled' },
          ].map((item) => (
            <label key={item.k} className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input type="checkbox" checked={steps[item.k]} onChange={(e) => setSteps((p) => ({ ...p, [item.k]: e.target.checked }))} />
              <span>{item.label}</span>
            </label>
          ))}
        </SectionBlock>
      </div>
    </>
  );
};

// ── 19. ALIGN ──────────────────────────────────────────────────────────────
export const AlignWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint }) => {
  const [splitA, setSplitA] = useState(60);
  const [reviewLogged, setReviewLogged] = useState(false);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Co-Owner Pending > 48h', 'Décisions en attente >48h', 'قرارات معلقة >48 ساعة')} value={`${dataset.summary.pendingCoOwnerDecisions}`} tone={dataset.summary.pendingCoOwnerDecisions > 0 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Monthly Partner Review', 'Revue associés ce mois', 'اجتماع الشركاء الشهري')} value={reviewLogged ? 'Logged' : 'Due'} tone={reviewLogged ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Profit Split Written', 'Partage bénéfices', 'توزيع الأرباح')} value={`${splitA}% / ${100 - splitA}%`} />
        <KpiMetric label={tr(language, 'Exit Clause Status', 'Clause sortie', 'بند الانسحاب')} value="Draft" />
      </KpiStrip>

      <SectionBlock
        title={tr(language, 'Partner Profit Split & Meeting Agenda', 'Accord associés & ordre du jour mensuel', 'اتفاق الشركاء وجدول الاجتماع')}
        right={
          <ActionBtn
            onClick={() => {
              setReviewLogged(true);
              onOpenPrint('Monthly Partner Review Agenda', [
                { heading: 'Standing Numbers', lines: [`Cash on hand: ${formatDzd(dataset.summary.cashOnHandDzd)}`, `Monthly revenue: ${formatDzd(dataset.summary.monthlyRevenueDzd)}`, `Owner draws: ${formatDzd(dataset.summary.ownerPersonalDrawDzd)}`] },
                { heading: 'Governance Check', lines: [`Profit split: ${splitA}% Managing / ${100 - splitA}% Partner`, 'Top 3 decisions requiring joint sign-off'] },
              ]);
            }}
          >
            <Printer size={13} aria-hidden="true" />
            Log & Print Agenda
          </ActionBtn>
        }
      >
        <label className="flex items-center gap-3 text-[12.5px] max-w-md">
          <span>Partner A Share: <strong className="tabular-nums">{splitA}%</strong> / B: <strong className="tabular-nums">{100 - splitA}%</strong></span>
          <input type="range" min={10} max={90} value={splitA} onChange={(e) => setSplitA(Number(e.target.value))} className="flex-1 accent-[var(--ax-c1,#CF5A2E)]" />
        </label>
        <div className="text-[12px] text-[var(--ink)]/65 border-t border-[var(--ax-bdr,var(--line))]/50 pt-2 flex flex-wrap items-center justify-between gap-2">
          <span>Version v1.2 · Active decision rights signed by Managing &amp; Operating partners</span>
          <ActionBtn variant="ghost" onClick={() => setReviewLogged(true)}>
            Record Co-Owner Sign-Off
          </ActionBtn>
        </div>
      </SectionBlock>
    </>
  );
};

// ── 20. HAND DOWN ──────────────────────────────────────────────────────────
export const HandDownWidget: React.FC<SharedWidgetProps> = ({ language }) => {
  const [binder, setBinder] = useState({
    bank: true,
    suppliers: true,
    top20: false,
    leases: false,
    passwords: false,
    successor: false,
  });
  const pct = (Object.values(binder).filter(Boolean).length / 6) * 100;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Transfer Readiness', 'Préparation relève', 'جاهزية نقل القيادة')} value={formatPct(pct)} tone={pct >= 80 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Interim Manager Named', 'Successeur désigné', 'تسمية نائب مؤقت')} value={binder.successor ? 'Yes' : 'No'} tone={binder.successor ? 'good' : 'bad'} />
        <KpiMetric label={tr(language, 'Critical Vault Items', 'Éléments sécurisés', 'ملفات محفوظة')} value={`${Object.values(binder).filter(Boolean).length}/6`} />
        <KpiMetric label={tr(language, 'Absence Horizon', 'Horizon couvert', 'فترة الغياب المغطاة')} value="6 Months" />
      </KpiStrip>

      <SectionBlock title={tr(language, '6-Month Absence Continuity Binder Checklist', 'Dossier de continuité 6 mois', 'ملف الاستمرارية لـ 6 أشهر')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px]">
          {[
            { k: 'bank' as const, label: 'Bank / CCP signatory & tax portal contacts' },
            { k: 'suppliers' as const, label: 'Key supplier agreements & backup phone list' },
            { k: 'top20' as const, label: 'Top 20 customer account notes & terms' },
            { k: 'leases' as const, label: 'Commercial leases, permits & insurance policies' },
            { k: 'passwords' as const, label: 'Emergency password manager recovery plan' },
            { k: 'successor' as const, label: 'Named interim manager briefed with family' },
          ].map((item) => (
            <label key={item.k} className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={binder[item.k]} onChange={(e) => setBinder((p) => ({ ...p, [item.k]: e.target.checked }))} />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
        <MiniProgressBar pct={pct} tone={pct >= 80 ? 'good' : 'warn'} />
      </SectionBlock>
    </>
  );
};

// ── 21. DECIDE ─────────────────────────────────────────────────────────────
export const DecideWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [teamLimit, setTeamLimit] = useState('10000');
  const [managerLimit, setManagerLimit] = useState('100000');
  const [log, setLog] = useState([
    { date: '12 Dec', choice: 'Pause low-margin promo line', outcome: 'Protect +4% gross margin', review: '12 Jan' },
  ]);
  const [newChoice, setNewChoice] = useState('');

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Low-Value Escalations', 'Demandes sous seuil', 'تصعيدات دون الحد')} value={`${dataset.summary.lowValueEscalationsWk}/wk`} tone="warn" />
        <KpiMetric label={tr(language, 'Decision Turnaround', 'Temps réponse décision', 'زمن اتخاذ القرار')} value={`${dataset.summary.decisionTurnaroundHours}h`} />
        <KpiMetric label={tr(language, 'Over-Budget Projects', 'Projets hors budget', 'مشاريع تجاوزت الميزانية')} value="1" tone="warn" />
        <KpiMetric label={tr(language, 'Team Spend Limit', 'Plafond équipe', 'سقف إنفاق الفريق')} value={formatDzd(Number(teamLimit) || 0)} />
        <KpiMetric label={tr(language, 'Manager Spend Limit', 'Plafond manager', 'سقف المدير')} value={formatDzd(Number(managerLimit) || 0)} />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Spending-Limit Approval Matrix', 'Plafonds de validation', 'مصفوفة صلاحيات الإنفاق')}>
          <div className="grid grid-cols-2 gap-2">
            <FieldInput label="Team Self-Approve (< DZD)" type="number" value={teamLimit} onChange={setTeamLimit} />
            <FieldInput label="Manager Approve (< DZD)" type="number" value={managerLimit} onChange={setManagerLimit} />
          </div>
          <div className="text-[12px] text-[var(--ink)]/65">
            Owner approves ≥ <strong>{formatDzd(Number(managerLimit) || 0)}</strong> or any unbudgeted item.
          </div>
        </SectionBlock>

        <SectionBlock title={tr(language, 'Decision Log (30-Day "Kill or Keep" Review)', 'Journal de décisions (revue 30j)', 'سجل القرارات والمراجعة')}>
          <div className="flex gap-2">
            <input
              value={newChoice}
              onChange={(e) => setNewChoice(e.target.value)}
              placeholder="Log decision to review in 30 days..."
              className="flex-1 h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]"
            />
            <ActionBtn
              variant="primary"
              onClick={() => {
                if (!newChoice.trim()) return;
                setLog((p) => [{ date: 'Today', choice: newChoice.trim(), outcome: 'Pending review', review: '+30d' }, ...p]);
                setNewChoice('');
                onNotify('Decision logged with 30-day reminder', 'success');
              }}
            >
              Log
            </ActionBtn>
          </div>
          <div className="flex flex-col gap-1 text-[12px] text-[var(--ink)]/80">
            {log.map((l, i) => (
              <div key={i} className="border-b border-[var(--ax-bdr,var(--line))]/50 pb-1">
                <strong>{l.date}</strong> · {l.choice} <span className="text-[var(--ink)]/55">({l.review})</span>
              </div>
            ))}
          </div>
        </SectionBlock>
      </div>
    </>
  );
};

// ── 22. REST ───────────────────────────────────────────────────────────────
export const RestWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [awayMode, setAwayMode] = useState(false);
  const s = dataset.summary;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Normal Weekly Hours', 'Heures / semaine', 'ساعات العمل الأسبوعية')} value={`${s.ownerWeeklyHours}h`} tone={s.ownerWeeklyHours > 50 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Days Without Break', 'Jours sans coupure', 'أيام دون إجازة')} value={`${s.ownerActiveDaysStreak}d`} tone={s.ownerActiveDaysStreak > 10 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'After-Hours Actions', 'Actions hors horaires', 'أعمال خارج الدوام')} value={`${s.afterHoursActionsWk}/wk`} />
        <KpiMetric label={tr(language, 'Branch Backups Set', 'Relais par agence', 'بديل لكل فرع')} value={`${dataset.branches.filter((b) => b.hasBackupManager).length}/${dataset.branches.length}`} />
      </KpiStrip>

      <SectionBlock title={tr(language, 'Owner Away Mode (1 Daily Digest, Zero Live Pings)', 'Mode Absent (1 résumé quotidien)', 'وضع الراحة والملخص اليومي')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[var(--ink)]/75 max-w-xl">
            {awayMode
              ? 'Active: Routine approvals route to branch deputies. You receive a single 19:00 digest with cash total, alerts, and approvals over limit.'
              : 'Enable to protect weekends and rest days while keeping branches running safely under spending limits.'}
          </p>
          <ActionBtn
            variant={awayMode ? 'primary' : 'secondary'}
            onClick={() => {
              setAwayMode((v) => !v);
              onNotify(!awayMode ? 'Owner Away Mode active (19:00 digest only)' : 'Away Mode disabled', 'info');
            }}
          >
            {awayMode ? 'Away Mode: ON' : 'Enable Away Mode'}
          </ActionBtn>
        </div>
      </SectionBlock>
    </>
  );
};
