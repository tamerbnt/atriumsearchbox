export type ControlsTabId =
  | 'overview'
  | 'pos_exceptions'
  | 'cod_gate'
  | 'anomaly_rules'
  | 'sales_sla'
  | 'bulk_pricing'
  | 'offboarding'
  | 'courier_recon'
  | 'fiscal_preflight';

export type SupportedLang = 'en' | 'fr' | 'ar';

export interface RoleDiscountCap {
  roleKey: string;
  roleLabel: string;
  maxDiscountPct: number;
  requirePinAbovePct: number;
  allowPostTotalVoid: boolean;
  allowManualPriceEntry: boolean;
  allowNoSaleDrawerOpen: boolean;
}

export type PosExceptionKind =
  | 'post_total_void'
  | 'discount_override'
  | 'manual_price_entry'
  | 'no_sale_drawer_open';

export interface PosExceptionEvent {
  id: string;
  occurredAt: string;
  kind: PosExceptionKind;
  cashierName: string;
  approverName?: string;
  amountDzd: number;
  discountPct?: number;
  reasonCode: string;
  receiptRef: string;
  reviewed: boolean;
}

export interface PosControlSettings {
  enforceReasonCodes: boolean;
  requireManagerApprovalForPostTotalVoid: boolean;
  voidOutlierThresholdPct: number;
  roleCaps: RoleDiscountCap[];
  reasonCodes: string[];
}

export interface CodRefusalRecord {
  id: string;
  normalizedPhone: string;
  displayPhone: string;
  customerName: string;
  wilaya: string;
  totalOrders: number;
  refusedOrders: number;
  lastRefusalAt: string;
  lastReason: string;
  manualBlock: boolean;
  manualBlockReason?: string;
  manualUnblockedAt?: string;
  manualUnblockReason?: string;
}

export interface CodRiskGateSettings {
  warnAtRefusals: number;
  requireDepositAtRefusals: number;
  requireStopDeskAtRatePct: number;
  avgReturnCostDzd: number;
  defaultDepositPct: number;
}

export type AnomalyChannel = 'in_app' | 'email' | 'whatsapp';
export type AnomalySeverity = 'info' | 'warning' | 'critical';

export interface AnomalyRuleConfig {
  id: string;
  code:
    | 'branch_paused'
    | 'low_stock_items'
    | 'overdue_receivables_60d'
    | 'cash_variance_dzd'
    | 'daily_discount_pct'
    | 'cod_return_spike_pct'
    | 'vip_silence_days'
    | 'cash_runway_months';
  titleEn: string;
  titleFr: string;
  titleAr: string;
  unit: 'flag' | 'count' | 'dzd' | 'pct' | 'days' | 'months';
  threshold: number;
  severity: AnomalySeverity;
  enabled: boolean;
  channels: AnomalyChannel[];
  mutedUntil?: string;
}

export interface DigestDeliverySettings {
  enabled: boolean;
  maxDailyDigests: number;
  digestHourLocal: string;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
}

export interface FiredAnomalyAlert {
  ruleCode: AnomalyRuleConfig['code'];
  severity: AnomalySeverity;
  metricValue: number;
  formattedValue: string;
  thresholdText: string;
  title: string;
  source: 'live_store' | 'manual_check';
}

export interface LeadSlaSettings {
  whatsappSlaMinutes: number;
  webFormSlaMinutes: number;
  afterHoursSlaMinutes: number;
  warningAtPct: number;
  autoReassignMinutes: number;
  defaultQuoteValidityDays: number;
  quoteReminderTMinus7: boolean;
  quoteReminderTMinus2: boolean;
  autoLockExpiredQuotes: boolean;
}

export interface LeadSlaRecord {
  id: string;
  leadName: string;
  channel: 'whatsapp' | 'web_form' | 'phone';
  assignedRep: string;
  backupRep: string;
  receivedAt: string;
  firstRespondedAt?: string;
  reassignedTo?: string;
  reassignedAt?: string;
}

export interface QuoteExpiryRecord {
  id: string;
  quoteNumber: string;
  clientName: string;
  amountDzd: number;
  issuedAt: string;
  expiresAt: string;
  status: 'sent' | 'accepted' | 'expired_locked' | 'refreshed';
  lastNudgeAt?: string;
}

export type PriceRoundingRule = 'none' | 'nearest_10' | 'nearest_50' | 'nearest_100';

export interface CatalogPriceItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unitCostDzd: number;
  currentPriceDzd: number;
  lastChangedAt?: string;
}

export interface PriceChangeHistoryEntry {
  id: string;
  batchId: string;
  sku: string;
  productName: string;
  oldPriceDzd: number;
  newPriceDzd: number;
  oldMarginPct: number;
  newMarginPct: number;
  reason: string;
  effectiveDate: string;
  changedBy: string;
  changedAt: string;
}

export interface PriceAdjustmentBatch {
  id: string;
  label: string;
  percentChange: number;
  targetCategory: string;
  roundingRule: PriceRoundingRule;
  effectiveDate: string;
  itemCount: number;
  createdBy: string;
  createdAt: string;
  printLabelsFlag: boolean;
}

export interface OffboardingChecklistItem {
  id: string;
  step: 1 | 2 | 3 | 4 | 5;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  detailEn: string;
  detailFr: string;
  detailAr: string;
  completed: boolean;
  completedAt?: string;
  completedBy?: string;
  note?: string;
  requiredForClearance: boolean;
}

export interface OffboardingSession {
  id: string;
  staffId: string;
  staffName: string;
  roleTitle: string;
  initiatedAt: string;
  initiatedBy: string;
  reason: string;
  openTasksCount: number;
  openQuotesCount: number;
  assignedSuccessor?: string;
  status: 'in_progress' | 'cleared';
  clearanceSignedAt?: string;
  payoutReleased: boolean;
  checklist: OffboardingChecklistItem[];
}

export type CourierMatchStatus =
  | 'matched'
  | 'missing_remittance'
  | 'overcharged_return_fee'
  | 'status_mismatch'
  | 'unrecognized_tracking';

export interface CourierOrderReference {
  trackingCode: string;
  orderRef: string;
  customerName: string;
  wilaya: string;
  expectedStatus: 'Delivered' | 'Refused' | 'InTransit';
  codAmountDzd: number;
  expectedDeliveryFeeDzd: number;
  expectedReturnFeeDzd: number;
}

export interface CourierSettlementLine {
  trackingCode: string;
  orderRef: string;
  courierStatus: string;
  expectedStatus: string;
  grossCodDzd: number;
  remittedDzd: number;
  expectedNetDzd: number;
  feeChargedDzd: number;
  expectedFeeDzd: number;
  deltaDzd: number;
  matchStatus: CourierMatchStatus;
  note: string;
}

export interface CourierSettlementBatch {
  id: string;
  carrierName: string;
  importedAt: string;
  ccpAccount: string;
  ccpKey: string;
  ccpValid: boolean;
  ccpError?: string;
  totalLines: number;
  matchedCount: number;
  discrepancyCount: number;
  totalExpectedNetDzd: number;
  totalRemittedDzd: number;
  totalDeltaDzd: number;
  approvedAt?: string;
  approvedBy?: string;
  lines: CourierSettlementLine[];
}

export type FiscalCheckSeverity = 'pass' | 'warning' | 'blocker';

export interface FiscalPreFlightCheck {
  id: string;
  code: string;
  category: 'identity' | 'ccp' | 'invoices' | 'duplicates' | 'social';
  severity: FiscalCheckSeverity;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  detail: string;
  affectedCount: number;
  items: string[];
}

export interface ControlsStoreState {
  version: 1;
  posSettings: PosControlSettings;
  posExceptions: PosExceptionEvent[];
  codSettings: CodRiskGateSettings;
  codRefusals: CodRefusalRecord[];
  anomalyRules: AnomalyRuleConfig[];
  digestSettings: DigestDeliverySettings;
  leadSlaSettings: LeadSlaSettings;
  leadSlaRecords: LeadSlaRecord[];
  quoteExpiryRecords: QuoteExpiryRecord[];
  priceCatalogOverrides: Record<string, number>;
  priceHistory: PriceChangeHistoryEntry[];
  priceBatches: PriceAdjustmentBatch[];
  offboardingSessions: OffboardingSession[];
  courierOrders: CourierOrderReference[];
  courierBatches: CourierSettlementBatch[];
  sampleDataActive: boolean;
  updatedAt: string;
}
