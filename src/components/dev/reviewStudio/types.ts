import type { BusinessCategory, SupportedLanguage } from '../../../types/index';

export type VerbFamilyId = 'customers' | 'money' | 'people' | 'systems';

export type VerbId =
  // Customers (7)
  | 'attract'
  | 'price'
  | 'win'
  | 'keep'
  | 'stand_out'
  | 'renew'
  | 'ship'
  // Money (7)
  | 'diagnose'
  | 'collect'
  | 'buy'
  | 'budget'
  | 'guard'
  | 'negotiate'
  | 'fund'
  // Owner & people (8)
  | 'reorganise'
  | 'delegate'
  | 'train'
  | 'hire'
  | 'align'
  | 'hand_down'
  | 'decide'
  | 'rest'
  // Systems & growth (10)
  | 'connect'
  | 'anticipate'
  | 'grow'
  | 'protect'
  | 'fill'
  | 'deliver'
  | 'maintain'
  | 'formalise'
  | 'coordinate'
  | 'locate';

export type WaveId = 'wave1' | 'wave2' | 'wave3';
export type BatchId = 'A' | 'B';
export type ViewAxis = 'category' | 'verb';
export type DataMode = 'demo' | 'live' | 'hybrid';
export type ReviewStatus = 'pending' | 'approved' | 'needs_tweak';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export interface VerbFamilyDef {
  id: VerbFamilyId;
  label: LocalizedText;
  description: LocalizedText;
}

export interface VerbQuestionDef {
  qNo: number;
  en: string;
  fr: string;
  ar: string;
}

export interface VerbDef {
  id: VerbId;
  order: number;
  family: VerbFamilyId;
  batch: BatchId;
  wave: WaveId;
  name: LocalizedText;
  solution: LocalizedText;
  ownerGets: LocalizedText;
  problemSummary: LocalizedText;
  questions: VerbQuestionDef[];
  topCategories: BusinessCategory[];
}

export interface ReviewDecision {
  status: ReviewStatus;
  note: string;
  updatedAt: string;
}

export interface CategoryTerminology {
  unit: LocalizedText;
  client: LocalizedText;
  staff: LocalizedText;
  job: LocalizedText;
  asset: LocalizedText;
  supplier: LocalizedText;
}

export interface DemoChannelRow {
  channel: string;
  tag: string;
  leads: number;
  customers: number;
  spendDzd: number;
  isOrganic: boolean;
}

export interface DemoProductRow {
  id: string;
  name: string;
  category: string;
  priceDzd: number;
  unitCostDzd: number;
  overheadDzd: number;
  commissionDzd: number;
  stockQty: number;
  avgDailySales: number;
  leadTimeDays: number;
  daysInStock: number;
  daysSincePriceChange: number;
  monthlySalesQty: number;
  salesTrendPct: number;
  launchedMonthsAgo: number;
  supplierCount: number;
  primarySupplier: string;
  backupSupplier: string;
  backupUnitCostDzd: number;
  lastPriceDriftPct: number;
  expiryRiskQty: number;
}

export interface DemoCustomerRow {
  id: string;
  name: string;
  phone: string;
  city: string;
  lifetimeSpendDzd: number;
  orders90d: number;
  daysSinceLastOrder: number;
  marginDzd: number;
  segment: 'vip' | 'loyal' | 'at_risk' | 'dormant';
  openBalanceDzd: number;
  overdueDays: number;
  csat: number;
}

export interface DemoCodWilayaRow {
  wilaya: string;
  code: string;
  orders: number;
  delivered: number;
  returned: number;
  avgDeliveryHours: number;
  outboundFeeDzd: number;
  returnPenaltyDzd: number;
  adCpaDzd: number;
  stopDeskSharePct: number;
  topReason: string;
}

export interface DemoStaffRow {
  id: string;
  name: string;
  role: string;
  monthlyCostDzd: number;
  weeklyRevenueDzd: number;
  attendancePct: number;
  onboardingPct: number;
  isBackupForCritical: boolean;
  skills: Record<string, 0 | 1 | 2 | 3>; // 0=Cannot, 1=Learning, 2=Independent, 3=Can Train
}

export interface DemoAssetRow {
  id: string;
  name: string;
  assetValueDzd: number;
  downtimeHoursMo: number;
  hourlyOutputLossDzd: number;
  cumulativeRepairDzd: number;
  preventiveCount: number;
  breakdownCount: number;
  nextServiceDays: number;
  sparePartOwner: string;
  sparesBelowMin: number;
}

export interface DemoBranchRow {
  id: string;
  name: string;
  city: string;
  monthlyRevenueDzd: number;
  grossMarginPct: number;
  fixedCostsDzd: number;
  monthlyRentDzd: number;
  surfaceM2: number;
  walkInSharePct: number;
  hasBackupManager: boolean;
}

export interface DemoQuoteRow {
  id: string;
  client: string;
  amountDzd: number;
  costDzd: number;
  hoursSilent: number;
  status: 'sent' | 'won' | 'lost';
  lostReason?: string;
  hasDeposit: boolean;
  selfServe: boolean;
}

export interface DemoSupplierRow {
  id: string;
  name: string;
  annualSpendDzd: number;
  paymentDaysDpo: number;
  onTimePct: number;
  priceDriftPct: number;
  daysSinceReview: number;
  hasAlternative: boolean;
  contractRenewalDays: number;
}

export interface StudioDataset {
  source: 'demo' | 'live' | 'hybrid';
  businessName: string;
  currency: string;
  liveMeta: {
    hasLiveSales: boolean;
    hasLiveCustomers: boolean;
    hasLiveItems: boolean;
    hasLiveStaff: boolean;
    hasLiveBranches: boolean;
    liveRecordCount: number;
  };
  summary: {
    monthlyRevenueDzd: number;
    grossMarginPct: number;
    monthlyFixedCostsDzd: number;
    monthlyPayrollDzd: number;
    cashOnHandDzd: number;
    ownerPersonalDrawDzd: number;
    plannedOwnerSalaryDzd: number;
    receivablesDzd: number;
    payablesDzd: number;
    dsoDays: number;
    dpoDays: number;
    avgMonthlyOrders: number;
    sameDayInvoicePct: number;
    depositCollectedPct: number;
    invoicedSaleCoveragePct: number;
    discountGivenDzd: number;
    pctSalesDiscounted: number;
    cashVarianceMonthlyDzd: number;
    flaggedClosuresMo: number;
    stockShrinkageDzd: number;
    unapprovedVoidsCount: number;
    sodRiskAlerts: number;
    expectedDrawerCashDzd: number;
    medianFirstResponseMin: number;
    leadConversionPct: number;
    repeatBuyerPct: number;
    openComplaints: number;
    complaintResolutionHours: number;
    avgCsat: number;
    fullPriceWinPct: number;
    noShowRatePct: number;
    lostFromNoShowsDzd: number;
    otifPct: number;
    reworkCountMo: number;
    reworkCostDzd: number;
    firstPassYieldPct: number;
    lateEnteredRecordsPct: number;
    weeklyReviewStreak: number;
    duplicateRecords: number;
    mfaCoveragePct: number;
    staleAccounts: number;
    missingSignedDocPct: number;
    daysSinceLastBackup: number;
    ownerWeeklyHours: number;
    ownerActiveDaysStreak: number;
    afterHoursActionsWk: number;
    lowValueEscalationsWk: number;
    decisionTurnaroundHours: number;
    pendingCoOwnerDecisions: number;
    ownerRoutineTasksCount: number;
    totalOpenTasksCount: number;
    urgentFirefightingPct: number;
    taskReworkPct: number;
    ordersModifiedAfterDispatch: number;
    briefingReadReceiptPct: number;
    templateTaskPct: number;
    momentum14dPct: number;
    unsignedContractsCount: number;
    missingTaxIdsCount: number;
    accountantReadinessPct: number;
    annualTurnoverPct: number;
    replacementCostDzd: number;
    repeatedQuestionsPerWk: number;
    daysSinceLastNewOffer: number;
  };
  channels: DemoChannelRow[];
  products: DemoProductRow[];
  customers: DemoCustomerRow[];
  quotes: DemoQuoteRow[];
  suppliers: DemoSupplierRow[];
  codWilayas: DemoCodWilayaRow[];
  staff: DemoStaffRow[];
  skillNames: string[];
  assets: DemoAssetRow[];
  branches: DemoBranchRow[];
  hourlyFillMatrix: number[][]; // 7 days x 12 hours (8:00-19:00), 0-100%
  monthlySeasonality: number[]; // 12 months index around 100
  weeklyForecastBaseline: {
    inflows: number[];
    fixedOutflows: number[];
    supplierOutflows: number[];
    taxOutflows: number[];
  };
}

export interface CategoryProfile {
  id: BusinessCategory;
  name: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  terms: CategoryTerminology;
  leadVerbs: VerbId[];
  demo: StudioDataset;
}

export interface SharedWidgetProps {
  dataset: StudioDataset;
  categoryProfile: CategoryProfile;
  language: SupportedLanguage;
  onNotify: (msg: string, tone?: 'success' | 'warning' | 'info' | 'error') => void;
  onOpenPrint: (title: string, htmlSections: { heading: string; lines: string[] }[]) => void;
}
