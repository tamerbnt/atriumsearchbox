import { validateCcpAccount } from '../../utils/algerianPtt';
import { calculateCcpKey } from '../../utils/logisticsRules';
import { isWithinQuietHours } from '../../utils/reminderEngine';
import type {
  AnomalyRuleConfig,
  CatalogPriceItem,
  CodRefusalRecord,
  CodRiskGateSettings,
  CourierOrderReference,
  CourierSettlementBatch,
  CourierSettlementLine,
  DigestDeliverySettings,
  FiredAnomalyAlert,
  FiscalPreFlightCheck,
  LeadSlaRecord,
  LeadSlaSettings,
  OffboardingChecklistItem,
  PosControlSettings,
  PosExceptionEvent,
  PriceRoundingRule,
  QuoteExpiryRecord,
} from './types';

// ── W2-1: POS Discount/Void Caps & Exception Analytics ──────────────────────

export interface DiscountEvaluation {
  allowed: boolean;
  requiresManagerPin: boolean;
  requiresReasonCode: boolean;
  maxAllowedPct: number;
  reason: string;
}

export function evaluateDiscountCap(
  roleKey: string,
  requestedDiscountPct: number,
  settings: PosControlSettings
): DiscountEvaluation {
  const pct = Number.isFinite(requestedDiscountPct) ? Math.max(0, requestedDiscountPct) : 0;
  const cap =
    settings.roleCaps.find((r) => r.roleKey === roleKey) ||
    settings.roleCaps.find((r) => r.roleKey === 'cashier') || {
      roleKey,
      roleLabel: roleKey,
      maxDiscountPct: 5,
      requirePinAbovePct: 5,
      allowPostTotalVoid: false,
      allowManualPriceEntry: false,
      allowNoSaleDrawerOpen: false,
    };

  const requiresManagerPin = pct > cap.requirePinAbovePct;
  const allowed = pct <= cap.maxDiscountPct || requiresManagerPin;
  const requiresReasonCode = settings.enforceReasonCodes && pct > 0;

  return {
    allowed,
    requiresManagerPin,
    requiresReasonCode,
    maxAllowedPct: cap.maxDiscountPct,
    reason: requiresManagerPin
      ? `Exceeds ${cap.roleLabel} limit (${cap.requirePinAbovePct}%) — manager approval required`
      : `Within ${cap.roleLabel} cap (${cap.maxDiscountPct}%)`,
  };
}

export interface CashierExceptionSummary {
  cashierName: string;
  totalEvents: number;
  voidCount: number;
  discountOverrideCount: number;
  manualPriceCount: number;
  noSaleCount: number;
  totalAmountDzd: number;
  isOutlier: boolean;
}

export function buildCashierExceptionStats(
  events: ReadonlyArray<PosExceptionEvent>,
  outlierMultiplier = 2
): CashierExceptionSummary[] {
  const byCashier = new Map<string, CashierExceptionSummary>();
  for (const ev of events) {
    const existing = byCashier.get(ev.cashierName) || {
      cashierName: ev.cashierName,
      totalEvents: 0,
      voidCount: 0,
      discountOverrideCount: 0,
      manualPriceCount: 0,
      noSaleCount: 0,
      totalAmountDzd: 0,
      isOutlier: false,
    };
    existing.totalEvents += 1;
    existing.totalAmountDzd += ev.amountDzd;
    if (ev.kind === 'post_total_void') existing.voidCount += 1;
    if (ev.kind === 'discount_override') existing.discountOverrideCount += 1;
    if (ev.kind === 'manual_price_entry') existing.manualPriceCount += 1;
    if (ev.kind === 'no_sale_drawer_open') existing.noSaleCount += 1;
    byCashier.set(ev.cashierName, existing);
  }
  const rows = Array.from(byCashier.values());
  if (rows.length === 0) return [];
  const avg = rows.reduce((sum, r) => sum + r.totalEvents, 0) / rows.length;
  const threshold = Math.max(2, avg * outlierMultiplier);
  return rows
    .map((r) => ({ ...r, isOutlier: rows.length >= 2 && r.totalEvents >= threshold }))
    .sort((a, b) => b.totalAmountDzd - a.totalAmountDzd);
}

export interface OverridePair {
  approverName: string;
  cashierName: string;
  count: number;
  totalAmountDzd: number;
  flagged: boolean;
}

export function buildOverrideCollusionMatrix(
  events: ReadonlyArray<PosExceptionEvent>
): OverridePair[] {
  const map = new Map<string, OverridePair>();
  for (const ev of events) {
    if (!ev.approverName) continue;
    const key = `${ev.approverName}::${ev.cashierName}`;
    const existing = map.get(key) || {
      approverName: ev.approverName,
      cashierName: ev.cashierName,
      count: 0,
      totalAmountDzd: 0,
      flagged: false,
    };
    existing.count += 1;
    existing.totalAmountDzd += ev.amountDzd;
    map.set(key, existing);
  }
  return Array.from(map.values())
    .map((p) => ({ ...p, flagged: p.count >= 3 }))
    .sort((a, b) => b.count - a.count || b.totalAmountDzd - a.totalAmountDzd);
}

// ── W2-2: Tenant-Scoped COD Refusal Risk Gate ───────────────────────────────

export function normalizeDzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('213') && digits.length >= 12) {
    return `0${digits.slice(3, 12)}`;
  }
  if (digits.startsWith('00213') && digits.length >= 14) {
    return `0${digits.slice(5, 14)}`;
  }
  if (digits.length === 9 && /^[567]/.test(digits)) {
    return `0${digits}`;
  }
  return digits;
}

export type CodRiskLevel = 'low' | 'warn' | 'deposit_required' | 'blocked';

export interface CodPhoneRiskResult {
  normalizedPhone: string;
  riskLevel: CodRiskLevel;
  refusalRatePct: number;
  refusedOrders: number;
  totalOrders: number;
  estimatedLossDzd: number;
  recommendation: 'allow_cod' | 'confirm_and_stop_desk' | 'require_prepaid_deposit' | 'manual_block';
  record?: CodRefusalRecord;
}

export function evaluateCodPhoneRisk(
  phoneInput: string,
  records: ReadonlyArray<CodRefusalRecord>,
  settings: CodRiskGateSettings
): CodPhoneRiskResult {
  const normalizedPhone = normalizeDzPhone(phoneInput);
  const record = records.find((r) => normalizeDzPhone(r.normalizedPhone) === normalizedPhone);
  if (!record) {
    return {
      normalizedPhone,
      riskLevel: 'low',
      refusalRatePct: 0,
      refusedOrders: 0,
      totalOrders: 0,
      estimatedLossDzd: 0,
      recommendation: 'allow_cod',
    };
  }
  const refusalRatePct =
    record.totalOrders > 0 ? Math.round((record.refusedOrders / record.totalOrders) * 100) : 0;
  const estimatedLossDzd = record.refusedOrders * settings.avgReturnCostDzd;

  if (record.manualBlock) {
    return {
      normalizedPhone,
      riskLevel: 'blocked',
      refusalRatePct,
      refusedOrders: record.refusedOrders,
      totalOrders: record.totalOrders,
      estimatedLossDzd,
      recommendation: 'manual_block',
      record,
    };
  }
  if (record.refusedOrders >= settings.requireDepositAtRefusals) {
    return {
      normalizedPhone,
      riskLevel: 'deposit_required',
      refusalRatePct,
      refusedOrders: record.refusedOrders,
      totalOrders: record.totalOrders,
      estimatedLossDzd,
      recommendation: 'require_prepaid_deposit',
      record,
    };
  }
  if (
    record.refusedOrders >= settings.warnAtRefusals ||
    refusalRatePct >= settings.requireStopDeskAtRatePct
  ) {
    return {
      normalizedPhone,
      riskLevel: 'warn',
      refusalRatePct,
      refusedOrders: record.refusedOrders,
      totalOrders: record.totalOrders,
      estimatedLossDzd,
      recommendation: 'confirm_and_stop_desk',
      record,
    };
  }
  return {
    normalizedPhone,
    riskLevel: 'low',
    refusalRatePct,
    refusedOrders: record.refusedOrders,
    totalOrders: record.totalOrders,
    estimatedLossDzd,
    recommendation: 'allow_cod',
    record,
  };
}

// ── W2-3: Configurable Anomaly Rules & Digest Quiet Hours ───────────────────

export interface LiveAnomalyMetricsInput {
  branchPausedCount: number;
  lowStockCount: number;
  overdue60dInvoices: number;
  cashVarianceDzd: number;
  dailyDiscountPct: number;
  codReturnRatePct: number;
  silentVipCount: number;
  maxVipSilenceDays: number;
  cashRunwayMonths: number | null;
}

export function isDigestQuietNow(
  settings: DigestDeliverySettings,
  nowIso = new Date().toISOString()
): boolean {
  return isWithinQuietHours(nowIso, {
    enabled: settings.quietHoursEnabled,
    startTime: settings.quietHoursStart,
    endTime: settings.quietHoursEnd,
    timezone: settings.timezone || 'Africa/Algiers',
  });
}

export function evaluateWave2Anomalies(
  rules: ReadonlyArray<AnomalyRuleConfig>,
  metrics: LiveAnomalyMetricsInput,
  language: 'en' | 'fr' | 'ar'
): FiredAnomalyAlert[] {
  const fired: FiredAnomalyAlert[] = [];
  const nowMs = Date.now();
  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.mutedUntil && Date.parse(rule.mutedUntil) > nowMs) continue;

    const label = language === 'ar' ? rule.titleAr : language === 'fr' ? rule.titleFr : rule.titleEn;
    let value = 0;
    let triggered = false;
    let formattedValue = '';
    let thresholdText = '';

    switch (rule.code) {
      case 'branch_paused':
        value = metrics.branchPausedCount;
        triggered = value > 0;
        formattedValue = `${value}`;
        thresholdText = `> 0`;
        break;
      case 'low_stock_items':
        value = metrics.lowStockCount;
        triggered = value >= rule.threshold;
        formattedValue = `${value}`;
        thresholdText = `>= ${rule.threshold}`;
        break;
      case 'overdue_receivables_60d':
        value = metrics.overdue60dInvoices;
        triggered = value >= rule.threshold;
        formattedValue = `${value}`;
        thresholdText = `>= ${rule.threshold}`;
        break;
      case 'cash_variance_dzd':
        value = Math.abs(metrics.cashVarianceDzd);
        triggered = value >= rule.threshold;
        formattedValue = `${value.toLocaleString('en-US')} DZD`;
        thresholdText = `>= ${rule.threshold.toLocaleString('en-US')} DZD`;
        break;
      case 'daily_discount_pct':
        value = metrics.dailyDiscountPct;
        triggered = value >= rule.threshold;
        formattedValue = `${value.toFixed(1)}%`;
        thresholdText = `>= ${rule.threshold}%`;
        break;
      case 'cod_return_spike_pct':
        value = metrics.codReturnRatePct;
        triggered = value >= rule.threshold;
        formattedValue = `${value.toFixed(1)}%`;
        thresholdText = `>= ${rule.threshold}%`;
        break;
      case 'vip_silence_days':
        value = metrics.maxVipSilenceDays;
        triggered = metrics.silentVipCount > 0 && value >= rule.threshold;
        formattedValue = `${value}d (${metrics.silentVipCount} VIP)`;
        thresholdText = `>= ${rule.threshold}d`;
        break;
      case 'cash_runway_months':
        if (metrics.cashRunwayMonths !== null) {
          value = metrics.cashRunwayMonths;
          triggered = value <= rule.threshold;
          formattedValue = `${value.toFixed(1)} mo`;
          thresholdText = `<= ${rule.threshold} mo`;
        }
        break;
    }

    if (triggered) {
      fired.push({
        ruleCode: rule.code,
        severity: rule.severity,
        metricValue: value,
        formattedValue,
        thresholdText,
        title: label,
        source: 'live_store',
      });
    }
  }
  const rank = { critical: 0, warning: 1, info: 2 };
  return fired.sort((a, b) => rank[a.severity] - rank[b.severity]);
}

// ── W2-4: Speed-to-Lead SLA Timer & Quote Expiry Lock ───────────────────────

export type LeadSlaStatus = 'responded_ok' | 'responded_late' | 'on_track' | 'warning' | 'breached_reassign';

export function evaluateLeadSlaStatus(
  lead: LeadSlaRecord,
  settings: LeadSlaSettings,
  nowMs = Date.now()
): { status: LeadSlaStatus; elapsedMinutes: number; targetMinutes: number } {
  const targetMinutes =
    lead.channel === 'whatsapp' ? settings.whatsappSlaMinutes : settings.webFormSlaMinutes;
  const receivedMs = Date.parse(lead.receivedAt);
  const endMs = lead.firstRespondedAt ? Date.parse(lead.firstRespondedAt) : nowMs;
  const elapsedMinutes = Math.max(0, Math.round((endMs - receivedMs) / 60_000));

  if (lead.firstRespondedAt) {
    return {
      status: elapsedMinutes <= targetMinutes ? 'responded_ok' : 'responded_late',
      elapsedMinutes,
      targetMinutes,
    };
  }
  if (elapsedMinutes >= settings.autoReassignMinutes || elapsedMinutes > targetMinutes) {
    return { status: 'breached_reassign', elapsedMinutes, targetMinutes };
  }
  if (elapsedMinutes >= Math.ceil((targetMinutes * settings.warningAtPct) / 100)) {
    return { status: 'warning', elapsedMinutes, targetMinutes };
  }
  return { status: 'on_track', elapsedMinutes, targetMinutes };
}

export function evaluateQuoteExpiryBucket(
  quote: QuoteExpiryRecord,
  nowMs = Date.now()
): { bucket: 'accepted' | 'expired' | 'due_2d' | 'due_7d' | 'active'; daysLeft: number } {
  if (quote.status === 'accepted') return { bucket: 'accepted', daysLeft: 0 };
  const daysLeft = Math.ceil((Date.parse(quote.expiresAt) - nowMs) / 86_400_000);
  if (quote.status === 'expired_locked' || daysLeft <= 0) {
    return { bucket: 'expired', daysLeft };
  }
  if (daysLeft <= 2) return { bucket: 'due_2d', daysLeft };
  if (daysLeft <= 7) return { bucket: 'due_7d', daysLeft };
  return { bucket: 'active', daysLeft };
}

// ── W2-5: Bulk Inflation Price-Adjustment Wizard ────────────────────────────

export function applyPriceRounding(amount: number, rule: PriceRoundingRule): number {
  const safe = Math.max(0, amount);
  switch (rule) {
    case 'nearest_10':
      return Math.round(safe / 10) * 10;
    case 'nearest_50':
      return Math.round(safe / 50) * 50;
    case 'nearest_100':
      return Math.round(safe / 100) * 100;
    default:
      return Math.round(safe);
  }
}

export interface PriceAdjustmentPreviewRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  unitCostDzd: number;
  oldPriceDzd: number;
  newPriceDzd: number;
  deltaDzd: number;
  oldMarginPct: number;
  newMarginPct: number;
}

export function previewBulkPriceAdjustment(
  items: ReadonlyArray<CatalogPriceItem>,
  percentChange: number,
  targetCategory: string,
  roundingRule: PriceRoundingRule
): PriceAdjustmentPreviewRow[] {
  const factor = 1 + percentChange / 100;
  return items
    .filter((it) => targetCategory === 'all' || it.category === targetCategory)
    .map((it) => {
      const oldPriceDzd = Math.round(it.currentPriceDzd);
      const newPriceDzd = applyPriceRounding(oldPriceDzd * factor, roundingRule);
      const oldMarginPct =
        oldPriceDzd > 0 ? Math.round(((oldPriceDzd - it.unitCostDzd) / oldPriceDzd) * 1000) / 10 : 0;
      const newMarginPct =
        newPriceDzd > 0 ? Math.round(((newPriceDzd - it.unitCostDzd) / newPriceDzd) * 1000) / 10 : 0;
      return {
        id: it.id,
        sku: it.sku,
        name: it.name,
        category: it.category,
        unitCostDzd: it.unitCostDzd,
        oldPriceDzd,
        newPriceDzd,
        deltaDzd: newPriceDzd - oldPriceDzd,
        oldMarginPct,
        newMarginPct,
      };
    });
}

// ── W2-6: Atomic Employee Offboarding Checklist ─────────────────────────────

export function buildDefaultOffboardingChecklist(
  openTasksCount: number,
  openQuotesCount: number
): OffboardingChecklistItem[] {
  return [
    {
      id: 'off_revoke_access',
      step: 1,
      titleEn: 'Revoke login & terminate active sessions',
      titleFr: 'Révoquer les accès et fermer les sessions actives',
      titleAr: 'إلغاء تسجيل الدخول وإنهاء الجلسات النشطة',
      detailEn: 'Disable account authentication, API tokens, and mobile sessions immediately.',
      detailFr: 'Désactiver le compte, les jetons API et les sessions mobiles immédiatement.',
      detailAr: 'تعطيل الحساب ورموز API وجلسات الهاتف فورًا.',
      completed: false,
      requiredForClearance: true,
    },
    {
      id: 'off_rotate_shared_creds',
      step: 2,
      titleEn: 'Rotate shared POS, CCP & WhatsApp credentials',
      titleFr: 'Renouveler les codes partagés caisse, CCP et WhatsApp',
      titleAr: 'تغيير رموز الصندوق وCCP وواتساب المشتركة',
      detailEn: 'Change any shared drawer PIN, courier dashboard login, or social inbox password.',
      detailFr: 'Modifier le PIN caisse partagé, accès transporteur et boîte WhatsApp.',
      detailAr: 'تحديث رمز الصندوق المشترك وحساب التوصيل وواتساب.',
      completed: false,
      requiredForClearance: true,
    },
    {
      id: 'off_reassign_work',
      step: 3,
      titleEn: `Reassign open tasks (${openTasksCount}) & quotes (${openQuotesCount})`,
      titleFr: `Réassigner tâches (${openTasksCount}) et devis (${openQuotesCount})`,
      titleAr: `إعادة إسناد المهام (${openTasksCount}) والعروض (${openQuotesCount})`,
      detailEn: 'Move active client deals, VIP follow-ups, and pending tasks to a named successor.',
      detailFr: 'Transférer dossiers clients, VIP et tâches en cours au successeur désigné.',
      detailAr: 'نقل الملفات المفتوحة والعملاء الكبار إلى البديل المعتمد.',
      completed: false,
      requiredForClearance: true,
    },
    {
      id: 'off_recover_assets',
      step: 4,
      titleEn: 'Collect physical keys, badges & devices',
      titleFr: 'Récupérer clés, badges et matériels',
      titleAr: 'استرجاع المفاتيح والبطاقات والأجهزة',
      detailEn: 'Verify return of shop keys, access badges, POS terminals, and work phones.',
      detailFr: 'Vérifier le retour des clés, badges, TPE/terminaux et téléphones pros.',
      detailAr: 'التحقق من استرجاع المفاتيح والبطاقات والهواتف المهنية.',
      completed: false,
      requiredForClearance: true,
    },
    {
      id: 'off_payout_clearance',
      step: 5,
      titleEn: 'Release final payout after signed clearance',
      titleFr: 'Libérer le solde de tout compte après quitus signé',
      titleAr: 'صرف المستحقات النهائية بعد توقيع إبراء الذمة',
      detailEn: 'Final settlement unlocks only after steps 1–4 are verified by Owner/HR.',
      detailFr: 'Le solde final n’est débloqué qu’après validation des étapes 1 à 4.',
      detailAr: 'لا يُصرف الحساب النهائي إلا بعد استكمال الخطوات 1–4.',
      completed: false,
      requiredForClearance: true,
    },
  ];
}

// ── W2-7: Courier Settlement CSV Parser & Reconciliation Engine ─────────────

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

export interface ParsedCourierRow {
  trackingCode: string;
  courierStatus: string;
  remittedDzd: number;
  feeChargedDzd: number;
}

export function parseCourierSettlementCsv(rawCsv: string): {
  rows: ParsedCourierRow[];
  headers: string[];
  delimiter: string;
} {
  const lines = rawCsv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { rows: [], headers: [], delimiter: ',' };

  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const headers = splitCsvLine(lines[0], delimiter);
  const lc = headers.map((h) => h.toLowerCase());

  const findIdx = (patterns: string[], fallback: number): number => {
    const idx = lc.findIndex((h) => patterns.some((p) => h.includes(p)));
    return idx >= 0 ? idx : fallback;
  };

  const trackIdx = findIdx(['tracking', 'track', 'code', 'colis', 'suivi'], 0);
  const statusIdx = findIdx(['statut', 'status', 'etat'], 1);
  const remittedIdx = findIdx(['remit', 'verse', 'net', 'montant', 'amount', 'paid'], 2);
  const feeIdx = findIdx(['fee', 'frais', 'tarif', 'retour', 'commission'], 3);

  const toNum = (val: string | undefined): number => {
    if (!val) return 0;
    const cleaned = val.replace(/[^\d.,-]/g, '').replace(',', '.');
    const n = Number.parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  };

  const rows: ParsedCourierRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    const trackingCode = (cols[trackIdx] || '').trim();
    if (!trackingCode) continue;
    rows.push({
      trackingCode,
      courierStatus: (cols[statusIdx] || 'Unknown').trim(),
      remittedDzd: toNum(cols[remittedIdx]),
      feeChargedDzd: toNum(cols[feeIdx]),
    });
  }
  return { rows, headers, delimiter };
}

export function reconcileCourierSettlement(params: {
  carrierName: string;
  ccpAccount: string;
  ccpKey: string;
  csvRows: ReadonlyArray<ParsedCourierRow>;
  orders: ReadonlyArray<CourierOrderReference>;
}): CourierSettlementBatch {
  const cleanCcp = params.ccpAccount.replace(/\s+/g, '');
  const cleanKey = params.ccpKey.replace(/\s+/g, '');
  const syntax = validateCcpAccount(cleanCcp, cleanKey);
  const expectedKey = cleanCcp && /^\d{1,10}$/.test(cleanCcp.replace(/^0+/, ''))
    ? calculateCcpKey(cleanCcp)
    : -1;
  const ccpValid =
    syntax.isValid && expectedKey >= 0 && expectedKey === Number.parseInt(cleanKey, 10);
  const ccpError = !syntax.isValid
    ? syntax.error
    : expectedKey !== Number.parseInt(cleanKey, 10)
    ? `Expected Clé 97: ${String(expectedKey).padStart(2, '0')}`
    : undefined;

  const orderMap = new Map<string, CourierOrderReference>();
  for (const o of params.orders) {
    orderMap.set(o.trackingCode.trim().toUpperCase(), o);
  }

  const lines: CourierSettlementLine[] = [];
  let matchedCount = 0;
  let totalExpectedNetDzd = 0;
  let totalRemittedDzd = 0;

  for (const row of params.csvRows) {
    const order = orderMap.get(row.trackingCode.trim().toUpperCase());
    if (!order) {
      totalRemittedDzd += row.remittedDzd;
      lines.push({
        trackingCode: row.trackingCode,
        orderRef: '—',
        courierStatus: row.courierStatus,
        expectedStatus: 'Not Found',
        grossCodDzd: 0,
        remittedDzd: row.remittedDzd,
        expectedNetDzd: 0,
        feeChargedDzd: row.feeChargedDzd,
        expectedFeeDzd: 0,
        deltaDzd: row.remittedDzd,
        matchStatus: 'unrecognized_tracking',
        note: 'Tracking code not in local dispatch log',
      });
      continue;
    }

    const normCourier = row.courierStatus.toLowerCase();
    const isDelivered = normCourier.includes('livr') || normCourier.includes('deliv');
    const isRefused =
      normCourier.includes('refus') || normCourier.includes('retour') || normCourier.includes('return');

    const expectedFeeDzd =
      order.expectedStatus === 'Refused' ? order.expectedReturnFeeDzd : order.expectedDeliveryFeeDzd;
    const expectedNetDzd =
      order.expectedStatus === 'Delivered' ? order.codAmountDzd - order.expectedDeliveryFeeDzd : -order.expectedReturnFeeDzd;
    const deltaDzd = Math.round(row.remittedDzd - expectedNetDzd);

    totalExpectedNetDzd += expectedNetDzd;
    totalRemittedDzd += row.remittedDzd;

    let matchStatus: CourierSettlementLine['matchStatus'] = 'matched';
    let note = 'Matched cleanly';

    if (order.expectedStatus === 'Delivered' && isRefused) {
      matchStatus = 'status_mismatch';
      note = 'Local log says Delivered, courier reports Refused/Return';
    } else if (order.expectedStatus === 'Refused' && isDelivered) {
      matchStatus = 'status_mismatch';
      note = 'Courier delivered parcel marked Refused locally';
    } else if (order.expectedStatus === 'Delivered' && row.remittedDzd < expectedNetDzd - 10) {
      matchStatus = 'missing_remittance';
      note = `Short payout of ${Math.abs(deltaDzd).toLocaleString('en-US')} DZD`;
    } else if (row.feeChargedDzd > expectedFeeDzd + 10) {
      matchStatus = 'overcharged_return_fee';
      note = `Fee overcharged (+${Math.round(row.feeChargedDzd - expectedFeeDzd)} DZD)`;
    } else if (Math.abs(deltaDzd) <= 10) {
      matchedCount += 1;
    } else {
      matchStatus = 'missing_remittance';
      note = `Net variance: ${deltaDzd >= 0 ? '+' : ''}${deltaDzd.toLocaleString('en-US')} DZD`;
    }

    lines.push({
      trackingCode: row.trackingCode,
      orderRef: order.orderRef,
      courierStatus: row.courierStatus,
      expectedStatus: order.expectedStatus,
      grossCodDzd: order.codAmountDzd,
      remittedDzd: row.remittedDzd,
      expectedNetDzd,
      feeChargedDzd: row.feeChargedDzd,
      expectedFeeDzd,
      deltaDzd,
      matchStatus,
      note,
    });
  }

  return {
    id: `recon_${Date.now()}`,
    carrierName: params.carrierName,
    importedAt: new Date().toISOString(),
    ccpAccount: cleanCcp,
    ccpKey: cleanKey,
    ccpValid,
    ccpError,
    totalLines: lines.length,
    matchedCount,
    discrepancyCount: lines.length - matchedCount,
    totalExpectedNetDzd,
    totalRemittedDzd,
    totalDeltaDzd: totalRemittedDzd - totalExpectedNetDzd,
    lines,
  };
}

// ── W2-10: G50 / CNAS / CASNOS / DAS Pre-Flight Filing Validator ────────────

export interface FiscalAuditInput {
  businessName: string;
  nif?: string;
  nis?: string;
  rc?: string;
  ai?: string;
  ccpAccount?: string;
  ccpKey?: string;
  invoiceNumbers: string[];
  supplierBillRefs: string[];
  staffMissingNssNames: string[];
  uninvoicedCompletedSales: number;
}

export function runFiscalPreFlightValidation(input: FiscalAuditInput): FiscalPreFlightCheck[] {
  const checks: FiscalPreFlightCheck[] = [];

  // 1. Business Fiscal Identifiers (NIF / RC / NIS / AI)
  const missingIds: string[] = [];
  if (!input.nif || !/^\d{15,20}$/.test(input.nif.replace(/\D/g, ''))) missingIds.push('NIF (15–20 digits)');
  if (!input.rc || input.rc.trim().length < 5) missingIds.push('RC (Registre du Commerce)');
  if (!input.nis || input.nis.replace(/\D/g, '').length < 10) missingIds.push('NIS');
  if (!input.ai || input.ai.trim().length < 4) missingIds.push('AI (Article d’Imposition)');

  checks.push({
    id: 'pf_ids',
    code: 'FISCAL_IDS',
    category: 'identity',
    severity: missingIds.length === 0 ? 'pass' : 'blocker',
    titleEn: 'Business fiscal identifiers (NIF / RC / NIS / AI)',
    titleFr: 'Identifiants fiscaux entreprise (NIF / RC / NIS / AI)',
    titleAr: 'المعرّفات الجبائية للمؤسسة (NIF / RC / NIS / AI)',
    detail:
      missingIds.length === 0
        ? 'All mandatory G50 header identifiers verified.'
        : `Missing or malformed: ${missingIds.join(', ')}`,
    affectedCount: missingIds.length,
    items: missingIds,
  });

  // 2. CCP Account + Clé 97 validation (reuses algerianPtt.ts + logisticsRules.ts)
  const hasCcp = Boolean(input.ccpAccount && input.ccpAccount.trim().length > 0);
  let ccpOk = false;
  let ccpDetail = 'No CCP account configured for payment/SFP-01 filings.';
  if (hasCcp) {
    const cleanAcc = (input.ccpAccount || '').replace(/\s+/g, '');
    const cleanKey = (input.ccpKey || '').replace(/\s+/g, '');
    const syn = validateCcpAccount(cleanAcc, cleanKey);
    const expKey = cleanAcc && /^\d{1,10}$/.test(cleanAcc.replace(/^0+/, ''))
      ? calculateCcpKey(cleanAcc)
      : -1;
    if (syn.isValid && expKey === Number.parseInt(cleanKey, 10)) {
      ccpOk = true;
      ccpDetail = `CCP ${cleanAcc} / Clé ${String(expKey).padStart(2, '0')} passes Mod-97 check.`;
    } else {
      ccpDetail = !syn.isValid
        ? syn.error || 'Invalid CCP format'
        : `Clé 97 mismatch (expected ${String(expKey).padStart(2, '0')}, found ${cleanKey || 'empty'})`;
    }
  }
  checks.push({
    id: 'pf_ccp',
    code: 'CCP_CLE_97',
    category: 'ccp',
    severity: ccpOk ? 'pass' : hasCcp ? 'blocker' : 'warning',
    titleEn: 'Algérie Poste CCP & Clé 97 checksum',
    titleFr: 'Vérification compte CCP & Clé 97',
    titleAr: 'فحص حساب CCP ومفتاح 97',
    detail: ccpDetail,
    affectedCount: ccpOk ? 0 : 1,
    items: ccpOk ? [] : [ccpDetail],
  });

  // 3. Invoice sequence gap detection
  const seqNums = input.invoiceNumbers
    .map((inv) => {
      const m = inv.match(/(\d+)$/);
      return m ? Number.parseInt(m[1], 10) : NaN;
    })
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);

  const uniqueSeq = Array.from(new Set(seqNums));
  const gaps: string[] = [];
  for (let i = 1; i < uniqueSeq.length; i += 1) {
    if (uniqueSeq[i] - uniqueSeq[i - 1] > 1) {
      const start = uniqueSeq[i - 1] + 1;
      const end = uniqueSeq[i] - 1;
      gaps.push(start === end ? `#${start}` : `#${start}–#${end}`);
    }
  }
  checks.push({
    id: 'pf_gaps',
    code: 'INVOICE_GAPS',
    category: 'invoices',
    severity: gaps.length === 0 ? 'pass' : 'blocker',
    titleEn: 'Sequential invoice numbering (zero gaps)',
    titleFr: 'Continuité de la numérotation des factures',
    titleAr: 'تسلسل أرقام الفواتير دون فجوات',
    detail:
      gaps.length === 0
        ? `Checked ${uniqueSeq.length} invoices — continuous sequence.`
        : `Found ${gaps.length} numbering gap(s) risking tax-audit flags.`,
    affectedCount: gaps.length,
    items: gaps,
  });

  // 4. Duplicate supplier bill references
  const billCounts = new Map<string, number>();
  for (const ref of input.supplierBillRefs) {
    const key = ref.trim().toUpperCase();
    if (!key) continue;
    billCounts.set(key, (billCounts.get(key) || 0) + 1);
  }
  const dups = Array.from(billCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([ref, count]) => `${ref} (×${count})`);

  checks.push({
    id: 'pf_dups',
    code: 'DUP_SUPPLIER_BILLS',
    category: 'duplicates',
    severity: dups.length === 0 ? 'pass' : 'warning',
    titleEn: 'Duplicate supplier invoice numbers',
    titleFr: 'Détection des factures fournisseurs en double',
    titleAr: 'كشف فواتير الموردين المكررة',
    detail:
      dups.length === 0
        ? 'No duplicate vendor invoice references detected.'
        : `${dups.length} reference(s) appear more than once — verify before TVA deduction.`,
    affectedCount: dups.length,
    items: dups,
  });

  // 5. CNAS / DAS Staff NSS Completeness
  checks.push({
    id: 'pf_nss',
    code: 'CNAS_NSS',
    category: 'social',
    severity: input.staffMissingNssNames.length === 0 ? 'pass' : 'warning',
    titleEn: 'Staff CNAS / DAS social security numbers (NSS)',
    titleFr: 'Numéros NSS CNAS / DAS des salariés',
    titleAr: 'أرقام الضمان الاجتماعي NSS للموظفين',
    detail:
      input.staffMissingNssNames.length === 0
        ? 'All active employees have NSS numbers on file.'
        : `${input.staffMissingNssNames.length} staff member(s) missing NSS before DAS/CNAS export.`,
    affectedCount: input.staffMissingNssNames.length,
    items: input.staffMissingNssNames,
  });

  // 6. Uninvoiced completed sales
  checks.push({
    id: 'pf_uninvoiced',
    code: 'UNINVOICED_SALES',
    category: 'invoices',
    severity: input.uninvoicedCompletedSales === 0 ? 'pass' : 'warning',
    titleEn: 'Completed sales without issued fiscal invoice',
    titleFr: 'Ventes clôturées sans facture fiscale émise',
    titleAr: 'مبيعات مكتملة دون فاتورة جبائية',
    detail:
      input.uninvoicedCompletedSales === 0
        ? '100% of checked sales carry an issued invoice.'
        : `${input.uninvoicedCompletedSales} completed order(s) lack a formal invoice.`,
    affectedCount: input.uninvoicedCompletedSales,
    items:
      input.uninvoicedCompletedSales > 0
        ? [`${input.uninvoicedCompletedSales} order(s) pending invoicing`]
        : [],
  });

  return checks;
}
