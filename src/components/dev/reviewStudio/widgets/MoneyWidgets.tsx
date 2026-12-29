import React, { useMemo, useState } from 'react';
import { Printer, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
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

// ── 8. DIAGNOSE ────────────────────────────────────────────────────────────
export const DiagnoseWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint }) => {
  const [separateOwnerDraw, setSeparateOwnerDraw] = useState(true);

  const s = dataset.summary;
  const cogs = s.monthlyRevenueDzd * (1 - s.grossMarginPct / 100);
  const accountingProfit =
    s.monthlyRevenueDzd - cogs - s.monthlyFixedCostsDzd - (separateOwnerDraw ? 0 : s.ownerPersonalDrawDzd);
  const codBurnEst = dataset.codWilayas.reduce(
    (sum, w) => sum + w.returned * (w.outboundFeeDzd + w.returnPenaltyDzd + w.adCpaDzd),
    0
  );
  const cashGap = s.receivablesDzd - s.payablesDzd;

  const leaks = [
    { name: tr(language, 'Discounts Given Below List', 'Remises accordées', 'خصومات دون السعر القائم'), dzd: s.discountGivenDzd },
    { name: tr(language, 'Owner Personal Draws (Compte 455)', 'Retraits personnels (Compte 455)', 'السحوبات الشخصية'), dzd: s.ownerPersonalDrawDzd },
    { name: tr(language, 'Stock Shrinkage / Expiry', 'Pertes / démarque stock', 'فقدان وتلف المخزون'), dzd: s.stockShrinkageDzd },
    { name: tr(language, 'Rework / Redo Jobs', 'Reprises / travail refait', 'تكلفة إعادة العمل'), dzd: s.reworkCostDzd },
    { name: tr(language, 'No-Show Revenue Lost', 'No-shows perdus', 'إيرادات ضائعة بسبب الغياب'), dzd: s.lostFromNoShowsDzd },
    { name: tr(language, 'COD Refusal Burn', 'Coût retours COD', 'خسائر مرتجعات COD'), dzd: codBurnEst },
  ]
    .filter((l) => l.dzd > 0)
    .sort((a, b) => b.dzd - a.dzd)
    .slice(0, 5);

  const maxLeak = Math.max(1, leaks[0]?.dzd || 1);

  const lossProducts = dataset.products.filter((p) => p.priceDzd <= p.unitCostDzd + p.overheadDzd);
  const lossClients = dataset.customers.filter((c) => c.marginDzd <= 0);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'True Monthly Profit', 'Bénéfice réel / mois', 'الربح الشهري الحقيقي')} value={formatDzd(accountingProfit)} tone={accountingProfit >= 0 ? 'good' : 'bad'} />
        <KpiMetric label={tr(language, 'Profit vs Cash Gap (AR-AP)', 'Écart résultat / cash', 'فجوة الربح والسيولة')} value={formatDzd(cashGap)} tone={cashGap > s.monthlyRevenueDzd * 0.5 ? 'warn' : 'neutral'} />
        <KpiMetric label={tr(language, 'Monthly Fixed Costs', 'Charges fixes / mois', 'التكاليف الثابتة')} value={formatDzd(s.monthlyFixedCostsDzd)} />
        <KpiMetric label={tr(language, 'Loss-Making Items/Clients', 'Lignes / clients à perte', 'عناصر خاسرة')} value={`${lossProducts.length + lossClients.length}`} tone={lossProducts.length + lossClients.length > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Owner Personal Draw', 'Prélèvement perso', 'السحب الشخصي')} value={formatDzd(s.ownerPersonalDrawDzd)} tone={s.ownerPersonalDrawDzd > 0 ? 'warn' : 'good'} />
      </KpiStrip>

      <SectionBlock
        title={tr(language, 'One-Page Ranked Dinar Leaks', 'Top 5 des fuites financières classées', 'أكبر 5 تسربات مالية')}
        right={
          <ActionBtn
            onClick={() =>
              onOpenPrint('One-Page Profit & Leaks Sheet', [
                {
                  heading: 'Monthly Profit Snapshot',
                  lines: [
                    `Revenue: ${formatDzd(s.monthlyRevenueDzd)}`,
                    `Fixed Costs: ${formatDzd(s.monthlyFixedCostsDzd)}`,
                    `Net Profit (${separateOwnerDraw ? 'Compte 455 Separated' : 'Mixed'}): ${formatDzd(accountingProfit)}`,
                  ],
                },
                {
                  heading: 'Top 5 Leaks',
                  lines: leaks.map((l, i) => `${i + 1}. ${l.name}: ${formatDzd(l.dzd)}`),
                },
              ])
            }
          >
            <Printer size={13} aria-hidden="true" />
            {tr(language, 'Print Sheet', 'Imprimer', 'طباعة')}
          </ActionBtn>
        }
      >
        <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
          <input
            type="checkbox"
            checked={separateOwnerDraw}
            onChange={(e) => setSeparateOwnerDraw(e.target.checked)}
          />
          {tr(language, 'Separate personal owner draws into Compte 455 (recommended)', 'Séparer les retraits personnels en Compte 455', 'فصل السحوبات الشخصية في حساب 455')}
        </label>

        <div className="flex flex-col gap-2.5">
          {leaks.map((l, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[var(--ink)]">{idx + 1}. {l.name}</span>
                <span className="tabular-nums font-semibold text-[#DC2626]">{formatDzd(l.dzd)}</span>
              </div>
              <MiniProgressBar pct={(l.dzd / maxLeak) * 100} tone="bad" />
            </div>
          ))}
        </div>
      </SectionBlock>
    </>
  );
};

// ── 9. COLLECT ─────────────────────────────────────────────────────────────
export const CollectWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [depositGatePct, setDepositGatePct] = useState(30);
  const [remindedIds, setRemindedIds] = useState<string[]>([]);
  const [creditHoldOn, setCreditHoldOn] = useState(true);
  const s = dataset.summary;
  const cashGapDays = s.dsoDays - s.dpoDays;
  const debtors = dataset.customers.filter((c) => c.openBalanceDzd > 0).sort((a, b) => b.overdueDays - a.overdueDays);
  const b30 = debtors.filter((d) => d.overdueDays >= 30 && d.overdueDays < 60).reduce((acc, d) => acc + d.openBalanceDzd, 0);
  const b60 = debtors.filter((d) => d.overdueDays >= 60 && d.overdueDays < 90).reduce((acc, d) => acc + d.openBalanceDzd, 0);
  const b90 = debtors.filter((d) => d.overdueDays >= 90).reduce((acc, d) => acc + d.openBalanceDzd, 0);

  const stageLabel = (days: number) =>
    days >= 30 ? 'D+30 Formal' : days >= 15 ? 'D+15 Credit Hold' : days >= 7 ? 'D+7 Firm' : 'D-3 Friendly';

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Cash Gap (DSO − DPO)', 'Décalage (DSO − DPO)', 'فجوة السيولة (أيام)')} value={`${cashGapDays} days`} tone={cashGapDays > 30 ? 'bad' : cashGapDays > 10 ? 'warn' : 'good'} sub={`DSO ${s.dsoDays}d · DPO ${s.dpoDays}d`} />
        <KpiMetric label={tr(language, 'Overdue Receivables', 'Créances ouvertes', 'المستحقات المتأخرة')} value={formatDzd(s.receivablesDzd)} tone={debtors.length > 3 ? 'warn' : 'neutral'} />
        <KpiMetric label={tr(language, 'Same-Day Invoice %', 'Facturé le jour même', 'فوترة نفس اليوم')} value={formatPct(s.sameDayInvoicePct)} tone={s.sameDayInvoicePct < 80 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Deposit Collected %', 'Acompte encaissé %', 'نسبة تحصيل العربون')} value={formatPct(s.depositCollectedPct)} />
      </KpiStrip>

      <SectionBlock title={tr(language, 'Deposit Gate, Aging Buckets & Escalation Ladder', 'Acompte, balance âgée & relances', 'العربون وأعمار الديون وسلم التحصيل')}>
        <div className="grid grid-cols-3 gap-2 text-[12px] tabular-nums">
          <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] px-3 py-2">
            <div className="text-[var(--ink)]/55">30–59d overdue</div>
            <div className="font-semibold text-[#D97706]">{formatDzd(b30)}</div>
          </div>
          <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] px-3 py-2">
            <div className="text-[var(--ink)]/55">60–89d overdue</div>
            <div className="font-semibold text-[#DC2626]">{formatDzd(b60)}</div>
          </div>
          <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] px-3 py-2">
            <div className="text-[var(--ink)]/55">90d+ overdue</div>
            <div className="font-semibold text-[#DC2626]">{formatDzd(b90)}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12.5px]">
          <label className="flex items-center gap-3 max-w-md">
            <span className="whitespace-nowrap">
              {tr(language, 'Required upfront deposit:', 'Acompte requis :', 'العربون المطلوب:')}{' '}
              <strong className="tabular-nums">{depositGatePct}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={60}
              step={5}
              value={depositGatePct}
              onChange={(e) => setDepositGatePct(Number(e.target.value))}
              className="w-32 accent-[var(--ax-c1,#CF5A2E)]"
            />
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={creditHoldOn} onChange={(e) => setCreditHoldOn(e.target.checked)} />
            Auto credit-hold alert on new orders (&gt;15d overdue)
          </label>
        </div>

        {debtors.length === 0 ? (
          <EmptyDataNotice language={language} label="overdue debtors" />
        ) : (
          <div className="flex flex-col gap-2">
            {debtors.map((d) => {
              const sent = remindedIds.includes(d.id);
              const stage = stageLabel(d.overdueDays);
              const blocked = creditHoldOn && d.overdueDays >= 15;
              return (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/60 pb-2 text-[12.5px]">
                  <div>
                    <span className="font-semibold text-[var(--ink)]">{d.name}</span>
                    {blocked && <span className="ms-2 text-[11px] font-medium text-[#DC2626]">· Credit Hold</span>}
                    <div className="text-[11.5px] text-[var(--ink)]/60 tabular-nums">
                      {formatDzd(d.openBalanceDzd)} · {d.overdueDays}d overdue · <span className={d.overdueDays >= 30 ? 'text-[#DC2626] font-medium' : 'text-[#D97706]'}>{stage}</span>
                    </div>
                  </div>
                  <ActionBtn
                    variant={sent ? 'ghost' : 'secondary'}
                    onClick={() => {
                      setRemindedIds((p) => (p.includes(d.id) ? p : [...p, d.id]));
                      onNotify(`${stage} reminder queued for ${d.name}`, 'success');
                    }}
                  >
                    {sent ? 'Sent' : `Send ${stage}`}
                  </ActionBtn>
                </div>
              );
            })}
          </div>
        )}
      </SectionBlock>
    </>
  );
};

// ── 10. BUY ────────────────────────────────────────────────────────────────
export const BuyWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [safetyDays, setSafetyDays] = useState(5);
  const deadStock = dataset.products.filter((p) => p.daysInStock >= 90);
  const deadStockValue = deadStock.reduce((s, p) => s + p.stockQty * p.unitCostDzd, 0);
  const singleSourcePct = dataset.products.length
    ? (dataset.products.filter((p) => p.supplierCount <= 1).length / dataset.products.length) * 100
    : 0;
  const totalStockValue = dataset.products.reduce((s, p) => s + p.stockQty * p.unitCostDzd, 0);
  const expiryValue = dataset.products.reduce((s, p) => s + p.expiryRiskQty * p.unitCostDzd, 0);

  const totalDailyCogs = dataset.products.reduce((s, p) => s + p.avgDailySales * p.unitCostDzd, 0);
  const dioDays = totalDailyCogs > 0 ? Math.round(totalStockValue / totalDailyCogs) : 0;
  const avgDrift = dataset.products.length
    ? dataset.products.reduce((s, p) => s + p.lastPriceDriftPct, 0) / dataset.products.length
    : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Cash Sitting on Shelf', 'Cash immobilisé stock', 'السيولة المجمدة في المخزون')} value={formatDzd(totalStockValue)} sub={`DIO ~${dioDays}d`} />
        <KpiMetric label={tr(language, 'Dead Stock > 90d', 'Stock mort > 90j', 'مخزون راكد >90 يوم')} value={formatDzd(deadStockValue)} sub={`${deadStock.length} SKUs`} tone={deadStockValue > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Single-Source Risk', 'Fournisseur unique', 'خطر المورد الواحد')} value={formatPct(singleSourcePct)} tone={singleSourcePct > 35 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Supplier Price Drift', 'Écart prix fourn.', 'انجراف أسعار المورد')} value={`+${avgDrift.toFixed(1)}%`} tone={avgDrift > 5 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Expiry Risk Stock', 'Risque péremption', 'خطر انتهاء الصلاحية')} value={formatDzd(expiryValue)} tone={expiryValue > 0 ? 'warn' : 'good'} />
      </KpiStrip>

      {dataset.products.length === 0 ? (
        <EmptyDataNotice language={language} label="inventory" />
      ) : (
        <SectionBlock
          title={tr(language, 'Backup Supplier Matrix & Data-Driven Reorder Points', 'Fournisseur de secours & point de commande', 'المورد البديل ونقطة إعادة الطلب')}
          right={
            <label className="text-[12px] flex items-center gap-2">
              Safety buffer:
              <input
                type="number"
                min={0}
                max={30}
                value={safetyDays}
                onChange={(e) => setSafetyDays(Math.max(0, Number(e.target.value) || 0))}
                className="w-14 h-8 px-2 rounded-[6px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] tabular-nums"
              />
              d
            </label>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse">
              <thead>
                <tr className="text-[var(--ink)]/55 border-b border-[var(--ax-bdr,var(--line))]">
                  <th className="py-2 text-start font-medium">Item</th>
                  <th className="py-2 text-end font-medium">Stock</th>
                  <th className="py-2 text-end font-medium">Reorder At</th>
                  <th className="py-2 text-start font-medium ps-3">Primary / Backup</th>
                  <th className="py-2 text-end font-medium">Drift</th>
                  <th className="py-2 text-end font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {dataset.products.map((p) => {
                  const reorderAt = Math.ceil(p.avgDailySales * (p.leadTimeDays + safetyDays));
                  const low = p.stockQty <= reorderAt;
                  return (
                    <tr key={p.id} className="border-b border-[var(--ax-bdr,var(--line))]/50">
                      <td className="py-1.5 font-medium text-[var(--ink)]">{p.name}</td>
                      <td className={`py-1.5 text-end tabular-nums font-semibold ${low ? 'text-[#DC2626]' : ''}`}>{p.stockQty}</td>
                      <td className="py-1.5 text-end tabular-nums">{reorderAt}</td>
                      <td className="py-1.5 ps-3 text-[var(--ink)]/75">
                        {p.primarySupplier} / {p.backupSupplier ? p.backupSupplier : <span className="text-[#D97706]">Missing backup</span>}
                      </td>
                      <td className={`py-1.5 text-end tabular-nums ${p.lastPriceDriftPct > 8 ? 'text-[#DC2626]' : ''}`}>
                        {p.lastPriceDriftPct > 0 ? '+' : ''}{p.lastPriceDriftPct}%
                      </td>
                      <td className="py-1.5 text-end">
                        <ActionBtn variant="ghost" onClick={() => onNotify(`PO draft opened for ${p.name} (qty ${reorderAt})`, 'info')}>
                          {low ? 'Reorder' : 'Compare'}
                        </ActionBtn>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {deadStock.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--ax-bdr,var(--line))]/60 text-[12px]">
              <span className="text-[#D97706]">
                Slow-stock liquidation prompt: {deadStock.length} SKU(s) idle &gt; 90d ({formatDzd(deadStockValue)} trapped).
              </span>
              <ActionBtn variant="secondary" onClick={() => onNotify(`Clearance bundle drafted for ${deadStock.length} slow SKU(s)`, 'success')}>
                Create Liquidation Promo
              </ActionBtn>
            </div>
          )}
        </SectionBlock>
      )}
    </>
  );
};

// ── 11. BUDGET ─────────────────────────────────────────────────────────────
export const BudgetWidget: React.FC<SharedWidgetProps> = ({ dataset, language }) => {
  const [remittanceLagWeeks, setRemittanceLagWeeks] = useState(1);
  const [ownerSalary, setOwnerSalary] = useState(String(dataset.summary.plannedOwnerSalaryDzd));

  const s = dataset.summary;
  const parsedSalary = Number(ownerSalary) || 0;
  const breakEvenRevenue = s.grossMarginPct > 0 ? (s.monthlyFixedCostsDzd + parsedSalary) / (s.grossMarginPct / 100) : 0;
  const runwayMonths = s.monthlyFixedCostsDzd + parsedSalary > 0 ? s.cashOnHandDzd / (s.monthlyFixedCostsDzd + parsedSalary) : 0;
  const bufferRatio = s.monthlyFixedCostsDzd > 0 ? s.cashOnHandDzd / s.monthlyFixedCostsDzd : 0;

  const forecastWeeks = useMemo(() => {
    let running = s.cashOnHandDzd;
    const base = dataset.weeklyForecastBaseline;
    return Array.from({ length: 12 }, (_, w) => {
      const inflowIdx = w - remittanceLagWeeks;
      const inflow = inflowIdx >= 0 ? base.inflows[inflowIdx] : Math.round(base.inflows[0] * 0.45);
      const outflow = base.fixedOutflows[w] + base.supplierOutflows[w] + base.taxOutflows[w] + Math.round(parsedSalary / 4);
      running += inflow - outflow;
      return { week: `W${w + 1}`, inflow, outflow, ending: running };
    });
  }, [dataset.weeklyForecastBaseline, s.cashOnHandDzd, remittanceLagWeeks, parsedSalary]);

  const week4End = forecastWeeks[3]?.ending ?? s.cashOnHandDzd;
  const minBal = Math.min(...forecastWeeks.map((w) => w.ending), 0);
  const maxBal = Math.max(...forecastWeeks.map((w) => Math.abs(w.ending)), 1);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Monthly Break-Even', 'Point mort mensuel', 'نقطة التعادل الشهرية')} value={formatDzd(breakEvenRevenue)} />
        <KpiMetric label={tr(language, 'Cash Runway', 'Autonomie trésorerie', 'عمر السيولة')} value={`${runwayMonths.toFixed(1)} mo`} tone={runwayMonths < 2 ? 'bad' : runwayMonths < 3.5 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Projected 30d Cash', 'Cash prévu J+30', 'السيولة بعد 30 يومًا')} value={formatDzd(week4End)} tone={week4End < 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Bad-Month Buffer', 'Couverture réserve', 'تغطية شهر ضعيف')} value={`${bufferRatio.toFixed(1)}x`} tone={bufferRatio >= 1.5 ? 'good' : 'warn'} />
      </KpiStrip>

      <SectionBlock
        title={tr(language, '12-Week Remitted Cash Forecast', 'Prévisionnel cash 12 semaines', 'توقع السيولة لـ 12 أسبوعًا')}
        right={
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={remittanceLagWeeks}
              onChange={(e) => setRemittanceLagWeeks(Number(e.target.value))}
              className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12px]"
            >
              <option value={0}>Lag: J+0 (Cash)</option>
              <option value={1}>Lag: J+7 (Courier)</option>
              <option value={2}>Lag: J+14 (Delayed)</option>
            </select>
            <div className="w-36">
              <FieldInput label={tr(language, 'Owner Salary', 'Salaire dirigeant', 'راتب المالك')} type="number" value={ownerSalary} onChange={setOwnerSalary} />
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-32 pt-2">
          {forecastWeeks.map((fw) => {
            const pct = Math.max(8, Math.round((Math.abs(fw.ending) / maxBal) * 100));
            const neg = fw.ending < 0;
            return (
              <div key={fw.week} className="flex flex-col items-center gap-1 h-full justify-end">
                <div
                  title={`${fw.week}: ${formatDzd(fw.ending)} (In ${formatDzd(fw.inflow)} / Out ${formatDzd(fw.outflow)})`}
                  className={`w-full rounded-t-[4px] transition-all ${neg ? 'bg-[#DC2626]' : 'bg-[var(--ax-c1,#CF5A2E)]/85'}`}
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[10.5px] tabular-nums text-[var(--ink)]/65">{fw.week}</span>
              </div>
            );
          })}
        </div>
        <div className="text-[12px] text-[var(--ink)]/65 tabular-nums">
          Lowest point: <strong className={minBal < 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}>{formatDzd(minBal)}</strong> · Red bars warn of cash shortage before tax/payroll dates.
        </div>
      </SectionBlock>
    </>
  );
};

// ── 12. GUARD ──────────────────────────────────────────────────────────────
export const GuardWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const expected = dataset.summary.expectedDrawerCashDzd;
  const [counts, setCounts] = useState({ b2000: '0', b1000: '0', b500: '0', coins: '0' });
  const [revealed, setRevealed] = useState(false);
  const [varianceNote, setVarianceNote] = useState('');
  const [supervisorPin, setSupervisorPin] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const [makerChecker, setMakerChecker] = useState({ voidApproval: true, poTwoPerson: true, refundPin: true });

  const totalCounted =
    (Number(counts.b2000) || 0) * 2000 +
    (Number(counts.b1000) || 0) * 1000 +
    (Number(counts.b500) || 0) * 500 +
    (Number(counts.coins) || 0);
  const variance = totalCounted - expected;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Monthly Cash Variance', 'Écart caisse mensuel', 'فرق الصندوق الشهري')} value={formatDzd(dataset.summary.cashVarianceMonthlyDzd)} tone={dataset.summary.cashVarianceMonthlyDzd < 0 ? 'bad' : 'good'} sub={`${dataset.summary.flaggedClosuresMo} flagged closes`} />
        <KpiMetric label={tr(language, 'Stock Shrinkage', 'Démarque / perte stock', 'فاقد المخزون')} value={formatDzd(dataset.summary.stockShrinkageDzd)} tone="warn" />
        <KpiMetric label={tr(language, 'Unapproved Voids', 'Annulations libres', 'إلغاءات بدون اعتماد')} value={`${dataset.summary.unapprovedVoidsCount}`} tone={dataset.summary.unapprovedVoidsCount > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'SoD Duty Alerts', 'Alertes séparation', 'تنبيهات تضارب مهام')} value={`${dataset.summary.sodRiskAlerts}`} tone={dataset.summary.sodRiskAlerts > 0 ? 'warn' : 'good'} />
      </KpiStrip>

      <SectionBlock
        title={tr(language, 'True Blind Cash Count (Starts at 0 — Expected Hidden Until Submit)', 'Comptage caisse à l’aveugle (démarre à 0)', 'جرد الصندوق الأعمى (يبدأ من 0)')}
        right={
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ink)]/60">
            {revealed ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
            {revealed ? `Expected: ${formatDzd(expected)}` : 'Expected hidden'}
          </span>
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <FieldInput label="2000 DZD notes" type="number" min={0} value={counts.b2000} onChange={(v) => setCounts((p) => ({ ...p, b2000: v }))} />
          <FieldInput label="1000 DZD notes" type="number" min={0} value={counts.b1000} onChange={(v) => setCounts((p) => ({ ...p, b1000: v }))} />
          <FieldInput label="500 DZD notes" type="number" min={0} value={counts.b500} onChange={(v) => setCounts((p) => ({ ...p, b500: v }))} />
          <FieldInput label="Coins / Other (DZD)" type="number" min={0} value={counts.coins} onChange={(v) => setCounts((p) => ({ ...p, coins: v }))} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-[13px] tabular-nums">
            Counted total: <strong>{formatDzd(totalCounted)}</strong>
            {revealed && (
              <>
                {' · '}Variance:{' '}
                <strong className={variance === 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                  {variance > 0 ? '+' : ''}{formatDzd(variance)}
                </strong>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!revealed ? (
              <ActionBtn variant="primary" onClick={() => setRevealed(true)}>
                <Lock size={13} aria-hidden="true" />
                {tr(language, 'Submit Blind Count', 'Valider le comptage', 'تأكيد الجرد')}
              </ActionBtn>
            ) : (
              <>
                <input
                  value={varianceNote}
                  onChange={(e) => setVarianceNote(e.target.value)}
                  placeholder="Variance reason..."
                  className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12px]"
                />
                <input
                  type="password"
                  value={supervisorPin}
                  onChange={(e) => setSupervisorPin(e.target.value)}
                  placeholder="PIN (1234)"
                  className="w-24 h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12px]"
                />
                <ActionBtn
                  variant="primary"
                  onClick={() => {
                    if (variance !== 0 && supervisorPin !== '1234') {
                      onNotify('Second-person PIN required (demo: 1234)', 'error');
                      return;
                    }
                    setLog((p) => [`Closed · Counted ${formatDzd(totalCounted)} · Var ${formatDzd(variance)} · ${varianceNote || 'OK'}`, ...p.slice(0, 2)]);
                    onNotify('Blind closure signed off', 'success');
                    setRevealed(false);
                    setCounts({ b2000: '0', b1000: '0', b500: '0', coins: '0' });
                    setSupervisorPin('');
                    setVarianceNote('');
                  }}
                >
                  <CheckCircle2 size={13} aria-hidden="true" />
                  Sign Off
                </ActionBtn>
              </>
            )}
          </div>
        </div>

        {log.length > 0 && (
          <div className="text-[12px] text-[var(--ink)]/70 tabular-nums pt-1">
            {log.map((entry, idx) => <div key={idx}>{entry}</div>)}
          </div>
        )}
      </SectionBlock>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Maker-Checker Approval Rules', 'Règles à double validation', 'قواعد الاعتماد المزدوج')}>
          {[
            { k: 'voidApproval' as const, label: 'Require manager PIN for receipt voids & returns' },
            { k: 'poTwoPerson' as const, label: 'Separate PO creation from goods-receiving count' },
            { k: 'refundPin' as const, label: 'Require owner approval for refunds > 5,000 DZD' },
          ].map((rule) => (
            <label key={rule.k} className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input
                type="checkbox"
                checked={makerChecker[rule.k]}
                onChange={(e) => setMakerChecker((p) => ({ ...p, [rule.k]: e.target.checked }))}
              />
              <span>{rule.label}</span>
            </label>
          ))}
        </SectionBlock>

        <SectionBlock title={tr(language, 'Rotating Cycle-Count Calendar', 'Calendrier d’inventaire tournant', 'جدول الجرد الدوري')}>
          <div className="grid grid-cols-2 gap-2 text-[12px]">
            <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2"><strong>Week 1:</strong> Top 15 high-value SKUs</div>
            <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2"><strong>Week 2:</strong> Fast consumables</div>
            <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2"><strong>Week 3:</strong> Damaged / return bin</div>
            <div className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2"><strong>Week 4:</strong> Slow &amp; dead stock</div>
          </div>
        </SectionBlock>
      </div>
    </>
  );
};

// ── 13. NEGOTIATE ──────────────────────────────────────────────────────────
export const NegotiateWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onOpenPrint }) => {
  const oldestReview = dataset.suppliers.reduce((m, s) => Math.max(m, s.daysSinceReview), 0);
  const soonestRenewal = dataset.suppliers.reduce((m, s) => Math.min(m, s.contractRenewalDays), 999);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Oldest Term Review', 'Revue la plus ancienne', 'أقدم مراجعة شروط')} value={`${oldestReview}d`} tone={oldestReview > 180 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Avg DPO vs DSO', 'DPO moy. vs DSO', 'متوسط الدفع مقابل التحصيل')} value={`${dataset.summary.dpoDays}d / ${dataset.summary.dsoDays}d`} />
        <KpiMetric label={tr(language, 'Next Renewal Countdown', 'Prochain renouvellement', 'تجديد العقد القادم')} value={soonestRenewal < 999 ? `${soonestRenewal}d` : '—'} tone={soonestRenewal < 60 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Backup Coverage', 'Fournisseurs doublés', 'تغطية البدائل')} value={`${dataset.suppliers.filter((s) => s.hasAlternative).length}/${dataset.suppliers.length}`} />
      </KpiStrip>

      {dataset.suppliers.length === 0 ? (
        <EmptyDataNotice language={language} label="suppliers" />
      ) : (
        <SectionBlock title={tr(language, 'Supplier Terms & 1-Click Negotiation Brief', 'Conditions fournisseurs & fiche négo', 'شروط الموردين وملخص التفاوض')}>
          <div className="flex flex-col gap-2">
            {dataset.suppliers.map((sup) => (
              <div key={sup.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/60 pb-2 text-[12.5px]">
                <div>
                  <span className="font-semibold text-[var(--ink)]">{sup.name}</span>
                  <div className="text-[11.5px] text-[var(--ink)]/60 tabular-nums">
                    Spend {formatDzd(sup.annualSpendDzd)}/yr · DPO {sup.paymentDaysDpo}d · On-time {sup.onTimePct}% · Drift +{sup.priceDriftPct}%
                  </div>
                </div>
                <ActionBtn
                  onClick={() =>
                    onOpenPrint(`Negotiation Brief — ${sup.name}`, [
                      {
                        heading: '12-Month Leverage Data',
                        lines: [
                          `Annual spend: ${formatDzd(sup.annualSpendDzd)}`,
                          `On-time delivery rate: ${sup.onTimePct}%`,
                          `Price increase drift: +${sup.priceDriftPct}%`,
                          `Alternative ready: ${sup.hasAlternative ? 'Yes' : 'Find backup before meeting'}`,
                        ],
                      },
                      {
                        heading: 'Target Checklist',
                        lines: [
                          `Push DPO from ${sup.paymentDaysDpo}d → ${sup.paymentDaysDpo + 15}d`,
                          'Add 6-month price-lock clause',
                          'Confirm return credit for defective/expired lots',
                        ],
                      },
                    ])
                  }
                >
                  <Printer size={13} aria-hidden="true" />
                  Brief
                </ActionBtn>
              </div>
            ))}
          </div>
        </SectionBlock>
      )}

      <SectionBlock title={tr(language, 'Standard Payment-Terms Checklist', 'Conditions de paiement standard', 'قائمة شروط الدفع القياسية')}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12px]">
          <label className="inline-flex items-center gap-2"><input type="checkbox" defaultChecked /> Net 30/45d target DPO</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" defaultChecked /> 6-month price-lock notice</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" /> Written credit for defective lots</label>
        </div>
      </SectionBlock>
    </>
  );
};

// ── 14. FUND ───────────────────────────────────────────────────────────────
export const FundWidget: React.FC<SharedWidgetProps> = ({ dataset, language }) => {
  const [capexCost, setCapexCost] = useState('1800000');
  const [monthlyLift, setMonthlyLift] = useState('165000');
  const [monthlyLoan, setMonthlyLoan] = useState('95000');
  const [purpose, setPurpose] = useState<'asset' | 'gap'>('asset');
  const [docs, setDocs] = useState({ rc: true, nif: true, g50: true, financials: false, businessPlan: false });

  const c = Number(capexCost) || 0;
  const lift = Math.max(1, Number(monthlyLift) || 1);
  const paybackMo = c / lift;
  const dscr = (Number(monthlyLoan) || 1) > 0 ? lift / (Number(monthlyLoan) || 1) : 0;
  const wcFor20 = Math.round(dataset.summary.receivablesDzd * 0.2 + dataset.summary.monthlyFixedCostsDzd * 0.15);
  const readyPct = (Object.values(docs).filter(Boolean).length / 5) * 100;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Working Cap (+20% Growth)', 'BFR (+20% croissance)', 'رأس المال لنمو +20%')} value={formatDzd(wcFor20)} />
        <KpiMetric label={tr(language, 'CapEx Payback', 'Retour sur actif', 'فترة استرداد الأصل')} value={`${paybackMo.toFixed(1)} mo`} tone={paybackMo <= 18 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'DSCR Ratio', 'Couverture dette (DSCR)', 'تغطية القرض')} value={`${dscr.toFixed(2)}x`} tone={dscr >= 1.3 ? 'good' : 'bad'} />
        <KpiMetric label={tr(language, 'Dossier Readiness', 'Dossier financement', 'جاهزية الملف')} value={formatPct(readyPct)} />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Growth vs. Gap Funding Check', 'Investissement rentable vs combler un trou', 'تمويل نمو أم سد عجز')}>
          <div className="grid grid-cols-3 gap-2">
            <FieldInput label="Asset Cost" type="number" value={capexCost} onChange={setCapexCost} />
            <FieldInput label="Net Lift / mo" type="number" value={monthlyLift} onChange={setMonthlyLift} />
            <FieldInput label="Loan Pmt / mo" type="number" value={monthlyLoan} onChange={setMonthlyLoan} />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPurpose('asset')}
              className={`px-3 py-1.5 rounded-[7px] text-[12px] cursor-pointer border ${purpose === 'asset' ? 'bg-[#16A34A] text-white border-transparent' : 'border-[var(--ax-bdr,var(--line))]'}`}
            >
              Buying Revenue Asset
            </button>
            <button
              type="button"
              onClick={() => setPurpose('gap')}
              className={`px-3 py-1.5 rounded-[7px] text-[12px] cursor-pointer border ${purpose === 'gap' ? 'bg-[#DC2626] text-white border-transparent' : 'border-[var(--ax-bdr,var(--line))]'}`}
            >
              Covering Cash Gap
            </button>
          </div>
          <div className={`text-[12.5px] ${purpose === 'gap' ? 'text-[#DC2626]' : 'text-[#16A34A]'}`}>
            {purpose === 'gap'
              ? 'Warning: Borrowing to cover operating losses compounds debt. Fix Diagnose/Collect first.'
              : paybackMo <= 18
              ? 'Sound asset case — payback under 18 months.'
              : 'Long payback — compare supplier credit or leasing before bank loan.'}
          </div>
        </SectionBlock>

        <SectionBlock title={tr(language, 'Algeria Funding Readiness (NESDA / ANGEM / CNAC / Bank)', 'Checklist financement Algérie', 'قائمة جاهزية التمويل')}>
          <div className="grid grid-cols-1 gap-1.5 text-[12.5px]">
            {[
              { k: 'rc' as const, label: 'Registre de Commerce (RC) updated' },
              { k: 'nif' as const, label: 'NIF / NIS / Article d’imposition' },
              { k: 'g50' as const, label: 'Last 6 G50 declarations filed' },
              { k: 'financials' as const, label: 'CPA-signed balance sheet (2 yrs)' },
              { k: 'businessPlan' as const, label: '12-week cash forecast & payback sheet' },
            ].map((item) => (
              <label key={item.k} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={docs[item.k]}
                  onChange={(e) => setDocs((p) => ({ ...p, [item.k]: e.target.checked }))}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
          <MiniProgressBar pct={readyPct} tone={readyPct >= 80 ? 'good' : 'warn'} />
        </SectionBlock>
      </div>
    </>
  );
};
