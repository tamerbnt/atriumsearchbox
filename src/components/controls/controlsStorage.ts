import type {
  AnomalyRuleConfig,
  ControlsStoreState,
} from './types';
import { buildDefaultOffboardingChecklist } from './controlsEngine';

const STORAGE_PREFIX = 'atrium_wave2_controls_v1:';

export const DEFAULT_ANOMALY_RULES: AnomalyRuleConfig[] = [
  {
    id: 'rule_branch_paused',
    code: 'branch_paused',
    titleEn: 'Branch paused unexpectedly',
    titleFr: 'Succursale mise en pause',
    titleAr: 'فرع متوقف مؤقتًا',
    unit: 'flag',
    threshold: 1,
    severity: 'warning',
    enabled: true,
    channels: ['in_app'],
  },
  {
    id: 'rule_low_stock',
    code: 'low_stock_items',
    titleEn: 'Low-stock SKUs hitting reorder floor',
    titleFr: 'Articles sous le seuil de réapprovisionnement',
    titleAr: 'أصناف وصلت لحد إعادة الطلب',
    unit: 'count',
    threshold: 5,
    severity: 'critical',
    enabled: true,
    channels: ['in_app', 'email'],
  },
  {
    id: 'rule_overdue_60',
    code: 'overdue_receivables_60d',
    titleEn: 'Receivables overdue > 60 days',
    titleFr: 'Créances échues depuis +60 jours',
    titleAr: 'ديون متأخرة أكثر من 60 يومًا',
    unit: 'count',
    threshold: 1,
    severity: 'critical',
    enabled: true,
    channels: ['in_app', 'whatsapp'],
  },
  {
    id: 'rule_cash_var',
    code: 'cash_variance_dzd',
    titleEn: 'Daily cash drawer variance exceeds threshold',
    titleFr: 'Écart de caisse quotidien au-delà du seuil',
    titleAr: 'فرق صندوق يومي يتجاوز الحد',
    unit: 'dzd',
    threshold: 500,
    severity: 'critical',
    enabled: true,
    channels: ['in_app', 'whatsapp'],
  },
  {
    id: 'rule_discount_pct',
    code: 'daily_discount_pct',
    titleEn: 'Daily discount share exceeds ceiling',
    titleFr: 'Part quotidienne des remises trop élevée',
    titleAr: 'نسبة الخصومات اليومية تتجاوز السقف',
    unit: 'pct',
    threshold: 5,
    severity: 'warning',
    enabled: true,
    channels: ['in_app'],
  },
  {
    id: 'rule_cod_return',
    code: 'cod_return_spike_pct',
    titleEn: 'COD return / refusal rate spike',
    titleFr: 'Pic du taux de retour / refus COD',
    titleAr: 'ارتفاع نسبة مرتجعات الدفع عند الاستلام',
    unit: 'pct',
    threshold: 22,
    severity: 'critical',
    enabled: true,
    channels: ['in_app', 'whatsapp'],
  },
  {
    id: 'rule_vip_silence',
    code: 'vip_silence_days',
    titleEn: 'Top VIP buyer inactive',
    titleFr: 'Client VIP inactif',
    titleAr: 'توقف عميل VIP عن الشراء',
    unit: 'days',
    threshold: 45,
    severity: 'warning',
    enabled: true,
    channels: ['in_app', 'email'],
  },
  {
    id: 'rule_runway',
    code: 'cash_runway_months',
    titleEn: 'Cash runway drops below buffer',
    titleFr: 'Autonomie de trésorerie sous la réserve',
    titleAr: 'انخفاض عمر السيولة دون الاحتياطي',
    unit: 'months',
    threshold: 2,
    severity: 'critical',
    enabled: true,
    channels: ['in_app', 'email', 'whatsapp'],
  },
];

export function createEmptyControlsState(): ControlsStoreState {
  return {
    version: 1,
    posSettings: {
      enforceReasonCodes: true,
      requireManagerApprovalForPostTotalVoid: true,
      voidOutlierThresholdPct: 5,
      roleCaps: [
        {
          roleKey: 'cashier',
          roleLabel: 'Cashier / Front Desk',
          maxDiscountPct: 5,
          requirePinAbovePct: 5,
          allowPostTotalVoid: false,
          allowManualPriceEntry: false,
          allowNoSaleDrawerOpen: false,
        },
        {
          roleKey: 'sales',
          roleLabel: 'Sales / Rep',
          maxDiscountPct: 10,
          requirePinAbovePct: 10,
          allowPostTotalVoid: false,
          allowManualPriceEntry: false,
          allowNoSaleDrawerOpen: false,
        },
        {
          roleKey: 'manager',
          roleLabel: 'Branch Manager',
          maxDiscountPct: 20,
          requirePinAbovePct: 20,
          allowPostTotalVoid: true,
          allowManualPriceEntry: true,
          allowNoSaleDrawerOpen: true,
        },
      ],
      reasonCodes: [
        'Damaged packaging',
        'VIP loyalty goodwill',
        'Manager price match',
        'Bundle clearance',
        'Billing correction',
      ],
    },
    posExceptions: [],
    codSettings: {
      warnAtRefusals: 1,
      requireDepositAtRefusals: 2,
      requireStopDeskAtRatePct: 35,
      avgReturnCostDzd: 1450,
      defaultDepositPct: 30,
    },
    codRefusals: [],
    anomalyRules: DEFAULT_ANOMALY_RULES.map((r) => ({ ...r, channels: [...r.channels] })),
    digestSettings: {
      enabled: true,
      maxDailyDigests: 1,
      digestHourLocal: '08:00',
      quietHoursEnabled: true,
      quietHoursStart: '21:00',
      quietHoursEnd: '08:00',
      timezone: 'Africa/Algiers',
    },
    leadSlaSettings: {
      whatsappSlaMinutes: 2,
      webFormSlaMinutes: 5,
      afterHoursSlaMinutes: 15,
      warningAtPct: 60,
      autoReassignMinutes: 7,
      defaultQuoteValidityDays: 30,
      quoteReminderTMinus7: true,
      quoteReminderTMinus2: true,
      autoLockExpiredQuotes: true,
    },
    leadSlaRecords: [],
    quoteExpiryRecords: [],
    priceCatalogOverrides: {},
    priceHistory: [],
    priceBatches: [],
    offboardingSessions: [],
    courierOrders: [],
    courierBatches: [],
    sampleDataActive: false,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Explicit opt-in realistic sample records for empty/preview workspaces.
 * Never loaded automatically when real data exists unless the user clicks
 * "Load Sample Records" so production tenants never see phantom entries.
 */
export function buildSampleControlsState(base: ControlsStoreState): ControlsStoreState {
  const now = Date.now();
  const iso = (deltaMinutes: number) => new Date(now + deltaMinutes * 60_000).toISOString();
  const days = (d: number) => new Date(now + d * 86_400_000).toISOString();

  return {
    ...base,
    sampleDataActive: true,
    posExceptions: [
      {
        id: 'exc_1',
        occurredAt: iso(-95),
        kind: 'post_total_void',
        cashierName: 'Yacine B.',
        approverName: 'Karim M.',
        amountDzd: 6400,
        reasonCode: 'Billing correction',
        receiptRef: 'TCK-2041',
        reviewed: false,
      },
      {
        id: 'exc_2',
        occurredAt: iso(-210),
        kind: 'discount_override',
        cashierName: 'Yacine B.',
        approverName: 'Karim M.',
        amountDzd: 12000,
        discountPct: 18,
        reasonCode: 'VIP loyalty goodwill',
        receiptRef: 'TCK-2038',
        reviewed: false,
      },
      {
        id: 'exc_3',
        occurredAt: iso(-320),
        kind: 'manual_price_entry',
        cashierName: 'Yacine B.',
        approverName: 'Karim M.',
        amountDzd: 4800,
        reasonCode: 'Damaged packaging',
        receiptRef: 'TCK-2032',
        reviewed: false,
      },
      {
        id: 'exc_4',
        occurredAt: iso(-460),
        kind: 'no_sale_drawer_open',
        cashierName: 'Yacine B.',
        amountDzd: 0,
        reasonCode: 'Change swap',
        receiptRef: 'DRW-09',
        reviewed: false,
      },
      {
        id: 'exc_5',
        occurredAt: iso(-180),
        kind: 'discount_override',
        cashierName: 'Meriem K.',
        amountDzd: 3500,
        discountPct: 4,
        reasonCode: 'Bundle clearance',
        receiptRef: 'TCK-2039',
        reviewed: true,
      },
    ],
    codRefusals: [
      {
        id: 'cod_1',
        normalizedPhone: '0550112233',
        displayPhone: '0550 11 22 33',
        customerName: 'Samir H.',
        wilaya: '16 - Alger',
        totalOrders: 4,
        refusedOrders: 3,
        lastRefusalAt: days(-4),
        lastReason: 'Phone unreachable at doorstep',
        manualBlock: false,
      },
      {
        id: 'cod_2',
        normalizedPhone: '0771445566',
        displayPhone: '0771 44 55 66',
        customerName: 'Lina D.',
        wilaya: '31 - Oran',
        totalOrders: 3,
        refusedOrders: 1,
        lastRefusalAt: days(-11),
        lastReason: 'Changed mind before delivery',
        manualBlock: false,
      },
      {
        id: 'cod_3',
        normalizedPhone: '0662889900',
        displayPhone: '0662 88 99 00',
        customerName: 'Nassim R.',
        wilaya: '19 - Sétif',
        totalOrders: 2,
        refusedOrders: 2,
        lastRefusalAt: days(-2),
        lastReason: 'Fake address / unreachable',
        manualBlock: true,
        manualBlockReason: '2 confirmed fake addresses',
      },
    ],
    leadSlaRecords: [
      {
        id: 'sla_1',
        leadName: 'SARL Atlas Distribution',
        channel: 'whatsapp',
        assignedRep: 'Riad T.',
        backupRep: 'Sofia A.',
        receivedAt: iso(-9),
      },
      {
        id: 'sla_2',
        leadName: 'Clinique El-Amel',
        channel: 'web_form',
        assignedRep: 'Sofia A.',
        backupRep: 'Riad T.',
        receivedAt: iso(-4),
      },
      {
        id: 'sla_3',
        leadName: 'Boutique Aurès',
        channel: 'whatsapp',
        assignedRep: 'Riad T.',
        backupRep: 'Sofia A.',
        receivedAt: iso(-45),
        firstRespondedAt: iso(-43),
      },
    ],
    quoteExpiryRecords: [
      {
        id: 'q_1',
        quoteNumber: 'DEV-2026-0142',
        clientName: 'EURL TechnoNord',
        amountDzd: 480000,
        issuedAt: days(-29),
        expiresAt: days(1),
        status: 'sent',
      },
      {
        id: 'q_2',
        quoteNumber: 'DEV-2026-0138',
        clientName: 'Groupe Kabylie Matériaux',
        amountDzd: 1250000,
        issuedAt: days(-24),
        expiresAt: days(6),
        status: 'sent',
      },
      {
        id: 'q_3',
        quoteNumber: 'DEV-2026-0119',
        clientName: 'Pharmacie Pasteur',
        amountDzd: 195000,
        issuedAt: days(-36),
        expiresAt: days(-6),
        status: 'sent',
      },
    ],
    offboardingSessions: [
      {
        id: 'off_sample_1',
        staffId: 'stf_demo_1',
        staffName: 'Amine Z.',
        roleTitle: 'Sales Coordinator',
        initiatedAt: days(-1),
        initiatedBy: 'Owner',
        reason: 'Resignation (end of notice)',
        openTasksCount: 4,
        openQuotesCount: 6,
        assignedSuccessor: 'Sofia A.',
        status: 'in_progress',
        payoutReleased: false,
        checklist: buildDefaultOffboardingChecklist(4, 6),
      },
    ],
    courierOrders: [
      {
        trackingCode: 'YAL-88401',
        orderRef: 'CMD-1041',
        customerName: 'Amina B.',
        wilaya: '16 - Alger',
        expectedStatus: 'Delivered',
        codAmountDzd: 8500,
        expectedDeliveryFeeDzd: 500,
        expectedReturnFeeDzd: 300,
      },
      {
        trackingCode: 'YAL-88402',
        orderRef: 'CMD-1042',
        customerName: 'Walid S.',
        wilaya: '31 - Oran',
        expectedStatus: 'Delivered',
        codAmountDzd: 14200,
        expectedDeliveryFeeDzd: 650,
        expectedReturnFeeDzd: 300,
      },
      {
        trackingCode: 'YAL-88403',
        orderRef: 'CMD-1043',
        customerName: 'Samir H.',
        wilaya: '25 - Constantine',
        expectedStatus: 'Refused',
        codAmountDzd: 6900,
        expectedDeliveryFeeDzd: 650,
        expectedReturnFeeDzd: 300,
      },
      {
        trackingCode: 'YAL-88404',
        orderRef: 'CMD-1044',
        customerName: 'Hiba M.',
        wilaya: '19 - Sétif',
        expectedStatus: 'Delivered',
        codAmountDzd: 11000,
        expectedDeliveryFeeDzd: 600,
        expectedReturnFeeDzd: 300,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export const SAMPLE_COURIER_CSV = [
  'tracking,status,remitted_dzd,fee_dzd',
  'YAL-88401,Livré,8000,500',
  'YAL-88402,Livré,12100,650',
  'YAL-88403,Retourné,-550,550',
  'YAL-88404,Refusé,-300,300',
  'YAL-99999,Livré,4200,500',
].join('\n');

export function loadControlsState(businessId: string | null | undefined): ControlsStoreState {
  const key = `${STORAGE_PREFIX}${businessId || 'default'}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return createEmptyControlsState();
    const parsed = JSON.parse(raw) as Partial<ControlsStoreState>;
    const base = createEmptyControlsState();
    return {
      ...base,
      ...parsed,
      posSettings: { ...base.posSettings, ...(parsed.posSettings || {}) },
      codSettings: { ...base.codSettings, ...(parsed.codSettings || {}) },
      digestSettings: { ...base.digestSettings, ...(parsed.digestSettings || {}) },
      leadSlaSettings: { ...base.leadSlaSettings, ...(parsed.leadSlaSettings || {}) },
      anomalyRules:
        Array.isArray(parsed.anomalyRules) && parsed.anomalyRules.length > 0
          ? parsed.anomalyRules
          : base.anomalyRules,
    };
  } catch {
    return createEmptyControlsState();
  }
}

export function saveControlsState(
  businessId: string | null | undefined,
  state: ControlsStoreState
): void {
  const key = `${STORAGE_PREFIX}${businessId || 'default'}`;
  try {
    const payload: ControlsStoreState = { ...state, updatedAt: new Date().toISOString() };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
