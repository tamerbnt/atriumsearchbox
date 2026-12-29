import React, { useMemo, useState } from 'react';
import { Printer, CheckCircle2, Send } from 'lucide-react';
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

// ── 23. CONNECT ────────────────────────────────────────────────────────────
export const ConnectWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint }) => {
  const s = dataset.summary;
  const cogs = s.monthlyRevenueDzd * (1 - s.grossMarginPct / 100);
  const netProfit = s.monthlyRevenueDzd - cogs - s.monthlyFixedCostsDzd;

  const morningNumbers = [
    `Customers: Repeat ${formatPct(s.repeatBuyerPct)} · First reply ${s.medianFirstResponseMin} min · Silent quotes ${dataset.quotes.filter((q) => q.hoursSilent > 48).length}`,
    `Money: Revenue ${formatDzd(s.monthlyRevenueDzd)} · Profit ${formatDzd(netProfit)} · Cash ${formatDzd(s.cashOnHandDzd)}`,
    `Leaks: Discounts ${formatDzd(s.discountGivenDzd)} · Variance ${formatDzd(s.cashVarianceMonthlyDzd)} · Shrinkage ${formatDzd(s.stockShrinkageDzd)}`,
    `People: Owner ${s.ownerWeeklyHours}h/wk · Urgent firefighting ${formatPct(s.urgentFirefightingPct)}`,
    `Systems: OTIF ${formatPct(s.otifPct)} · Accountant readiness ${formatPct(s.accountantReadinessPct)}`,
  ];

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Late Records (>24h lag)', 'Saisies tardives (>24h)', 'سجلات متأخرة >24 ساعة')} value={formatPct(s.lateEnteredRecordsPct)} tone={s.lateEnteredRecordsPct > 20 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Weekly Review Streak', 'Série revues hebdo', 'مراجعات أسبوعية متتالية')} value={`${s.weeklyReviewStreak} wks`} />
        <KpiMetric label={tr(language, 'Duplicate / Unreconciled', 'Doublons / écarts', 'تكرارات غير مطابقة')} value={`${s.duplicateRecords}`} tone={s.duplicateRecords > 5 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Source of Truth', 'Source unique', 'مصدر البيانات')} value={dataset.source.toUpperCase()} />
      </KpiStrip>

      <SectionBlock
        title={tr(language, 'Weekly Owner Morning View (1 Printable Page)', 'Vue matinale hebdomadaire (1 page)', 'الملخص الصباحي الأسبوعي')}
        right={
          <ActionBtn onClick={() => onOpenPrint(`Morning View — ${dataset.businessName}`, [{ heading: '10-Number Pulse Across 4 Families', lines: morningNumbers }])}>
            <Printer size={13} aria-hidden="true" />
            Print Morning View
          </ActionBtn>
        }
      >
        <ul className="grid grid-cols-1 gap-1.5 text-[12.5px] text-[var(--ink)]/85 tabular-nums">
          {morningNumbers.map((line, i) => (
            <li key={i} className="flex items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
              <span>{line}</span>
              <span className={`text-[11px] font-semibold shrink-0 ${i === 2 ? 'text-[#DC2626]' : i === 3 ? 'text-[#D97706]' : 'text-[#16A34A]'}`}>
                {i === 2 ? 'Red' : i === 3 ? 'Amber' : 'Green'}
              </span>
            </li>
          ))}
        </ul>
        <div className="text-[12px] text-[var(--ink)]/65 border-t border-[var(--ax-bdr,var(--line))]/50 pt-2">
          <strong className="text-[var(--ink)]">Quick-import mapping ready:</strong> Excel / CSV columns → Customer · Phone · Item · Amount · Date (replaces scattered notebooks)
        </div>
      </SectionBlock>
    </>
  );
};

// ── 24. ANTICIPATE ─────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AnticipateWidget: React.FC<SharedWidgetProps> = ({ dataset, language }) => {
  const sortedCust = [...dataset.customers].sort((a, b) => b.lifetimeSpendDzd - a.lifetimeSpendDzd);
  const totalCustRev = sortedCust.reduce((s, c) => s + c.lifetimeSpendDzd, 0);
  const top2Sum = sortedCust.slice(0, 2).reduce((s, c) => s + c.lifetimeSpendDzd, 0);
  const top2Pct = totalCustRev > 0 ? (top2Sum / totalCustRev) * 100 : 0;

  const sortedProd = [...dataset.products].sort((a, b) => b.monthlySalesQty * b.priceDzd - a.monthlySalesQty * a.priceDzd);
  const totalProdRev = sortedProd.reduce((s, p) => s + p.monthlySalesQty * p.priceDzd, 0);
  const top1ProdPct = totalProdRev > 0 && sortedProd[0] ? ((sortedProd[0].monthlySalesQty * sortedProd[0].priceDzd) / totalProdRev) * 100 : 0;

  const minMonthIdx = dataset.monthlySeasonality.reduce(
    (best, val, idx, arr) => (val < arr[best] ? idx : best),
    0
  );
  const slowestLabel = `${MONTHS[minMonthIdx]} (${dataset.monthlySeasonality[minMonthIdx] ?? 0})`;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Top 2 Customers Share', 'Poids Top 2 clients', 'تركز أكبر عميلين')} value={formatPct(top2Pct, 1)} tone={top2Pct > 40 ? 'bad' : top2Pct > 25 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Top 1 Offer Share', 'Poids offre #1', 'تركز العرض الأول')} value={formatPct(top1ProdPct, 1)} tone={top1ProdPct > 40 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, '14d Lead Momentum', 'Tendance 14j', 'زخم الطلب 14 يومًا')} value={`${dataset.summary.momentum14dPct > 0 ? '+' : ''}${dataset.summary.momentum14dPct}%`} tone={dataset.summary.momentum14dPct < 0 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Slowest Month Alert', 'Mois le plus creux', 'أبطأ شهر')} value={slowestLabel} tone="warn" />
      </KpiStrip>

      <SectionBlock title={tr(language, '12-Month Seasonality Index & Slow-Month Playbook', 'Saisonnalité 12 mois & plan mois creux', 'مؤشر الموسمية وخطة الشهور البطيئة')}>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 items-end h-28">
          {dataset.monthlySeasonality.map((val, idx) => {
            const pct = Math.max(10, Math.round((val / 135) * 100));
            const slow = val < 85;
            return (
              <div key={MONTHS[idx]} className="flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[10px] tabular-nums text-[var(--ink)]/60">{val}</span>
                <div className={`w-full rounded-t-[4px] ${slow ? 'bg-[#D97706]' : 'bg-[var(--ax-c1,#CF5A2E)]/80'}`} style={{ height: `${pct}%` }} />
                <span className="text-[10.5px] text-[var(--ink)]/65">{MONTHS[idx]}</span>
              </div>
            );
          })}
        </div>
        <div className="text-[12px] text-[var(--ink)]/70 border-t border-[var(--ax-bdr,var(--line))]/50 pt-2">
          <strong>60-day pre-dip trigger ({MONTHS[(minMonthIdx + 10) % 12]}):</strong> Launch off-peak promo · Trim slow-SKU purchase orders by 25% · Build cash buffer.
        </div>
      </SectionBlock>
    </>
  );
};

// ── 25. GROW ───────────────────────────────────────────────────────────────
export const GrowWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [branchChecklistDone, setBranchChecklistDone] = useState(3);
  const cashFor10 = Math.round(dataset.summary.receivablesDzd * 0.1 + dataset.summary.monthlyFixedCostsDzd * 0.08);
  const rankedOffers = [...dataset.products]
    .map((p) => {
      const margin = p.priceDzd - p.unitCostDzd;
      const monthlyProfit = Math.max(0, margin * p.monthlySalesQty);
      return { ...p, marginPct: p.priceDzd ? (margin / p.priceDzd) * 100 : 0, monthlyProfit };
    })
    .sort((a, b) => b.monthlyProfit - a.monthlyProfit);
  const maxProfit = Math.max(1, rankedOffers[0]?.monthlyProfit || 1);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Cash / +10% Growth', 'Cash pour +10%', 'سيولة لنمو +10%')} value={formatDzd(cashFor10)} />
        <KpiMetric label={tr(language, 'Active Branches', 'Agences actives', 'الفروع النشطة')} value={`${dataset.branches.length}`} />
        <KpiMetric label={tr(language, 'Top Profit Offer', 'Offre #1 rentable', 'العرض الأكثر ربحًا')} value={rankedOffers[0]?.name.slice(0, 18) || '—'} />
        <KpiMetric label={tr(language, 'Replication Ready', 'Modèle agence', 'جاهزية التوسع')} value={`${branchChecklistDone}/5`} />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Keep-3 Profit Ranking (Pareto 80/20)', 'Top offres par profit réel', 'أكثر العروض ربحًا')}>
          {rankedOffers.slice(0, 5).map((o, i) => (
            <div key={o.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className={i < 3 ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink)]/70'}>
                  {i + 1}. {o.name} {i < 3 ? '· Keep' : ''}
                </span>
                <span className="tabular-nums">{formatDzd(o.monthlyProfit)} ({formatPct(o.marginPct)})</span>
              </div>
              <MiniProgressBar pct={(o.monthlyProfit / maxProfit) * 100} tone={i < 3 ? 'good' : 'warn'} />
            </div>
          ))}
        </SectionBlock>

        <SectionBlock title={tr(language, 'Net Profit per Branch', 'Résultat net par agence', 'صافي الربح لكل فرع')}>
          {dataset.branches.length === 0 ? (
            <EmptyDataNotice language={language} label="branches" />
          ) : (
            dataset.branches.map((br) => {
              const net = br.monthlyRevenueDzd * (br.grossMarginPct / 100) - br.fixedCostsDzd;
              return (
                <div key={br.id} className="flex items-center justify-between text-[12.5px] border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
                  <span><strong>{br.name}</strong> · {br.city}</span>
                  <span className={`tabular-nums font-semibold ${net >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>{formatDzd(net)}</span>
                </div>
              );
            })
          )}
          <div className="flex flex-col gap-1 text-[11.5px] border-t border-[var(--ax-bdr,var(--line))]/50 pt-2">
            <span className="font-medium text-[var(--ink)]/75">Branch Replication Checklist ({branchChecklistDone}/5)</span>
            <div className="text-[var(--ink)]/60">SOP binder · Pricing floor · Blind cash close · Backup manager · First-90d cash buffer</div>
          </div>
          <ActionBtn onClick={() => { setBranchChecklistDone((v) => Math.min(5, v + 1)); onNotify('Branch template cloned into draft', 'success'); }}>
            Clone Branch Template
          </ActionBtn>
        </SectionBlock>
      </div>
      <SectionBlock title={tr(language, 'Keep-3 Margin × Demand Scatter Plot', 'Matrice Marge × Demande (Keep-3)', 'مصفوفة الربح والطلب')}>
        <svg viewBox="0 0 360 120" className="w-full h-32 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)]">
          <line x1="40" y1="100" x2="345" y2="100" stroke="currentColor" strokeOpacity="0.2" />
          <line x1="40" y1="12" x2="40" y2="100" stroke="currentColor" strokeOpacity="0.2" />
          <line x1="192" y1="12" x2="192" y2="100" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />
          <line x1="40" y1="56" x2="345" y2="56" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />
          {rankedOffers.slice(0, 6).map((o, i) => {
            const maxQty = Math.max(1, ...rankedOffers.map((x) => x.monthlySalesQty));
            const cx = 50 + (o.monthlySalesQty / maxQty) * 280;
            const cy = 94 - Math.min(76, Math.max(4, o.marginPct));
            return (
              <g key={o.id}>
                <circle cx={cx} cy={cy} r={i < 3 ? 6 : 4.5} fill={i < 3 ? '#16A34A' : '#D97706'} fillOpacity="0.88" />
                <text x={cx + 8} y={cy + 3} fontSize="9" fill="currentColor" fillOpacity="0.75">{o.name.slice(0, 14)}</text>
              </g>
            );
          })}
          <text x="165" y="114" fontSize="9" fill="currentColor" fillOpacity="0.5">Demand Volume →</text>
          <text x="6" y="58" fontSize="9" fill="currentColor" fillOpacity="0.5" transform="rotate(-90 12 58)">Margin % →</text>
        </svg>
      </SectionBlock>
    </>
  );
};

// ── 26. PROTECT ────────────────────────────────────────────────────────────
export const ProtectWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint, onNotify }) => {
  const s = dataset.summary;
  const [revoked, setRevoked] = useState(false);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'MFA Coverage (Admins)', 'Couverture MFA', 'تفعيل التحقق الثنائي')} value={formatPct(s.mfaCoveragePct)} tone={s.mfaCoveragePct >= 90 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Stale / Ex-Staff Logins', 'Comptes inactifs', 'حسابات قديمة')} value={`${revoked ? 0 : s.staleAccounts}`} tone={!revoked && s.staleAccounts > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Missing Signed Docs', 'Sans pièce signée', 'مستندات ناقصة')} value={formatPct(s.missingSignedDocPct)} />
        <KpiMetric label={tr(language, 'Last Verified Backup', 'Dern. sauvegarde', 'آخر نسخة احتياطية')} value={`${s.daysSinceLastBackup}d ago`} tone={s.daysSinceLastBackup > 14 ? 'warn' : 'good'} />
      </KpiStrip>

      <SectionBlock
        title={tr(language, 'Access Digest & 1-Click Dispute Evidence Pack', 'Revue accès & dossier de preuve litige', 'ملف إثبات النزاع وتقرير الصلاحيات')}
        right={
          <div className="flex items-center gap-2">
            {!revoked && s.staleAccounts > 0 && (
              <ActionBtn onClick={() => { setRevoked(true); onNotify('Stale ex-staff accounts revoked', 'success'); }}>
                Revoke Stale ({s.staleAccounts})
              </ActionBtn>
            )}
            <ActionBtn
              variant="primary"
              onClick={() =>
                onOpenPrint('Dispute Evidence Pack (Sample)', [
                  { heading: 'Included Proof Documents', lines: ['Signed invoice & delivery note with timestamp', 'WhatsApp confirmation screenshot / log', 'Partial/full payment receipts & ledger entry', 'User audit trail of modifications & discounts'] },
                  { heading: 'Security Summary', lines: [`MFA enabled: ${s.mfaCoveragePct}%`, `Stale accounts needing revocation: ${revoked ? 0 : s.staleAccounts}`, `Last backup verified: ${s.daysSinceLastBackup} days ago`] },
                ])
              }
            >
              <Printer size={13} aria-hidden="true" />
              Generate Evidence Pack
            </ActionBtn>
          </div>
        }
      >
        <p className="text-[12.5px] text-[var(--ink)]/75">
          Keeps phone-loss recovery, admin audit reviews, and signed customer agreements ready before a dispute happens.
        </p>
      </SectionBlock>
    </>
  );
};

// ── 27. FILL ───────────────────────────────────────────────────────────────
const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const HOURS = ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];

export const FillWidget: React.FC<SharedWidgetProps> = ({ dataset, language }) => {
  const [offPeakDiscount, setOffPeakDiscount] = useState(20);
  const [autoRelease2h, setAutoRelease2h] = useState(true);
  const [depositRuleOn, setDepositRuleOn] = useState(true);

  const flatMatrix = useMemo(() => dataset.hourlyFillMatrix.flat(), [dataset.hourlyFillMatrix]);
  const avgUtil = flatMatrix.length ? flatMatrix.reduce((a, b) => a + b, 0) / flatMatrix.length : 0;
  const peakUtil = flatMatrix.length ? Math.max(...flatMatrix) : 0;
  const offPeakUtil = flatMatrix.length ? Math.min(...flatMatrix) : 0;
  const liftedNoShowLoss = Math.round(
    dataset.summary.lostFromNoShowsDzd * (autoRelease2h ? 0.55 : 1) * (depositRuleOn ? 0.65 : 1)
  );

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Avg Capacity Fill', 'Taux remplissage', 'معدل الإشغال')} value={formatPct(avgUtil)} tone={avgUtil >= 65 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'No-Show Rate', 'Taux no-show', 'نسبة التغيب')} value={formatPct(dataset.summary.noShowRatePct)} tone={dataset.summary.noShowRatePct > 10 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Lost to No-Shows', 'Perdu en no-shows', 'خسارة التغيب')} value={formatDzd(liftedNoShowLoss)} tone={autoRelease2h || depositRuleOn ? 'warn' : 'bad'} />
        <KpiMetric label={tr(language, 'Peak vs Off-Peak Gap', 'Écart pic / creux', 'فجوة الذروة')} value={`${peakUtil - offPeakUtil}%`} />
      </KpiStrip>

      <SectionBlock title={tr(language, 'Weekly Hourly Capacity Map & Off-Peak Offer', 'Carte d’occupation horaire & tarif heures creuses', 'خريطة الإشغال الأسبوعية')}>
        <div className="flex flex-wrap items-center gap-4 text-[12.5px]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={depositRuleOn} onChange={(e) => setDepositRuleOn(e.target.checked)} />
            Require no-show booking deposit
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={autoRelease2h} onChange={(e) => setAutoRelease2h(e.target.checked)} />
            Auto-release unconfirmed slots 2h before &amp; ping waitlist
          </label>
          <label className="flex items-center gap-2">
            Off-peak discount: <strong className="tabular-nums">-{offPeakDiscount}%</strong>
            <input type="range" min={0} max={40} step={5} value={offPeakDiscount} onChange={(e) => setOffPeakDiscount(Number(e.target.value))} className="accent-[var(--ax-c1,#CF5A2E)]" />
          </label>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[520px] flex flex-col gap-1">
            <div className="grid grid-cols-[44px_repeat(12,minmax(0,1fr))] gap-1 text-[10.5px] text-[var(--ink)]/55 text-center">
              <div />
              {HOURS.map((h) => <div key={h}>{h}h</div>)}
            </div>
            {dataset.hourlyFillMatrix.map((row, dIdx) => (
              <div key={DAYS[dIdx]} className="grid grid-cols-[44px_repeat(12,minmax(0,1fr))] gap-1 items-center">
                <div className="text-[11px] font-medium text-[var(--ink)]/70">{DAYS[dIdx]}</div>
                {row.map((val, hIdx) => {
                  const bg =
                    val >= 75
                      ? 'bg-[var(--ax-c1,#CF5A2E)] text-white'
                      : val >= 45
                      ? 'bg-[var(--ax-c1,#CF5A2E)]/45 text-[var(--ink)]'
                      : 'bg-[var(--ax-bdr,rgba(128,128,128,0.2))]/45 text-[var(--ink)]/65';
                  return (
                    <div
                      key={hIdx}
                      title={`${DAYS[dIdx]} ${HOURS[hIdx]}:00 — ${val}%`}
                      className={`h-6 rounded-[4px] flex items-center justify-center text-[10px] tabular-nums ${bg}`}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </SectionBlock>
    </>
  );
};

// ── 28. DELIVER ────────────────────────────────────────────────────────────
export const DeliverWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [checks, setChecks] = useState({ spec: true, clean: true, verifier: false, photo: false });
  const [cause, setCause] = useState('Unclear instruction');
  const [reworkLog, setReworkLog] = useState<string[]>([]);

  const s = dataset.summary;
  const allChecked = Object.values(checks).every(Boolean);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'On-Time Delivery (OTIF)', 'Respect délais (OTIF)', 'الالتزام بالموعد')} value={formatPct(s.otifPct)} tone={s.otifPct >= 85 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'First-Pass Yield', 'Bon du 1er coup', 'نجاح من أول مرة')} value={formatPct(s.firstPassYieldPct)} />
        <KpiMetric label={tr(language, 'Rework Count (30d)', 'Travaux refaits', 'أعمال أُعيدت')} value={`${s.reworkCountMo + reworkLog.length}`} tone="warn" />
        <KpiMetric label={tr(language, 'Rework Cost', 'Coût reprises', 'تكلفة إعادة العمل')} value={formatDzd(s.reworkCostDzd)} tone="bad" />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Pre-Handover QC Sign-Off Gate', 'Contrôle qualité avant remise', 'فحص الجودة قبل التسليم')}>
          {[
            { k: 'spec' as const, label: 'Matches original order specification' },
            { k: 'clean' as const, label: 'Packaging / finish inspected cleanly' },
            { k: 'verifier' as const, label: 'Checked by someone other than the doer' },
            { k: 'photo' as const, label: 'Proof photo attached before customer sees' },
          ].map((c) => (
            <label key={c.k} className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input type="checkbox" checked={checks[c.k]} onChange={(e) => setChecks((p) => ({ ...p, [c.k]: e.target.checked }))} />
              <span>{c.label}</span>
            </label>
          ))}
          <ActionBtn variant="primary" disabled={!allChecked} onClick={() => onNotify('QC Passed — Ready for handover', 'success')}>
            <CheckCircle2 size={13} aria-hidden="true" />
            Release to Customer
          </ActionBtn>
        </SectionBlock>

        <SectionBlock title={tr(language, 'Rework Root-Cause Logger (Feeds Train)', 'Journal cause des reprises', 'سجل أسباب إعادة العمل')}>
          <div className="flex gap-2">
            <select value={cause} onChange={(e) => setCause(e.target.value)} className="flex-1 h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]">
              <option>Unclear instruction</option>
              <option>Material defect</option>
              <option>Rushed deadline</option>
              <option>Skill gap (needs SOP)</option>
            </select>
            <ActionBtn
              onClick={() => {
                setReworkLog((p) => [`Rework logged: ${cause}`, ...p.slice(0, 3)]);
                onNotify(`Logged rework cause: ${cause}`, 'warning');
              }}
            >
              Log Rework
            </ActionBtn>
          </div>
          {reworkLog.map((l, i) => <div key={i} className="text-[12px] text-[var(--ink)]/70">{l}</div>)}
        </SectionBlock>
      </div>
    </>
  );
};

// ── 29. MAINTAIN ───────────────────────────────────────────────────────────
export const MaintainWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const totalDowntime = dataset.assets.reduce((s, a) => s + a.downtimeHoursMo, 0);
  const totalLoss = dataset.assets.reduce((s, a) => s + a.downtimeHoursMo * a.hourlyOutputLossDzd, 0);
  const totalPrev = dataset.assets.reduce((s, a) => s + a.preventiveCount, 0);
  const totalBreak = dataset.assets.reduce((s, a) => s + a.breakdownCount, 0);
  const prevRatio = totalPrev + totalBreak > 0 ? (totalPrev / (totalPrev + totalBreak)) * 100 : 0;
  const sparesAlert = dataset.assets.reduce((s, a) => s + a.sparesBelowMin, 0);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Monthly Downtime', 'Heures d’arrêt', 'ساعات التوقف')} value={`${totalDowntime}h`} sub={formatDzd(totalLoss)} tone={totalDowntime > 20 ? 'bad' : 'warn'} />
        <KpiMetric label={tr(language, 'Preventive Ratio', 'Part préventive', 'نسبة الصيانة الوقائية')} value={formatPct(prevRatio)} tone={prevRatio >= 65 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Spares Below Min', 'Pièces sous seuil', 'قطع غيار ناقصة')} value={`${sparesAlert}`} tone={sparesAlert > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Tracked Assets', 'Actifs suivis', 'الأصول المراقبة')} value={`${dataset.assets.length}`} />
      </KpiStrip>

      {dataset.assets.length === 0 ? (
        <EmptyDataNotice language={language} label="assets" />
      ) : (
        <SectionBlock title={tr(language, 'Preventive Calendar & Replace-vs-Repair Check', 'Calendrier préventif & réparation vs remplacement', 'جدول الصيانة وفحص الاستبدال')}>
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse">
              <thead>
                <tr className="text-[var(--ink)]/55 border-b border-[var(--ax-bdr,var(--line))]">
                  <th className="py-2 text-start font-medium">Asset</th>
                  <th className="py-2 text-end font-medium">Downtime</th>
                  <th className="py-2 text-end font-medium">Repair / Value</th>
                  <th className="py-2 text-end font-medium">Next Service</th>
                  <th className="py-2 text-start font-medium ps-3">Parts Owner</th>
                  <th className="py-2 text-end font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {dataset.assets.map((a) => {
                  const pctVal = a.assetValueDzd ? (a.cumulativeRepairDzd / a.assetValueDzd) * 100 : 0;
                  return (
                    <tr key={a.id} className="border-b border-[var(--ax-bdr,var(--line))]/50">
                      <td className="py-1.5 font-medium text-[var(--ink)]">{a.name}</td>
                      <td className="py-1.5 text-end tabular-nums">{a.downtimeHoursMo}h</td>
                      <td className={`py-1.5 text-end tabular-nums font-semibold ${pctVal > 50 ? 'text-[#DC2626]' : ''}`}>
                        {formatPct(pctVal)} {pctVal > 50 ? '· Replace?' : ''}
                      </td>
                      <td className="py-1.5 text-end tabular-nums">{a.nextServiceDays}d</td>
                      <td className={`py-1.5 ps-3 ${a.sparePartOwner === 'Unassigned' ? 'text-[#D97706]' : 'text-[var(--ink)]/75'}`}>{a.sparePartOwner}</td>
                      <td className="py-1.5 text-end">
                        <ActionBtn variant="ghost" onClick={() => onNotify(`Service scheduled for ${a.name}`, 'success')}>Schedule</ActionBtn>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionBlock>
      )}
    </>
  );
};

// ── 30. FORMALISE ──────────────────────────────────────────────────────────
export const FormaliseWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint }) => {
  const [pack, setPack] = useState({ sales: true, bills: true, cashLedger: true, payroll: false, g50: false });
  const readiness = (Object.values(pack).filter(Boolean).length / 5) * 100;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Invoiced Sales Coverage', 'Ventes facturées', 'تغطية الفوترة')} value={formatPct(dataset.summary.invoicedSaleCoveragePct)} tone={dataset.summary.invoicedSaleCoveragePct >= 90 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Unsigned / Missing IDs', 'Contrats / NIF manquants', 'عقود غير موقعة')} value={`${dataset.summary.unsignedContractsCount}`} tone="warn" />
        <KpiMetric label={tr(language, 'Accountant Readiness', 'Prêt pour comptable', 'جاهزية المحاسب')} value={formatPct(readiness)} />
        <KpiMetric label={tr(language, 'Next G50 Deadline', 'Échéance G50', 'موعد G50 القادم')} value="12 days" tone="warn" />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock
          title={tr(language, 'Monthly Accountant Pack Checklist', 'Pack mensuel comptable', 'حزمة المحاسب الشهرية')}
          right={
            <ActionBtn onClick={() => onOpenPrint('Monthly Accountant Readiness Pack', [{ heading: 'Checklist Status', lines: Object.entries(pack).map(([k, v]) => `${v ? '[x]' : '[ ]'} ${k}`) }])}>
              <Printer size={13} aria-hidden="true" />
              Export Pack
            </ActionBtn>
          }
        >
          {[
            { k: 'sales' as const, label: 'All numbered sales invoices & credit notes' },
            { k: 'bills' as const, label: 'Supplier purchase invoices with NIF/RC' },
            { k: 'cashLedger' as const, label: 'Reconciled bank & cash-drawer ledger' },
            { k: 'payroll' as const, label: 'Payslips & CNAS/CACOBATPH summary' },
            { k: 'g50' as const, label: 'TVA collected/deductible G50 aid sheet' },
          ].map((item) => (
            <label key={item.k} className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input type="checkbox" checked={pack[item.k]} onChange={(e) => setPack((p) => ({ ...p, [item.k]: e.target.checked }))} />
              <span>{item.label}</span>
            </label>
          ))}
        </SectionBlock>

        <SectionBlock title={tr(language, 'Algeria Compliance Deadlines', 'Calendrier fiscal & social', 'مواعيد الالتزامات القانونية')}>
          {[
            { name: 'G50 Monthly Tax', due: '20th of month', left: '12 days' },
            { name: 'CNAS Payroll Declaration', due: '30th of month', left: '22 days' },
            { name: 'CASNOS Annual Contribution', due: '30 June', left: '184 days' },
            { name: 'Annual Financial Statements', due: '30 April', left: '123 days' },
          ].map((dl) => (
            <div key={dl.name} className="flex items-center justify-between text-[12.5px] border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
              <span><strong>{dl.name}</strong> · <span className="text-[var(--ink)]/55">{dl.due}</span></span>
              <span className="tabular-nums font-medium">{dl.left}</span>
            </div>
          ))}
        </SectionBlock>
      </div>
    </>
  );
};

// ── 31. COORDINATE ─────────────────────────────────────────────────────────
export const CoordinateWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [comments, setComments] = useState([
    { author: 'Ops Lead', text: '@Driver Order #408 updated to Stop-Desk before dispatch.', time: '09:14' },
  ]);
  const [draft, setDraft] = useState('');

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Modified After Dispatch', 'Modifié après départ', 'تعديلات بعد الانطلاق')} value={`${dataset.summary.ordersModifiedAfterDispatch}`} tone="warn" />
        <KpiMetric label={tr(language, 'Avg Wait for Reply', 'Attente décision', 'متوسط انتظار الرد')} value={`${dataset.summary.decisionTurnaroundHours}h`} />
        <KpiMetric label={tr(language, 'Complete Templates %', 'Modèles complets', 'قوالب مكتملة')} value={formatPct(dataset.summary.templateTaskPct)} />
        <KpiMetric label={tr(language, 'Briefing Read-Receipts', 'Briefing lu', 'تأكيد قراءة الإحاطة')} value={formatPct(dataset.summary.briefingReadReceiptPct)} />
      </KpiStrip>

      <SectionBlock title={tr(language, 'Job-Scoped Comment Thread (Replaces Lost WhatsApp Chats)', 'Fil lié au dossier (fini les chats perdus)', 'محادثة مرتبطة بالطلب')}>
        <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto">
          {comments.map((c, i) => (
            <div key={i} className="text-[12.5px] border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
              <strong>{c.author}</strong> <span className="text-[var(--ink)]/45 tabular-nums">{c.time}</span> · {c.text}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write note attached to job #408 (use @mention)..."
            className="flex-1 h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]"
          />
          <ActionBtn
            variant="primary"
            onClick={() => {
              if (!draft.trim()) return;
              setComments((p) => [...p, { author: 'Owner', text: draft.trim(), time: 'Now' }]);
              setDraft('');
              onNotify('Note pinned directly to job record', 'success');
            }}
          >
            <Send size={13} aria-hidden="true" />
            Post
          </ActionBtn>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ink)]/65 border-t border-[var(--ax-bdr,var(--line))]/50 pt-2">
          <span><strong>5-min Daily Briefing:</strong> Today priority orders · Stock alerts · Assigned owner</span>
          <button
            type="button"
            onClick={() => setDraft('@Team Standard handoff: Confirm spec · Attach photo · Verify deposit before dispatch.')}
            className="underline cursor-pointer text-[var(--ax-c1,#CF5A2E)]"
          >
            Insert Standard Template
          </button>
        </div>
      </SectionBlock>
    </>
  );
};

// ── 32. LOCATE ─────────────────────────────────────────────────────────────
export const LocateWidget: React.FC<SharedWidgetProps> = ({ dataset, language }) => {
  const firstBr = dataset.branches[0];
  const [altRent, setAltRent] = useState(String(Math.round((firstBr?.monthlyRentDzd || 150000) * 0.72)));
  const [fitoutCost, setFitoutCost] = useState('900000');

  const totalRev = dataset.branches.reduce((s, b) => s + b.monthlyRevenueDzd, 0);
  const totalRent = dataset.branches.reduce((s, b) => s + b.monthlyRentDzd, 0);
  const totalM2 = dataset.branches.reduce((s, b) => s + b.surfaceM2, 0);
  const rentToSales = totalRev > 0 ? (totalRent / totalRev) * 100 : 0;
  const revPerM2 = totalM2 > 0 ? totalRev / totalM2 : 0;

  const monthlySaving = Math.max(0, (firstBr?.monthlyRentDzd || 0) - (Number(altRent) || 0));
  const paybackMo = monthlySaving > 0 ? (Number(fitoutCost) || 0) / monthlySaving : 0;

  const totalGrossMargin = dataset.branches.reduce((s, b) => s + b.monthlyRevenueDzd * (b.grossMarginPct / 100), 0);
  const gmPerM2 = totalM2 > 0 ? totalGrossMargin / totalM2 : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Rent-to-Sales Ratio', 'Ratio loyer / CA', 'نسبة الإيجار للمبيعات')} value={formatPct(rentToSales, 1)} tone={rentToSales > 12 ? 'bad' : rentToSales > 8 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Revenue per m²', 'CA / m²', 'المبيعات لكل متر²')} value={formatDzd(revPerM2)} sub={`GM ${formatDzd(gmPerM2)}/m²`} />
        <KpiMetric label={tr(language, 'Walk-In Share', 'Trafic emplacement', 'عملاء الموقع')} value={formatPct(firstBr?.walkInSharePct ?? 0)} />
        <KpiMetric label={tr(language, 'Move Payback Est.', 'Amortissement transfert', 'استرداد تكلفة النقل')} value={paybackMo > 0 ? `${paybackMo.toFixed(1)} mo` : '—'} />
      </KpiStrip>

      <SectionBlock title={tr(language, 'Site / Lease Comparison Calculator', 'Comparateur de local & loyer', 'مقارنة الموقع والإيجار')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
          <FieldInput label="Alternative Site Rent (DZD/mo)" type="number" value={altRent} onChange={setAltRent} />
          <FieldInput label="Fit-out / Moving Cost (DZD)" type="number" value={fitoutCost} onChange={setFitoutCost} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12px] tabular-nums">
          <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2.5">
            <div className="text-[var(--ink)]/55">Current Site</div>
            <div className="font-semibold">{formatDzd(firstBr?.monthlyRentDzd || 0)}/mo</div>
          </div>
          <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2.5">
            <div className="text-[var(--ink)]/55">Smaller / Alt Site</div>
            <div className="font-semibold text-[#16A34A]">{formatDzd(Number(altRent) || 0)}/mo</div>
          </div>
          <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2.5">
            <div className="text-[var(--ink)]/55">2nd Branch Scenario</div>
            <div className="font-semibold">{formatDzd((firstBr?.monthlyRentDzd || 0) + (Number(altRent) || 0))}/mo</div>
          </div>
        </div>
        <div className="text-[12.5px] text-[var(--ink)]/80 tabular-nums">
          Monthly rent saved: <strong className="text-[#16A34A]">{formatDzd(monthlySaving)}</strong> · Annual gain: <strong>{formatDzd(monthlySaving * 12)}</strong>
        </div>
      </SectionBlock>
    </>
  );
};
