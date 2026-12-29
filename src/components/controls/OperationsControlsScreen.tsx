import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  PhoneCall,
  Bell,
  Clock,
  TrendingUp,
  UserMinus,
  Truck,
  FileCheck2,
  Database,
  RotateCcw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  getGlobalState,
  selectCurrentBusinessFromState,
  showToastAction,
  useAtriumSelector,
} from '../../services/store';
import { useIsReadOnlyAuditor } from '../../hooks/useIsReadOnlyAuditor';
import type {
  CatalogPriceItem,
  ControlsStoreState,
  ControlsTabId,
  SupportedLang,
} from './types';
import {
  buildSampleControlsState,
  createEmptyControlsState,
  loadControlsState,
  saveControlsState,
} from './controlsStorage';
import {
  evaluateWave2Anomalies,
  evaluateLeadSlaStatus,
  runFiscalPreFlightValidation,
  type FiscalAuditInput,
  type LiveAnomalyMetricsInput,
} from './controlsEngine';
import {
  ControlsBadge,
  ControlsBanner,
  ControlsBtn,
  ControlsCard,
  ControlsStat,
  formatDzd,
  tr,
} from './controlsPrimitives';
import { PosExceptionControlsPanel } from './panels/PosExceptionControlsPanel';
import { CodRiskGatePanel } from './panels/CodRiskGatePanel';
import { AnomalyDigestPanel } from './panels/AnomalyDigestPanel';
import { SalesSlaQuoteExpiryPanel } from './panels/SalesSlaQuoteExpiryPanel';
import { BulkPriceAdjustmentPanel } from './panels/BulkPriceAdjustmentPanel';
import { EmployeeOffboardingPanel } from './panels/EmployeeOffboardingPanel';
import { CourierReconciliationPanel } from './panels/CourierReconciliationPanel';
import { FiscalPreFlightPanel } from './panels/FiscalPreFlightPanel';

const TABS: Array<{
  id: ControlsTabId;
  code?: string;
  labelEn: string;
  labelFr: string;
  labelAr: string;
  descEn: string;
  descFr: string;
  descAr: string;
  verb: string;
  icon: React.FC<{ size?: number; className?: string }>;
}> = [
  {
    id: 'overview',
    labelEn: 'Overview',
    labelFr: 'Vue globale',
    labelAr: 'نظرة عامة',
    descEn: 'Summary of all 8 active guardrails.',
    descFr: 'Synthèse des 8 garde-fous actifs.',
    descAr: 'ملخص جميع الضوابط النشطة.',
    verb: 'All',
    icon: ShieldCheck,
  },
  {
    id: 'pos_exceptions',
    code: 'W2-1',
    labelEn: 'POS Exceptions',
    labelFr: 'Exceptions Caisse',
    labelAr: 'استثناءات الصندوق',
    descEn: 'Role discount caps, void locks & collusion matrix.',
    descFr: 'Plafonds remises, annulations & matrice collusion.',
    descAr: 'سقوف الخصم وقفل الإلغاء ومراقبة التجاوزات.',
    verb: 'Guard',
    icon: ShieldAlert,
  },
  {
    id: 'cod_gate',
    code: 'W2-2',
    labelEn: 'COD Risk Gate',
    labelFr: 'Filtre COD',
    labelAr: 'فلتر COD',
    descEn: 'Tenant-only refusal history & deposit/block gate.',
    descFr: 'Historique interne des refus & blocage acompte.',
    descAr: 'سجل الرفض الداخلي وطلب العربون أو الحظر.',
    verb: 'Ship',
    icon: PhoneCall,
  },
  {
    id: 'anomaly_rules',
    code: 'W2-3',
    labelEn: 'Anomaly Digest',
    labelFr: 'Alertes & Digest',
    labelAr: 'التنبيهات والملخص',
    descEn: '8 editable alert thresholds + quiet-hours digest.',
    descFr: '8 seuils d’alerte + digest heures calmes.',
    descAr: '8 عتبات تنبيه قابلة للتخصيص مع ساعات هدوء.',
    verb: 'Connect / Anticipate',
    icon: Bell,
  },
  {
    id: 'sales_sla',
    code: 'W2-4',
    labelEn: 'Lead SLA & Quotes',
    labelFr: 'SLA Leads & Devis',
    labelAr: 'سرعة الرد والعروض',
    descEn: 'Response countdown, auto-reassign & expiry lock.',
    descFr: 'Compte à rebours SLA, réassignation & verrou devis.',
    descAr: 'عداد الاستجابة وإعادة الإسناد وقفل العروض.',
    verb: 'Win',
    icon: Clock,
  },
  {
    id: 'bulk_pricing',
    code: 'W2-5',
    labelEn: 'Bulk Pricing',
    labelFr: 'Révision Prix',
    labelAr: 'تعديل الأسعار',
    descEn: 'Inflation adjustment wizard + immutable price log.',
    descFr: 'Révision tarifaire en masse + journal immuable.',
    descAr: 'تعديل الأسعار الجماعي وسجل التغييرات الدائم.',
    verb: 'Price',
    icon: TrendingUp,
  },
  {
    id: 'offboarding',
    code: 'W2-6',
    labelEn: 'Offboarding',
    labelFr: 'Sortie Équipe',
    labelAr: 'إنهاء الخدمة',
    descEn: 'Atomic access revoke, handover & payout lock.',
    descFr: 'Révocation accès, passation & blocage solde final.',
    descAr: 'إلغاء الصلاحيات وتسليم العهد وقفل الصرف.',
    verb: 'Hire / Protect',
    icon: UserMinus,
  },
  {
    id: 'courier_recon',
    code: 'W2-7',
    labelEn: 'Courier Recon',
    labelFr: 'Recouvrement COD',
    labelAr: 'مطابقة التوصيل',
    descEn: 'Yalidine / ZR CSV match + CCP Clé 97 verify.',
    descFr: 'Rapprochement CSV Yalidine/ZR + CCP Clé 97.',
    descAr: 'مطابقة كشوف التوصيل مع فحص CCP 97.',
    verb: 'Ship / Collect',
    icon: Truck,
  },
  {
    id: 'fiscal_preflight',
    code: 'W2-10',
    labelEn: 'Fiscal Check',
    labelFr: 'Contrôle Fiscal',
    labelAr: 'الفحص الجبائي',
    descEn: 'G50 / CNAS / CASNOS / DAS pre-flight validator.',
    descFr: 'Validateur pré-dépôt G50 / CNAS / CASNOS / DAS.',
    descAr: 'مدقق ما قبل إيداع G50 / CNAS / CASNOS.',
    verb: 'Formalise',
    icon: FileCheck2,
  },
];

function safeNum(val: unknown): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

export const OperationsControlsScreen: React.FC = () => {
  const languageRaw = useAtriumSelector((s) => s.language);
  const currentBusiness = useAtriumSelector(selectCurrentBusinessFromState);
  const currentUser = useAtriumSelector((s) => s.currentUser);
  const isReadOnly = useIsReadOnlyAuditor();

  const lang: SupportedLang =
    languageRaw === 'ar' ? 'ar' : languageRaw === 'fr' ? 'fr' : 'en';
  const businessId = currentBusiness?.id || 'default';
  const actorName = currentUser?.fullName || tr(lang, 'Owner', 'Dirigeant', 'المالك');

  const [activeTab, setActiveTab] = useState<ControlsTabId>('overview');
  const [state, setState] = useState<ControlsStoreState>(() => loadControlsState(businessId));

  useEffect(() => {
    setState(loadControlsState(businessId));
  }, [businessId]);

  const updateState = useCallback(
    (updater: (prev: ControlsStoreState) => ControlsStoreState) => {
      setState((prev) => {
        const next = updater(prev);
        saveControlsState(businessId, next);
        return next;
      });
    },
    [businessId]
  );

  const notify = useCallback((msg: string, tone: 'success' | 'info' | 'warning' = 'info') => {
    showToastAction(msg, tone);
  }, []);

  // Safely read live store snapshot across all 16 Atrium categories
  const liveSnapshot = useMemo(() => {
    const raw = getGlobalState() as Record<string, any>;
    const bizId = currentBusiness?.id || raw.currentBusinessId || '';
    const branches: any[] = Array.isArray(raw.branches)
      ? raw.branches.filter((b) => !bizId || b.businessId === bizId)
      : [];
    const products: any[] = Array.isArray(raw.products)
      ? raw.products.filter((p) => !bizId || p.businessId === bizId)
      : [];
    const staff: any[] = Array.isArray(raw.staff)
      ? raw.staff.filter((st) => !bizId || st.businessId === bizId)
      : [];
    const unifiedDocs: any[] = Array.isArray(raw.unifiedDocuments)
      ? raw.unifiedDocuments.filter((d) => !bizId || d.businessId === bizId)
      : [];
    const sales: any[] = Array.isArray(raw.sales)
      ? raw.sales.filter((s) => !bizId || s.businessId === bizId)
      : [];
    const members: any[] = Array.isArray(raw.members)
      ? raw.members.filter((m) => !bizId || m.businessId === bizId)
      : [];

    const branchPausedCount = branches.filter((b) => b.operationalStatus === 'paused').length;
    const lowStockCount = products.filter(
      (p) => safeNum(p.stockQuantity) <= safeNum(p.reorderLevel ?? 5)
    ).length;
    const overdue60dInvoices = unifiedDocs.filter(
      (d) =>
        !d.deletedAt &&
        safeNum(d.balanceDueCentimes) > 0 &&
        Date.now() - Date.parse(d.dueDate || d.createdAt || '') > 60 * 86_400_000
    ).length;

    const totalSalesDzd = sales.reduce(
      (s, x) => s + safeNum(x.total ?? x.amount ?? x.totalAmount),
      0
    );
    const totalDiscountDzd = sales.reduce(
      (s, x) => s + safeNum(x.discount ?? x.discountAmount),
      0
    );
    const dailyDiscountPct =
      totalSalesDzd > 0 ? Math.min(100, (totalDiscountDzd / totalSalesDzd) * 100) : 0;

    const silentVipCount = members.filter(
      (m) => m.status === 'Expired' && safeNum(m.totalSpent ?? m.lifetimeSpend) > 50000
    ).length;

    const liveMetrics: LiveAnomalyMetricsInput = {
      branchPausedCount,
      lowStockCount,
      overdue60dInvoices,
      cashVarianceDzd: 0,
      dailyDiscountPct,
      codReturnRatePct:
        state.codRefusals.length > 0
          ? Math.round(
              (state.codRefusals.reduce((s, r) => s + r.refusedOrders, 0) /
                Math.max(
                  1,
                  state.codRefusals.reduce((s, r) => s + r.totalOrders, 0)
                )) *
                100
            )
          : 0,
      silentVipCount,
      maxVipSilenceDays: silentVipCount > 0 ? 60 : 0,
      cashRunwayMonths: null,
    };

    const catalogItems: CatalogPriceItem[] =
      products.length > 0
        ? products.slice(0, 40).map((p, idx) => ({
            id: String(p.id || `prod_${idx}`),
            sku: String(p.sku || p.barcode || `SKU-${idx + 1}`),
            name: String(p.name || p.title || `Item ${idx + 1}`),
            category: String(p.category || 'General'),
            unitCostDzd: Math.max(
              0,
              safeNum(p.costPrice ?? p.purchasePrice ?? safeNum(p.price) * 0.65)
            ),
            currentPriceDzd: Math.max(0, safeNum(p.price ?? p.salePrice ?? p.unitPrice)),
          }))
        : state.sampleDataActive
        ? [
            { id: 'smp_1', sku: 'ATR-101', name: 'Pack Standard Pro', category: 'Core', unitCostDzd: 1900, currentPriceDzd: 3200 },
            { id: 'smp_2', sku: 'ATR-102', name: 'Service Express', category: 'Services', unitCostDzd: 1100, currentPriceDzd: 2100 },
            { id: 'smp_3', sku: 'ATR-103', name: 'Coffret Premium', category: 'Core', unitCostDzd: 4800, currentPriceDzd: 6900 },
            { id: 'smp_4', sku: 'ATR-104', name: 'Accessoire Atelier', category: 'Parts', unitCostDzd: 700, currentPriceDzd: 1200 },
          ]
        : [];

    const staffNames = staff
      .map((st) => String(st.fullName || st.name || '').trim())
      .filter(Boolean);

    const fiscal = (currentBusiness as any)?.fiscalProfile || {};
    const fiscalInput: FiscalAuditInput = {
      businessName: currentBusiness?.name || tr(lang, 'Active Workspace', 'Espace actif', 'مساحة العمل'),
      nif: fiscal.nif || undefined,
      nis: fiscal.nis || undefined,
      rc: fiscal.rc || undefined,
      ai: fiscal.ai || undefined,
      ccpAccount: fiscal.ccpAccount || undefined,
      ccpKey: fiscal.ccpKey || undefined,
      invoiceNumbers: unifiedDocs
        .filter((d) => !d.deletedAt && d.documentNumber)
        .map((d) => String(d.documentNumber)),
      supplierBillRefs: unifiedDocs
        .filter((d) => !d.deletedAt && d.type === 'supplier_invoice' && d.reference)
        .map((d) => String(d.reference)),
      staffMissingNssNames: staff
        .filter((st) => st.status !== 'Inactive' && !st.nss && !st.cnasNumber)
        .map((st) => String(st.fullName || st.name || 'Staff')),
      uninvoicedCompletedSales: sales.filter((s) => !s.invoiceId && !s.invoiced).length,
    };

    return { liveMetrics, catalogItems, staffNames, fiscalInput };
  }, [currentBusiness, lang, state.codRefusals, state.sampleDataActive]);

  const summary = useMemo(() => {
    const firedAlerts = evaluateWave2Anomalies(
      state.anomalyRules,
      liveSnapshot.liveMetrics,
      lang
    );
    const fiscalChecks = runFiscalPreFlightValidation(liveSnapshot.fiscalInput);
    const fiscalBlockers = fiscalChecks.filter((c) => c.severity === 'blocker').length;
    const unreviewedExc = state.posExceptions.filter((e) => !e.reviewed).length;
    const slaBreaches = state.leadSlaRecords.filter(
      (l) => evaluateLeadSlaStatus(l, state.leadSlaSettings).status === 'breached_reassign'
    ).length;
    const latestRecon = state.courierBatches[0] || null;
    return {
      firedAlertsCount: firedAlerts.length,
      fiscalBlockers,
      unreviewedExc,
      slaBreaches,
      codBlocked: state.codRefusals.filter((r) => r.manualBlock).length,
      offboardingOpen: state.offboardingSessions.filter((s) => s.status === 'in_progress').length,
      reconDelta: latestRecon ? latestRecon.totalDeltaDzd : 0,
      hasRecon: Boolean(latestRecon),
    };
  }, [state, liveSnapshot, lang]);

  const handleLoadSample = () => {
    if (isReadOnly) return;
    updateState((prev) => buildSampleControlsState(prev));
    notify(
      tr(
        lang,
        'Sample records loaded for preview — clear anytime.',
        'Données de démonstration chargées — effaçables à tout moment.',
        'تم تحميل بيانات تجريبية للمعاينة.'
      ),
      'info'
    );
  };

  const handleReset = () => {
    if (isReadOnly) return;
    const empty = createEmptyControlsState();
    saveControlsState(businessId, empty);
    setState(empty);
    notify(
      tr(lang, 'Reset to clean workspace defaults.', 'Réinitialisé aux valeurs par défaut.', 'تمت إعادة الضبط.'),
      'info'
    );
  };

  return (
    <div
      className="w-full max-w-[1320px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Production Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[var(--ink)]">
              {tr(lang, 'Controls & Risk Center', 'Centre Contrôles & Risques', 'مركز الرقابة والمخاطر')}
            </h1>
            {state.sampleDataActive && (
              <ControlsBadge tone="warn">
                {tr(lang, 'Sample Data Active', 'Données démo actives', 'بيانات تجريبية نشطة')}
              </ControlsBadge>
            )}
            {isReadOnly && (
              <ControlsBadge tone="neutral">
                <Lock size={11} />
                {tr(lang, 'Read-only auditor', 'Lecture seule', 'قراءة فقط')}
              </ControlsBadge>
            )}
          </div>
          <p className="text-[13.5px] text-[var(--ink2)] mt-1 max-w-2xl leading-relaxed">
            {tr(
              lang,
              'Live operational enforcement across cash controls, COD fraud gates, anomaly digests, sales SLAs, bulk pricing, offboarding, courier settlement matching, and fiscal pre-flight checks.',
              'Contrôles opérationnels actifs : caisse, filtre COD, alertes anomalies, SLA ventes, révision prix, départ équipe, rapprochement transporteurs et contrôle fiscal.',
              'ضوابط تشغيلية فعلية: استثناءات الصندوق، فلتر المرتجعات، تنبيهات الانحرافات، سرعة الرد، تعديل الأسعار، إنهاء الخدمة، مطابقة التوصيل، والفحص الجبائي.'
            )}
          </p>
        </div>

        {!isReadOnly && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!state.sampleDataActive ? (
              <ControlsBtn onClick={handleLoadSample}>
                <Database size={14} />
                {tr(lang, 'Load Sample Records', 'Charger données test', 'تحميل بيانات تجريبية')}
              </ControlsBtn>
            ) : (
              <ControlsBtn onClick={handleReset}>
                <RotateCcw size={14} />
                {tr(lang, 'Clear Sample Data', 'Effacer démo', 'مسح التجريبي')}
              </ControlsBtn>
            )}
          </div>
        )}
      </header>

      {isReadOnly && (
        <ControlsBanner tone="info">
          {tr(
            lang,
            'You are viewing Controls & Risk in read-only auditor mode. Configuration edits and overrides are disabled.',
            'Vous consultez ce module en lecture seule (auditeur). Les modifications sont désactivées.',
            'أنت تشاهد هذه الشاشة بوضع القراءة فقط.'
          )}
        </ControlsBanner>
      )}

      {/* Clean Single-Row Scrollable Tab Bar */}
      <nav
        aria-label={tr(lang, 'Controls sections', 'Sections contrôles', 'أقسام الرقابة')}
        className="flex gap-1.5 overflow-x-auto pb-1 border-b border-[var(--bd)]"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-[12.5px] font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--ink)] text-[var(--ink)] bg-[var(--sf)]'
                  : 'border-transparent text-[var(--ink2)] hover:text-[var(--ink)] hover:bg-[var(--bg)]'
              }`}
            >
              <Icon size={14} />
              {tr(lang, tab.labelEn, tab.labelFr, tab.labelAr)}
            </button>
          );
        })}
      </nav>

      {/* Panel Content */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ControlsStat
              label={tr(lang, 'Unreviewed POS Exceptions', 'Exceptions caisse', 'استثناءات الصندوق')}
              value={String(summary.unreviewedExc)}
              tone={summary.unreviewedExc > 0 ? 'warn' : 'ok'}
            />
            <ControlsStat
              label={tr(lang, 'Live Anomaly Alerts', 'Alertes anomalies', 'تنبيهات نشطة')}
              value={String(summary.firedAlertsCount)}
              tone={summary.firedAlertsCount > 0 ? 'bad' : 'ok'}
            />
            <ControlsStat
              label={tr(lang, 'Open SLA Breaches', 'SLA dépassés', 'تجاوزات الرد')}
              value={String(summary.slaBreaches)}
              tone={summary.slaBreaches > 0 ? 'bad' : 'ok'}
            />
            <ControlsStat
              label={tr(lang, 'Fiscal Blockers', 'Bloquants fiscaux', 'عوائق جبائية')}
              value={String(summary.fiscalBlockers)}
              tone={summary.fiscalBlockers > 0 ? 'bad' : 'ok'}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {TABS.filter((t) => t.id !== 'overview').map((tab) => {
              const Icon = tab.icon;
              let metricLabel = '';
              let tone: 'ok' | 'warn' | 'bad' | 'neutral' = 'neutral';
              if (tab.id === 'pos_exceptions') {
                metricLabel = `${summary.unreviewedExc} ${tr(lang, 'open', 'à revoir', 'مفتوح')}`;
                tone = summary.unreviewedExc > 0 ? 'warn' : 'ok';
              } else if (tab.id === 'cod_gate') {
                metricLabel = `${state.codRefusals.length} ${tr(lang, 'tracked', 'suivis', 'مرصود')}`;
                tone = summary.codBlocked > 0 ? 'bad' : 'neutral';
              } else if (tab.id === 'anomaly_rules') {
                metricLabel = `${summary.firedAlertsCount} ${tr(lang, 'active', 'actives', 'نشط')}`;
                tone = summary.firedAlertsCount > 0 ? 'bad' : 'ok';
              } else if (tab.id === 'sales_sla') {
                metricLabel = `${summary.slaBreaches} ${tr(lang, 'breached', 'dépassés', 'متجاوز')}`;
                tone = summary.slaBreaches > 0 ? 'bad' : 'ok';
              } else if (tab.id === 'bulk_pricing') {
                metricLabel = `${state.priceHistory.length} ${tr(lang, 'logged', 'journalisés', 'مسجل')}`;
                tone = 'neutral';
              } else if (tab.id === 'offboarding') {
                metricLabel = `${summary.offboardingOpen} ${tr(lang, 'in progress', 'en cours', 'جاري')}`;
                tone = summary.offboardingOpen > 0 ? 'warn' : 'ok';
              } else if (tab.id === 'courier_recon') {
                metricLabel = summary.hasRecon
                  ? formatDzd(summary.reconDelta)
                  : tr(lang, 'Ready for CSV', 'Prêt pour CSV', 'جاهز لـ CSV');
                tone = summary.hasRecon && summary.reconDelta < 0 ? 'bad' : 'neutral';
              } else if (tab.id === 'fiscal_preflight') {
                metricLabel = `${summary.fiscalBlockers} ${tr(lang, 'blockers', 'bloquants', 'عوائق')}`;
                tone = summary.fiscalBlockers > 0 ? 'bad' : 'ok';
              }

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="group text-left rtl:text-right rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-4 hover:border-[var(--ink)] transition-colors cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="w-8 h-8 rounded-lg border border-[var(--bd)] bg-[var(--bg)] flex items-center justify-center text-[var(--ink)]">
                        <Icon size={16} />
                      </span>
                      <ControlsBadge tone={tone}>{metricLabel}</ControlsBadge>
                    </div>
                    <h3 className="text-[14px] font-semibold text-[var(--ink)]">
                      {tr(lang, tab.labelEn, tab.labelFr, tab.labelAr)}
                    </h3>
                    <p className="text-[12px] text-[var(--ink2)] mt-1 leading-relaxed">
                      {tr(lang, tab.descEn, tab.descFr, tab.descAr)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--bd)] text-[11.5px] font-medium text-[var(--ink2)] group-hover:text-[var(--ink)]">
                    <span>{tab.code} · {tab.verb}</span>
                    <ArrowRight size={13} className="rtl:rotate-180" />
                  </div>
                </button>
              );
            })}
          </div>

          <ControlsCard
            title={tr(lang, 'Production Readiness Note', 'Note de mise en production', 'جاهزية التشغيل الفعلي')}
            subtitle={tr(
              lang,
              'All 8 controls live in production navigation across all 16 business categories, persist per workspace, reuse Atrium CCP Clé 97 and Quiet Hours engines, and enforce read-only auditor protection. Connect server-side Supabase tables to sync settings across multiple devices.',
              'Les 8 contrôles sont actifs dans la navigation principale pour les 16 catégories, persistent par espace et réutilisent les moteurs CCP Clé 97 et heures calmes. Connectez les tables Supabase pour la synchronisation multi-appareils.',
              'جميع الضوابط الثمانية تعمل ضمن التنقل الرئيسي لكل الفئات وتُحفظ لكل مساحة عمل، مع إعادة استخدام فحص CCP 97 وساعات الهدوء.'
            )}
          >
            <div className="flex flex-wrap gap-2 text-[11.5px]">
              <ControlsBadge tone="ok">EN / FR / AR + RTL</ControlsBadge>
              <ControlsBadge tone="ok">Tenant-scoped persistence</ControlsBadge>
              <ControlsBadge tone="ok">CCP Clé 97 reused</ControlsBadge>
              <ControlsBadge tone="ok">Quiet-hours reused</ControlsBadge>
              <ControlsBadge tone="ok">Auditor read-only guard</ControlsBadge>
            </div>
          </ControlsCard>
        </div>
      )}

      {activeTab === 'pos_exceptions' && (
        <PosExceptionControlsPanel
          lang={lang}
          state={state}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'cod_gate' && (
        <CodRiskGatePanel
          lang={lang}
          state={state}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'anomaly_rules' && (
        <AnomalyDigestPanel
          lang={lang}
          state={state}
          liveMetrics={liveSnapshot.liveMetrics}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'sales_sla' && (
        <SalesSlaQuoteExpiryPanel
          lang={lang}
          state={state}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'bulk_pricing' && (
        <BulkPriceAdjustmentPanel
          lang={lang}
          state={state}
          catalogItems={liveSnapshot.catalogItems}
          actorName={actorName}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'offboarding' && (
        <EmployeeOffboardingPanel
          lang={lang}
          state={state}
          staffNames={liveSnapshot.staffNames}
          actorName={actorName}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'courier_recon' && (
        <CourierReconciliationPanel
          lang={lang}
          state={state}
          readOnly={isReadOnly}
          onUpdate={updateState}
          onNotify={notify}
        />
      )}

      {activeTab === 'fiscal_preflight' && (
        <FiscalPreFlightPanel
          lang={lang}
          auditInput={liveSnapshot.fiscalInput}
          onNotify={notify}
        />
      )}
    </div>
  );
};

export default OperationsControlsScreen;
