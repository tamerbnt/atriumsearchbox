import type { BusinessCategory } from '../../../types/index';
import type {
  CategoryProfile,
  CategoryTerminology,
  DemoAssetRow,
  DemoBranchRow,
  DemoChannelRow,
  DemoCodWilayaRow,
  DemoCustomerRow,
  DemoProductRow,
  DemoQuoteRow,
  DemoStaffRow,
  DemoSupplierRow,
  LocalizedText,
  StudioDataset,
  VerbId,
} from './types';

const L = (en: string, fr: string, ar: string): LocalizedText => ({ en, fr, ar });

interface SeedSpec {
  id: BusinessCategory;
  name: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
  businessName: string;
  leadVerbs: VerbId[];
  terms: CategoryTerminology;
  revenueBase: number;
  grossMarginPct: number;
  fixedCostsBase: number;
  payrollBase: number;
  cashBase: number;
  rentBase: number;
  surfaceM2: number;
  dsoDays: number;
  dpoDays: number;
  items: { name: string; cat: string; price: number; cost: number; trend: number; daysOld?: number; suppliers?: number }[];
  suppliers: string[];
  assets: string[];
  skills: string[];
  staffRoles: string[];
  branchNames: [string, string];
  clientPrefix: string;
}

const CUSTOMER_POOL = [
  'Amine Benali', 'Sarah Khelifi', 'Yacine Mansouri', 'Meriem Boudjemaa', 'Karim Hamidi',
  'Lina Touati', 'Sofiane Meziane', 'Nadia Cherif', 'Riyad Saidi', 'Ines Belkacem',
  'Mehdi Brahimi', 'Yasmine Ferhat', 'Bilal Djebbar', 'Kenza Haddad', 'Walid Larbi',
  'Amina Zeroual', 'Fares Aouadi', 'Salma Bouaziz', 'Tarek Ouali', 'Manel Guendouz',
  'Nabil Kaci', 'Chahinez Benmoussa', 'Hicham Rezig', 'Rania Sellami',
];

const WILAYAS: Array<{ wilaya: string; code: string; ret: number; hrs: number; out: number; back: number; reason: string }> = [
  { wilaya: 'Algiers', code: '16', ret: 12, hrs: 22, out: 450, back: 200, reason: 'Unreachable' },
  { wilaya: 'Oran', code: '31', ret: 17, hrs: 31, out: 550, back: 250, reason: 'Changed mind' },
  { wilaya: 'Constantine', code: '25', ret: 21, hrs: 36, out: 600, back: 250, reason: 'Refused price' },
  { wilaya: 'Sétif', code: '19', ret: 19, hrs: 29, out: 550, back: 250, reason: 'Wrong size/spec' },
  { wilaya: 'Béjaïa', code: '06', ret: 16, hrs: 33, out: 550, back: 250, reason: 'Unreachable' },
  { wilaya: 'Annaba', code: '23', ret: 24, hrs: 42, out: 600, back: 300, reason: 'Late delivery' },
  { wilaya: 'Batna', code: '05', ret: 27, hrs: 46, out: 650, back: 300, reason: 'Refused price' },
  { wilaya: 'Blida', code: '09', ret: 11, hrs: 19, out: 400, back: 200, reason: 'Unreachable' },
  { wilaya: 'Tlemcen', code: '13', ret: 25, hrs: 44, out: 650, back: 300, reason: 'Fake order' },
  { wilaya: 'Ouargla', code: '30', ret: 33, hrs: 68, out: 850, back: 400, reason: 'Late delivery' },
];

const STAFF_NAMES = [
  'Nassim Taleb', 'Imene Bougherara', 'Youcef Guerfi', 'Khadija Amrani',
  'Adel Benseddik', 'Sonia Lakhal', 'Reda Yahiaoui', 'Feriel Mekki',
];

function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function buildDataset(spec: SeedSpec, index: number): StudioDataset {
  const r = (n: number) => seeded(index * 100 + n);

  const channels: DemoChannelRow[] = [
    { channel: 'Instagram', tag: 'ig_bio', leads: 140 + Math.round(r(1) * 90), customers: 22 + Math.round(r(2) * 18), spendDzd: 48000, isOrganic: false },
    { channel: 'Walk-in / Location', tag: 'walk_in', leads: 95 + Math.round(r(3) * 60), customers: 34 + Math.round(r(4) * 22), spendDzd: 0, isOrganic: true },
    { channel: 'WhatsApp Referral', tag: 'wa_ref', leads: 62 + Math.round(r(5) * 40), customers: 28 + Math.round(r(6) * 16), spendDzd: 5000, isOrganic: true },
    { channel: 'Facebook Ads', tag: 'fb_ads', leads: 185 + Math.round(r(7) * 110), customers: 19 + Math.round(r(8) * 14), spendDzd: 64000, isOrganic: false },
    { channel: 'Google Maps', tag: 'gmaps', leads: 48 + Math.round(r(9) * 30), customers: 16 + Math.round(r(10) * 10), spendDzd: 0, isOrganic: true },
    { channel: 'TikTok Organic', tag: 'tiktok', leads: 74 + Math.round(r(11) * 55), customers: 9 + Math.round(r(12) * 11), spendDzd: 8000, isOrganic: true },
  ];

  const products: DemoProductRow[] = spec.items.map((it, i) => {
    const qty = Math.max(4, Math.round(14 + r(20 + i) * 70));
    const avgDaily = Math.max(0.2, Number((0.6 + r(30 + i) * 3.8).toFixed(1)));
    const daysInStock = it.daysOld ?? Math.round(18 + r(40 + i) * 125);
    const supCount = it.suppliers ?? (i % 3 === 0 ? 1 : 2);
    return {
      id: `${spec.id}-item-${i + 1}`,
      name: it.name,
      category: it.cat,
      priceDzd: it.price,
      unitCostDzd: it.cost,
      overheadDzd: Math.round(it.price * 0.08),
      commissionDzd: Math.round(it.price * 0.05),
      stockQty: qty,
      avgDailySales: avgDaily,
      leadTimeDays: 5 + (i % 4) * 3,
      daysInStock,
      daysSincePriceChange: 90 + Math.round(r(50 + i) * 360),
      monthlySalesQty: Math.round(avgDaily * 26),
      salesTrendPct: it.trend,
      launchedMonthsAgo: i === spec.items.length - 1 ? 3 : 8 + i * 5,
      supplierCount: supCount,
      primarySupplier: spec.suppliers[i % spec.suppliers.length],
      backupSupplier: supCount > 1 ? spec.suppliers[(i + 1) % spec.suppliers.length] : '',
      backupUnitCostDzd: Math.round(it.cost * (0.96 + r(60 + i) * 0.12)),
      lastPriceDriftPct: Math.round(-2 + r(70 + i) * 14),
      expiryRiskQty: i % 4 === 1 ? Math.max(2, Math.round(qty * 0.22)) : 0,
    };
  });

  const customers: DemoCustomerRow[] = CUSTOMER_POOL.slice(0, 20).map((name, i) => {
    const isTop = i < 2;
    const isVip = i < 6;
    const isAtRisk = i >= 12 && i < 16;
    const isDormant = i >= 16;
    const baseSpend = isTop
      ? Math.round(spec.revenueBase * 0.18 + r(80 + i) * spec.revenueBase * 0.06)
      : isVip
      ? Math.round(spec.revenueBase * 0.07 + r(80 + i) * 90000)
      : Math.round(28000 + r(80 + i) * 115000);
    const daysSince = isDormant ? 78 + i * 5 : isAtRisk ? 48 + i * 2 : 3 + i * 2;
    const overdueDays = i === 1 ? 74 : i === 3 ? 49 : i === 7 ? 35 : i === 10 ? 18 : i === 13 ? 95 : 0;
    const openBalance = overdueDays > 0 ? Math.round(baseSpend * (0.22 + r(90 + i) * 0.25)) : 0;
    return {
      id: `${spec.id}-cust-${i + 1}`,
      name: isTop && spec.clientPrefix ? `${name} (${spec.clientPrefix})` : name,
      phone: `05${50 + (i % 49)}${String(110000 + i * 4321).slice(0, 6)}`,
      city: WILAYAS[i % WILAYAS.length].wilaya,
      lifetimeSpendDzd: baseSpend,
      orders90d: isDormant ? 0 : isAtRisk ? 1 : 3 + Math.round(r(95 + i) * 9),
      daysSinceLastOrder: daysSince,
      marginDzd: Math.round(baseSpend * ((spec.grossMarginPct + (i % 5 === 4 ? -12 : 4)) / 100)),
      segment: isVip ? 'vip' : isDormant ? 'dormant' : isAtRisk ? 'at_risk' : 'loyal',
      openBalanceDzd: openBalance,
      overdueDays,
      csat: Number((3.3 + r(105 + i) * 1.7).toFixed(1)),
    };
  });

  const quotes: DemoQuoteRow[] = [
    { id: 'Q-2401', client: customers[0].name, amountDzd: Math.round(spec.items[0].price * 4), costDzd: Math.round(spec.items[0].cost * 4), hoursSilent: 62, status: 'sent', hasDeposit: false, selfServe: false },
    { id: 'Q-2402', client: customers[2].name, amountDzd: Math.round(spec.items[1].price * 2), costDzd: Math.round(spec.items[1].cost * 2), hoursSilent: 91, status: 'sent', hasDeposit: false, selfServe: true },
    { id: 'Q-2403', client: customers[4].name, amountDzd: Math.round(spec.items[2].price * 3), costDzd: Math.round(spec.items[2].cost * 3), hoursSilent: 18, status: 'sent', hasDeposit: true, selfServe: false },
    { id: 'Q-2404', client: customers[6].name, amountDzd: Math.round(spec.items[0].price * 2), costDzd: Math.round(spec.items[0].cost * 2.15), hoursSilent: 0, status: 'won', hasDeposit: true, selfServe: true },
    { id: 'Q-2405', client: customers[8].name, amountDzd: Math.round(spec.items[1].price * 5), costDzd: Math.round(spec.items[1].cost * 5), hoursSilent: 0, status: 'lost', lostReason: 'Price too high', hasDeposit: false, selfServe: false },
    { id: 'Q-2406', client: customers[9].name, amountDzd: Math.round(spec.items[3].price * 3), costDzd: Math.round(spec.items[3].cost * 3), hoursSilent: 0, status: 'lost', lostReason: 'Reply too slow', hasDeposit: false, selfServe: false },
    { id: 'Q-2407', client: customers[11].name, amountDzd: Math.round(spec.items[2].price * 2), costDzd: Math.round(spec.items[2].cost * 2), hoursSilent: 0, status: 'lost', lostReason: 'No follow-up', hasDeposit: false, selfServe: false },
    { id: 'Q-2408', client: customers[12].name, amountDzd: Math.round(spec.items[4 % spec.items.length].price * 4), costDzd: Math.round(spec.items[4 % spec.items.length].cost * 4), hoursSilent: 54, status: 'sent', hasDeposit: false, selfServe: false },
  ];

  const suppliers: DemoSupplierRow[] = spec.suppliers.map((name, i) => ({
    id: `${spec.id}-sup-${i + 1}`,
    name,
    annualSpendDzd: Math.round(spec.revenueBase * (3.2 - i * 0.55)),
    paymentDaysDpo: i === 0 ? 15 : 30 + i * 10,
    onTimePct: Math.round(76 + r(120 + i) * 21),
    priceDriftPct: Math.round(2 + r(130 + i) * 14),
    daysSinceReview: 95 + i * 75,
    hasAlternative: i % 2 === 1,
    contractRenewalDays: 38 + i * 44,
  }));

  const codWilayas: DemoCodWilayaRow[] = WILAYAS.slice(0, 8).map((w, i) => {
    const orders = 28 + Math.round(r(140 + i) * 65);
    const returned = Math.round(orders * (w.ret / 100));
    return {
      wilaya: w.wilaya,
      code: w.code,
      orders,
      delivered: orders - returned,
      returned,
      avgDeliveryHours: w.hrs,
      outboundFeeDzd: w.out,
      returnPenaltyDzd: w.back,
      adCpaDzd: 520 + (i % 3) * 80,
      stopDeskSharePct: 18 + (i % 4) * 12,
      topReason: w.reason,
    };
  });

  const staff: DemoStaffRow[] = STAFF_NAMES.slice(0, 6).map((name, i) => {
    const skills: Record<string, 0 | 1 | 2 | 3> = {};
    spec.skills.forEach((sk, sIdx) => {
      const val = ((i + sIdx * 2) % 4) as 0 | 1 | 2 | 3;
      skills[sk] = i === 0 && sIdx < 2 ? 3 : val;
    });
    return {
      id: `${spec.id}-staff-${i + 1}`,
      name,
      role: spec.staffRoles[i % spec.staffRoles.length],
      monthlyCostDzd: Math.round((spec.payrollBase / 6) * (1.25 - i * 0.08)),
      weeklyRevenueDzd: Math.round((spec.revenueBase / 24) * (1.2 - i * 0.1)),
      attendancePct: Math.round(88 + r(160 + i) * 11),
      onboardingPct: i === 5 ? 45 : i === 4 ? 75 : 100,
      isBackupForCritical: i < 3,
      skills,
    };
  });

  const assets: DemoAssetRow[] = spec.assets.map((name, i) => {
    const val = 480000 + i * 320000;
    const repair = i === 1 ? Math.round(val * 0.62) : Math.round(val * (0.14 + i * 0.08));
    return {
      id: `${spec.id}-asset-${i + 1}`,
      name,
      assetValueDzd: val,
      downtimeHoursMo: i === 1 ? 19 : 3 + i * 4,
      hourlyOutputLossDzd: Math.round(spec.revenueBase / 260),
      cumulativeRepairDzd: repair,
      preventiveCount: i === 1 ? 1 : 4,
      breakdownCount: i === 1 ? 5 : 1 + (i % 2),
      nextServiceDays: i === 0 ? 5 : 18 + i * 16,
      sparePartOwner: i === 2 ? 'Unassigned' : staff[i % staff.length].name,
      sparesBelowMin: i === 1 ? 3 : i === 2 ? 2 : 0,
    };
  });

  const branches: DemoBranchRow[] = [
    {
      id: `${spec.id}-br-1`,
      name: spec.branchNames[0],
      city: 'Algiers',
      monthlyRevenueDzd: Math.round(spec.revenueBase * 0.64),
      grossMarginPct: spec.grossMarginPct + 2,
      fixedCostsDzd: Math.round(spec.fixedCostsBase * 0.6),
      monthlyRentDzd: Math.round(spec.rentBase * 0.62),
      surfaceM2: spec.surfaceM2,
      walkInSharePct: 52,
      hasBackupManager: true,
    },
    {
      id: `${spec.id}-br-2`,
      name: spec.branchNames[1],
      city: 'Oran',
      monthlyRevenueDzd: Math.round(spec.revenueBase * 0.36),
      grossMarginPct: spec.grossMarginPct - 4,
      fixedCostsDzd: Math.round(spec.fixedCostsBase * 0.4),
      monthlyRentDzd: Math.round(spec.rentBase * 0.38),
      surfaceM2: Math.round(spec.surfaceM2 * 0.8),
      walkInSharePct: 38,
      hasBackupManager: false,
    },
  ];

  // 7 days (Sat..Fri Algeria week) x 12 hours (08:00..19:00)
  const hourlyFillMatrix: number[][] = Array.from({ length: 7 }, (_, d) =>
    Array.from({ length: 12 }, (_, h) => {
      const peak = (h >= 2 && h <= 4) || (h >= 7 && h <= 10);
      const isWeekend = d === 6; // Friday slower morning
      const base = isWeekend ? (h < 5 ? 18 : 58) : peak ? 78 : 34;
      return Math.min(98, Math.max(8, Math.round(base + (r(200 + d * 12 + h) - 0.5) * 28)));
    })
  );

  const monthlySeasonality = [82, 86, 118, 95, 102, 114, 74, 68, 122, 106, 108, 125];

  const weeklyRev = Math.round(spec.revenueBase / 4);
  const weeklyFixed = Math.round(spec.fixedCostsBase / 4);
  const weeklyCogs = Math.round((spec.revenueBase * (1 - spec.grossMarginPct / 100)) / 4);

  const inflows = Array.from({ length: 12 }, (_, w) =>
    Math.round(weeklyRev * (0.85 + Math.sin(w * 0.7) * 0.16 + (w === 8 ? 0.18 : 0)))
  );
  const fixedOutflows = Array.from({ length: 12 }, (_, w) =>
    w % 4 === 0 ? Math.round(weeklyFixed * 1.45) : Math.round(weeklyFixed * 0.85)
  );
  const supplierOutflows = Array.from({ length: 12 }, (_, w) =>
    w % 2 === 1 ? Math.round(weeklyCogs * 1.18) : Math.round(weeklyCogs * 0.82)
  );
  const taxOutflows = Array.from({ length: 12 }, (_, w) =>
    w === 2 || w === 6 || w === 10 ? Math.round(spec.revenueBase * 0.09) : 0
  );

  const receivables = Math.round(spec.revenueBase * (spec.dsoDays / 30));
  const payables = Math.round(spec.revenueBase * (1 - spec.grossMarginPct / 100) * (spec.dpoDays / 30));

  return {
    source: 'demo',
    businessName: spec.businessName,
    currency: 'DZD',
    liveMeta: {
      hasLiveSales: false,
      hasLiveCustomers: false,
      hasLiveItems: false,
      hasLiveStaff: false,
      hasLiveBranches: false,
      liveRecordCount: 0,
    },
    summary: {
      monthlyRevenueDzd: spec.revenueBase,
      grossMarginPct: spec.grossMarginPct,
      monthlyFixedCostsDzd: spec.fixedCostsBase,
      monthlyPayrollDzd: spec.payrollBase,
      cashOnHandDzd: spec.cashBase,
      ownerPersonalDrawDzd: Math.round(spec.revenueBase * 0.075),
      plannedOwnerSalaryDzd: Math.round(spec.fixedCostsBase * 0.22),
      receivablesDzd: receivables,
      payablesDzd: payables,
      dsoDays: spec.dsoDays,
      dpoDays: spec.dpoDays,
      avgMonthlyOrders: Math.round(spec.revenueBase / Math.max(1500, spec.items[0].price)),
      sameDayInvoicePct: 68,
      depositCollectedPct: 44,
      invoicedSaleCoveragePct: 74,
      discountGivenDzd: Math.round(spec.revenueBase * 0.068),
      pctSalesDiscounted: 34,
      cashVarianceMonthlyDzd: -18500,
      flaggedClosuresMo: 4,
      stockShrinkageDzd: Math.round(spec.revenueBase * 0.024),
      unapprovedVoidsCount: 9,
      sodRiskAlerts: 2,
      expectedDrawerCashDzd: 142500,
      medianFirstResponseMin: 47,
      leadConversionPct: 24,
      repeatBuyerPct: 41,
      openComplaints: 5,
      complaintResolutionHours: 19,
      avgCsat: 4.1,
      fullPriceWinPct: 66,
      noShowRatePct: 16,
      lostFromNoShowsDzd: Math.round(spec.revenueBase * 0.062),
      otifPct: 79,
      reworkCountMo: 7,
      reworkCostDzd: Math.round(spec.revenueBase * 0.031),
      firstPassYieldPct: 86,
      lateEnteredRecordsPct: 28,
      weeklyReviewStreak: 2,
      duplicateRecords: 14,
      mfaCoveragePct: 50,
      staleAccounts: 3,
      missingSignedDocPct: 26,
      daysSinceLastBackup: 19,
      ownerWeeklyHours: 61,
      ownerActiveDaysStreak: 16,
      afterHoursActionsWk: 14,
      lowValueEscalationsWk: 11,
      decisionTurnaroundHours: 29,
      pendingCoOwnerDecisions: 3,
      ownerRoutineTasksCount: 9,
      totalOpenTasksCount: 22,
      urgentFirefightingPct: 42,
      taskReworkPct: 18,
      ordersModifiedAfterDispatch: 6,
      briefingReadReceiptPct: 62,
      templateTaskPct: 48,
      momentum14dPct: -8,
      unsignedContractsCount: 7,
      missingTaxIdsCount: 5,
      accountantReadinessPct: 64,
      annualTurnoverPct: 28,
      replacementCostDzd: Math.round((spec.payrollBase / 6) * 3.5),
      repeatedQuestionsPerWk: 17,
      daysSinceLastNewOffer: 138,
    },
    channels,
    products,
    customers,
    quotes,
    suppliers,
    codWilayas,
    staff,
    skillNames: spec.skills,
    assets,
    branches,
    hourlyFillMatrix,
    monthlySeasonality,
    weeklyForecastBaseline: {
      inflows,
      fixedOutflows,
      supplierOutflows,
      taxOutflows,
    },
  };
}

const SPECS: SeedSpec[] = [
  {
    id: 'pos_inventory',
    name: L('Retail, Café & Restaurant', 'Commerce, Café & Restaurant', 'التجزئة والمقاهي والمطاعم'),
    shortLabel: L('Retail & Café', 'Commerce', 'تجزئة ومقهى'),
    tagline: L('Stop cash-drawer variance, dead shelf stock, and silent discounts.', 'Évitez les écarts de caisse, le stock mort et les remises cachées.', 'أوقف فروقات الصندوق والمخزون الراكد والخصومات الصامتة.'),
    businessName: 'Comptoir El Bahia (Demo)',
    leadVerbs: ['guard', 'buy', 'price', 'fill', 'ship', 'locate'],
    terms: {
      unit: L('SKU / Dish', 'Article / Plat', 'صنف'),
      client: L('Customer', 'Client', 'عميل'),
      staff: L('Cashier / Server', 'Caissier / Serveur', 'كاشير / نادل'),
      job: L('Order / Ticket', 'Ticket / Commande', 'طلب'),
      asset: L('Oven / Fridge / POS', 'Four / Frigo / Caisse', 'فرن / ثلاجة / جهاز'),
      supplier: L('Wholesaler', 'Grossiste', 'مورد'),
    },
    revenueBase: 2850000,
    grossMarginPct: 38,
    fixedCostsBase: 690000,
    payrollBase: 360000,
    cashBase: 920000,
    rentBase: 240000,
    surfaceM2: 145,
    dsoDays: 12,
    dpoDays: 22,
    items: [
      { name: 'Espresso Blend 1kg', cat: 'Coffee', price: 3400, cost: 2100, trend: 18, suppliers: 2 },
      { name: 'Olive Oil Kabylie 5L', cat: 'Grocery', price: 5900, cost: 4300, trend: 9, suppliers: 1 },
      { name: 'Artisan Gift Box', cat: 'Seasonal', price: 4800, cost: 3400, trend: -46, daysOld: 118, suppliers: 1 },
      { name: 'Matcha Latte Pack', cat: 'Beverage', price: 1450, cost: 720, trend: 32, daysOld: 14, suppliers: 2 },
      { name: 'Ceramic Mug Set', cat: 'Merch', price: 2900, cost: 2050, trend: -42, daysOld: 135, suppliers: 1 },
      { name: 'Iced Breakfast Combo', cat: 'Menu', price: 1600, cost: 820, trend: 24, suppliers: 2 },
    ],
    suppliers: ['Sarl AgroMed', 'EURL Café Atlas', 'Distribution Mitidja', 'Import Maghreb Food'],
    assets: ['La Marzocco Espresso', 'Cold Room #1', 'POS Terminal Main', 'Deck Oven Pro'],
    skills: ['Cash Close', 'Opening Prep', 'Inventory Count', 'VIP Service'],
    staffRoles: ['Manager', 'Head Cashier', 'Barista', 'Stock Clerk', 'Server', 'Delivery Runner'],
    branchNames: ['Alger Centre', 'Oran Front de Mer'],
    clientPrefix: 'B2B Office',
  },
  {
    id: 'membership_session',
    name: L('Gyms, Clubs & Courts', 'Salles de sport & Clubs', 'النوادي الرياضية'),
    shortLabel: L('Gyms & Clubs', 'Sport & Club', 'نوادي رياضية'),
    tagline: L('Cut silent member churn, fill empty court hours, protect trainer margins.', 'Réduisez le churn, remplissez les créneaux creux et suivez les coachs.', 'قلص تسرب الأعضاء واملأ الأوقات الفارغة.'),
    businessName: 'Pulse Club Hydra (Demo)',
    leadVerbs: ['keep', 'fill', 'attract', 'renew', 'maintain', 'hire'],
    terms: {
      unit: L('Pass / Pack', 'Abonnement', 'اشتراك'),
      client: L('Member', 'Adhérent', 'عضو'),
      staff: L('Coach / Front Desk', 'Coach / Accueil', 'مدرب / استقبال'),
      job: L('Session / Class', 'Séance', 'حصة'),
      asset: L('Treadmill / Court', 'Tapis / Terrain', 'جهاز / ملعب'),
      supplier: L('Equipment Vendor', 'Fournisseur Matériel', 'مورد معدات'),
    },
    revenueBase: 1950000,
    grossMarginPct: 62,
    fixedCostsBase: 820000,
    payrollBase: 410000,
    cashBase: 1120000,
    rentBase: 320000,
    surfaceM2: 680,
    dsoDays: 8,
    dpoDays: 30,
    items: [
      { name: 'Monthly All-Access', cat: 'Membership', price: 6500, cost: 1800, trend: 12 },
      { name: 'Annual Gold Pass', cat: 'Membership', price: 58000, cost: 14000, trend: 22 },
      { name: 'Padel Court 90m', cat: 'Court', price: 4800, cost: 1200, trend: 35 },
      { name: 'Personal Training 10x', cat: 'Coaching', price: 24000, cost: 13500, trend: 6 },
      { name: 'Whey Isolate Tub', cat: 'Pro Shop', price: 13500, cost: 10200, trend: -44, daysOld: 104, suppliers: 1 },
      { name: 'Off-Peak Morning Pass', cat: 'Promo', price: 3900, cost: 900, trend: 28 },
    ],
    suppliers: ['FitGear Algeria', 'NutriPro DZ', 'PadelCourts Med', 'CleanCare Pro'],
    assets: ['Treadmill Bank A', 'Padel Court #1', 'HVLS Cooling Unit', 'Smart Turnstile'],
    skills: ['Front Desk Scan', 'Trial Close', 'Equipment Reset', 'Safety First Aid'],
    staffRoles: ['Club Manager', 'Head Coach', 'Receptionist', 'Padel Coach', 'Tech Staff', 'Sales Lead'],
    branchNames: ['Hydra Flagship', 'Oran Canastel'],
    clientPrefix: 'Corporate Group',
  },
  {
    id: 'appointment_service',
    name: L('Salons, Spas & Hammams', 'Salons, Spas & Hammams', 'الصالونات والسبا'),
    shortLabel: L('Salons & Spas', 'Salons', 'صالونات'),
    tagline: L('Fill slow chairs, stop no-shows, turn first visits into loyal VIPs.', 'Remplissez les fauteuils, réduisez les no-shows et fidélisez.', 'املأ الكراسي الفارغة وقلل التغيب.'),
    businessName: 'Maison Ambre Spa (Demo)',
    leadVerbs: ['fill', 'keep', 'win', 'price', 'attract', 'hire'],
    terms: {
      unit: L('Service / Pack', 'Prestation', 'خدمة'),
      client: L('Client', 'Cliente', 'عميلة'),
      staff: L('Stylist / Therapist', 'Coiffeur / Praticienne', 'أخصائية'),
      job: L('Appointment', 'Rendez-vous', 'موعد'),
      asset: L('Chair / Cabin', 'Fauteuil / Cabine', 'كرسي / غرفة'),
      supplier: L('Cosmetics Supplier', 'Fournisseur Cosmétique', 'مورد تجميل'),
    },
    revenueBase: 1420000,
    grossMarginPct: 58,
    fixedCostsBase: 510000,
    payrollBase: 290000,
    cashBase: 640000,
    rentBase: 170000,
    surfaceM2: 180,
    dsoDays: 4,
    dpoDays: 25,
    items: [
      { name: 'Signature Balayage', cat: 'Hair', price: 14500, cost: 5200, trend: 16 },
      { name: 'Hammam Royal Pack', cat: 'Spa', price: 9500, cost: 2800, trend: 21 },
      { name: 'Bridal Beauty Package', cat: 'Pack', price: 48000, cost: 15500, trend: 11 },
      { name: 'Keratin Express', cat: 'Treatment', price: 12000, cost: 6800, trend: -38, daysOld: 98, suppliers: 1 },
      { name: 'HydraFacial Session', cat: 'Care', price: 8500, cost: 3100, trend: 34 },
      { name: 'Argan Care Serum', cat: 'Retail', price: 4200, cost: 2300, trend: -41, daysOld: 110, suppliers: 1 },
    ],
    suppliers: ['Beauté Import DZ', 'BioArgan Coop', 'LuxeCabin Pro', 'PharmaDerm'],
    assets: ['Steam Generator #1', 'Color Bar Station', 'HydraFacial Device', 'Chair Bank 1–4'],
    skills: ['Intake Consult', 'Chair Reset', 'Upsell Ritual', 'No-Show Follow-Up'],
    staffRoles: ['Salon Lead', 'Senior Stylist', 'Spa Therapist', 'Colorist', 'Receptionist', 'Assistant'],
    branchNames: ['Dely Ibrahim', 'Sidi Yahia'],
    clientPrefix: 'VIP Bridal',
  },
  {
    id: 'education_cohort',
    name: L('Academies, Schools & Training', 'Écoles & Centres de formation', 'المدارس ومراكز التدريب'),
    shortLabel: L('Academies', 'Formations', 'أكاديميات'),
    tagline: L('Fill cohorts above break-even and collect tuition installments on time.', 'Remplissez vos groupes au-delà du seuil et encaissez les tranches.', 'املأ الأفواج وحصّل الأقساط في وقتها.'),
    businessName: 'Académie Savoir Plus (Demo)',
    leadVerbs: ['fill', 'collect', 'keep', 'renew', 'train', 'hire'],
    terms: {
      unit: L('Course / Cohort', 'Formation / Groupe', 'دورة / فوج'),
      client: L('Student / Parent', 'Élève / Parent', 'طالب / ولي أمر'),
      staff: L('Instructor', 'Formateur', 'أستاذ / مدرب'),
      job: L('Session / Term', 'Séance / Trimestre', 'حصة / فصل'),
      asset: L('Classroom / Lab', 'Salle / Labo', 'قاعة / مخبر'),
      supplier: L('Content / Lab Vendor', 'Éditeur / Fournisseur', 'مورد مناهج'),
    },
    revenueBase: 2150000,
    grossMarginPct: 56,
    fixedCostsBase: 710000,
    payrollBase: 460000,
    cashBase: 980000,
    rentBase: 210000,
    surfaceM2: 340,
    dsoDays: 34,
    dpoDays: 18,
    items: [
      { name: 'English B2 Cohort (12w)', cat: 'Languages', price: 28000, cost: 11200, trend: 19 },
      { name: 'Python & Data Bootcamp', cat: 'Tech', price: 65000, cost: 28000, trend: 31 },
      { name: 'BAC Intensive Math', cat: 'Tutoring', price: 18000, cost: 7400, trend: 14 },
      { name: 'French DELF Prep', cat: 'Languages', price: 22000, cost: 9200, trend: -43, daysOld: 95 },
      { name: 'Executive Excel Lab', cat: 'Corporate', price: 42000, cost: 16500, trend: 22 },
      { name: 'Kids Robotics Club', cat: 'STEM', price: 15000, cost: 6800, trend: 29 },
    ],
    suppliers: ['Editions Casbah', 'LabKit Tech DZ', 'PrintPro Alger', 'CloudLearn'],
    assets: ['Computer Lab (18 PCs)', 'Smartboard Room A', 'Projector Suite B', 'Access Biometric'],
    skills: ['Roll Call', 'Lead Follow-Up', 'Installment Call', 'Parent Report'],
    staffRoles: ['Academic Director', 'Lead Trainer', 'Admissions', 'Vacataire Trainer', 'Coordinator', 'Admin'],
    branchNames: ['Bab Ezzouar', 'Constantine Zouaghi'],
    clientPrefix: 'Corporate Training',
  },
  {
    id: 'project_milestone',
    name: L('Agencies & Multi-Role PM', 'Agences & Projets', 'الوكالات وإدارة المشاريع'),
    shortLabel: L('Agencies & PM', 'Agences / PM', 'وكالات ومشاريع'),
    tagline: L('Protect quoted margins, stop scope creep, and deliver milestones on time.', 'Protégez vos marges devisées, stoppez le hors-périmètre et livrez à l’heure.', 'احمِ هامش المشاريع وأوقف إعادة العمل.'),
    businessName: 'Studio Atlas Digital (Demo)',
    leadVerbs: ['price', 'deliver', 'collect', 'delegate', 'coordinate', 'anticipate'],
    terms: {
      unit: L('Deliverable / Retainer', 'Livrable / Forfait', 'مخرج / عقد'),
      client: L('Client Account', 'Client / Compte', 'عميل'),
      staff: L('Lead / Creative', 'Chef de projet / Créa', 'قائد / مصمم'),
      job: L('Project / Sprint', 'Projet / Jalon', 'مشروع / مرحلة'),
      asset: L('Workstation / Gear', 'Poste / Équipement', 'محطة عمل'),
      supplier: L('Subcontractor / Print', 'Sous-traitant / Print', 'متعاقد ثانوي'),
    },
    revenueBase: 3650000,
    grossMarginPct: 49,
    fixedCostsBase: 1080000,
    payrollBase: 720000,
    cashBase: 1450000,
    rentBase: 260000,
    surfaceM2: 220,
    dsoDays: 56,
    dpoDays: 20,
    items: [
      { name: 'Brand Identity Sprint', cat: 'Design', price: 420000, cost: 185000, trend: 14 },
      { name: 'Product Launch Event', cat: 'Events', price: 1150000, cost: 690000, trend: 21 },
      { name: 'Monthly Social Retainer', cat: 'Retainer', price: 180000, cost: 82000, trend: 28 },
      { name: 'Print Booth Kit', cat: 'Print', price: 240000, cost: 158000, trend: -36, daysOld: 92, suppliers: 1 },
      { name: 'Field Activation Crew', cat: 'Ops', price: 380000, cost: 245000, trend: 9 },
      { name: 'Web Funnel Build', cat: 'Tech', price: 540000, cost: 220000, trend: 33 },
    ],
    suppliers: ['Imprimerie El Amal', 'Son & Lumière Pro', 'Freelance Collective', 'Stand Expo DZ'],
    assets: ['Edit Suite Mac M3', 'Cinema Camera Kit', 'Event Truss Rig', 'Color Proof Printer'],
    skills: ['Brief Scoping', 'BAT QA', 'Client Approval', 'Time Logging'],
    staffRoles: ['Managing Director', 'Project Lead', 'Art Director', 'Field Supervisor', 'HR Talent', 'Accountant'],
    branchNames: ['Val d’Hydra HQ', 'Oran Bureau Ouest'],
    clientPrefix: 'Enterprise Key',
  },
  {
    id: 'rental_booking',
    name: L('Venues, Halls & Equipment', 'Salles, Espaces & Location', 'تأجير القاعات والمعدات'),
    shortLabel: L('Venues & Rental', 'Locations', 'قاعات ومعدات'),
    tagline: L('Maximize weekday occupancy, lock deposits, track asset damage costs.', 'Optimisez l’occupation semaine, sécurisez les cautions et suivez la casse.', 'ارفع إشغال أيام الأسبوع واحجز العربون.'),
    businessName: 'Espace Aurès Events (Demo)',
    leadVerbs: ['fill', 'collect', 'maintain', 'price', 'win', 'protect'],
    terms: {
      unit: L('Hall / Unit', 'Salle / Équipement', 'قاعة / وحدة'),
      client: L('Renter', 'Locataire', 'مستأجر'),
      staff: L('Host / Tech', 'Régisseur / Accueil', 'مشرف / تقني'),
      job: L('Booking', 'Réservation', 'حجز'),
      asset: L('Space / Audio Rig', 'Salle / Sono', 'قاعة / صوتيات'),
      supplier: L('Catering / Maint.', 'Traiteur / Maintenance', 'مورد خدمات'),
    },
    revenueBase: 2400000,
    grossMarginPct: 60,
    fixedCostsBase: 860000,
    payrollBase: 320000,
    cashBase: 1280000,
    rentBase: 350000,
    surfaceM2: 520,
    dsoDays: 18,
    dpoDays: 24,
    items: [
      { name: 'Wedding Hall Weekend', cat: 'Events', price: 320000, cost: 95000, trend: 18 },
      { name: 'Seminar Room Half-Day', cat: 'Corporate', price: 42000, cost: 11000, trend: 26 },
      { name: 'Coworking Desk Month', cat: 'Office', price: 18000, cost: 6500, trend: 12 },
      { name: 'Stage Audio Package', cat: 'Equipment', price: 65000, cost: 24000, trend: -18, suppliers: 1 },
      { name: 'Photo Studio Day', cat: 'Studio', price: 29000, cost: 9500, trend: 29 },
      { name: 'Weekday Promo Pack', cat: 'Corporate', price: 28000, cost: 8000, trend: 34 },
    ],
    suppliers: ['ClimService DZ', 'ElectroEvent', 'Nettoyage Prestige', 'Sécurité Atlas'],
    assets: ['Grand Hall HVAC', 'Audio Line Array', 'Backup Generator', 'Lighting Grid A'],
    skills: ['Check-In Inspect', 'Deposit Hold', 'Turnaround Reset', 'Contract Sign'],
    staffRoles: ['Venue Manager', 'Booking Agent', 'Tech Supervisor', 'Host', 'Maintenance', 'Cleaner Lead'],
    branchNames: ['Cheraga Grand Hall', 'Annaba Bay Room'],
    clientPrefix: 'Agency Partner',
  },
  {
    id: 'freelance_solo',
    name: L('Consultants & Solo Pros', 'Indépendants & Consultants', 'المستقلون والخبراء'),
    shortLabel: L('Solo / Freelance', 'Freelance', 'عمل حر'),
    tagline: L('Raise effective hourly rate, chase silent quotes, protect your rest days.', 'Augmentez votre taux horaire réel, relancez les devis et protégez vos repos.', 'ارفع سعرك الساعي واحمِ أيام راحتك.'),
    businessName: 'Amine Advisory (Demo)',
    leadVerbs: ['price', 'win', 'collect', 'rest', 'stand_out', 'anticipate'],
    terms: {
      unit: L('Package / Hour', 'Forfait / Heure', 'باقة / ساعة'),
      client: L('Client', 'Client', 'عميل'),
      staff: L('Partner / Helper', 'Prestataire', 'مساعد'),
      job: L('Mission', 'Mission', 'مهمة'),
      asset: L('Laptop / Tool', 'Outil / Logiciel', 'أداة / جهاز'),
      supplier: L('Tool / Subcontract', 'Outil / Sous-traitant', 'أداة / متعاقد'),
    },
    revenueBase: 680000,
    grossMarginPct: 78,
    fixedCostsBase: 195000,
    payrollBase: 85000,
    cashBase: 460000,
    rentBase: 45000,
    surfaceM2: 32,
    dsoDays: 42,
    dpoDays: 10,
    items: [
      { name: 'Restructuring Diagnostic', cat: 'Advisory', price: 145000, cost: 28000, trend: 22 },
      { name: 'Monthly CFO Retainer', cat: 'Retainer', price: 95000, cost: 18000, trend: 31 },
      { name: 'Pitch Deck Overhaul', cat: 'Deliverable', price: 75000, cost: 14000, trend: 10 },
      { name: '1-Day Team Workshop', cat: 'Training', price: 120000, cost: 24000, trend: 18 },
      { name: 'Quick Audit Call', cat: 'Entry', price: 18000, cost: 4000, trend: -40, daysOld: 96 },
      { name: 'Async Strategy Sprint', cat: 'New', price: 65000, cost: 12000, trend: 36 },
    ],
    suppliers: ['Cloud Hosting', 'Accounting CPA', 'Print Express', 'Design Partner'],
    assets: ['Primary Workstation', 'Portable Audio Kit', 'Presentation Rig', 'Cloud Backup NAS'],
    skills: ['Discovery Call', 'Proposal Write', 'Invoice Chase', 'SOP Capture'],
    staffRoles: ['Principal', 'VA Assistant', 'Bookkeeper', 'Researcher', 'Designer', 'Dev Support'],
    branchNames: ['Home Office Alger', 'Partner Desk Oran'],
    clientPrefix: 'Retainer Lead',
  },
  {
    id: 'trading_commercial',
    name: L('Wholesale, Import & B2B', 'Négoce, Import & Distribution', 'الجملة والاستيراد'),
    shortLabel: L('Wholesale B2B', 'Négoce B2B', 'تجارة الجملة'),
    tagline: L('Close the 60d/15d cash gap, unlock dead warehouse stock, protect rep margins.', 'Réduisez l’écart 60j/15j, libérez le stock mort et cadrez les remises.', 'أغلق فجوة التحصيل وحرّر المخزون الراكد.'),
    businessName: 'Maghreb Trade Distribution (Demo)',
    leadVerbs: ['collect', 'buy', 'negotiate', 'price', 'anticipate', 'guard'],
    terms: {
      unit: L('Pallet / SKU', 'Palette / Référence', 'صنف / طبلية'),
      client: L('B2B Account', 'Compte B2B', 'عميل جملة'),
      staff: L('Sales Rep / Depot', 'Commercial / Dépôt', 'مندوب / مخزن'),
      job: L('BL / Invoice', 'BL / Facture', 'فاتورة / وصل'),
      asset: L('Truck / Forklift', 'Camion / Chariot', 'شاحنة / رافعة'),
      supplier: L('Factory / Importer', 'Usine / Importateur', 'مصنع / مستورد'),
    },
    revenueBase: 9400000,
    grossMarginPct: 24,
    fixedCostsBase: 1450000,
    payrollBase: 680000,
    cashBase: 2150000,
    rentBase: 420000,
    surfaceM2: 850,
    dsoDays: 62,
    dpoDays: 19,
    items: [
      { name: 'Pro Cleaning Case 20L', cat: 'Hygiene', price: 14500, cost: 10900, trend: 14, suppliers: 2 },
      { name: 'Thermal Paper Box', cat: 'Supplies', price: 9800, cost: 7200, trend: 22, suppliers: 1 },
      { name: 'LED Floodlight 150W', cat: 'Hardware', price: 6200, cost: 4850, trend: -43, daysOld: 142, suppliers: 1 },
      { name: 'Stretch Film Roll 6x', cat: 'Packaging', price: 11200, cost: 8100, trend: 27, suppliers: 2 },
      { name: 'Safety Gloves Box', cat: 'PPE', price: 7600, cost: 5400, trend: 8, suppliers: 2 },
      { name: 'Eco Kraft Mailer 100x', cat: 'Packaging', price: 8900, cost: 6350, trend: 35, suppliers: 2 },
    ],
    suppliers: ['Sarl PlasticAlg', 'EuroImport Med', 'Chimie Pro Blida', 'Atlas Packaging'],
    assets: ['Diesel Forklift #1', 'Isuzu Box Truck', 'Rack Bay Zone B', 'Stretch Wrapper'],
    skills: ['Credit Check', 'FEFO Pick', 'BL Reconcile', 'Price Negotiate'],
    staffRoles: ['Commercial Dir.', 'Field Rep', 'Depot Chief', 'Accountant', 'Driver', 'Purchasing'],
    branchNames: ['Oued Smar Depot', 'Sétif Hub'],
    clientPrefix: 'Supermarket Chain',
  },
  {
    id: 'medical_clinic',
    name: L('Clinics & Practices', 'Cabinets & Cliniques médicales', 'العيادات الطبية'),
    shortLabel: L('Medical Clinic', 'Clinique', 'عيادة طبية'),
    tagline: L('Eliminate no-shows, protect patient records, keep devices running.', 'Réduisez les absences, sécurisez les dossiers et maintenez les appareils.', 'قلّل الغياب واحمِ ملفات المرضى والأجهزة.'),
    businessName: 'Clinique El Manar (Demo)',
    leadVerbs: ['fill', 'keep', 'formalise', 'protect', 'maintain', 'rest'],
    terms: {
      unit: L('Act / Consult', 'Acte / Consultation', 'كشف / فحص'),
      client: L('Patient', 'Patient', 'مريض'),
      staff: L('Doctor / Nurse', 'Médecin / Infirmier', 'طبيب / ممرض'),
      job: L('Consultation', 'Consultation', 'استشارة'),
      asset: L('Scanner / Unit', 'Appareil / Fauteuil', 'جهاز طبي'),
      supplier: L('Med Supply', 'Fournisseur Médical', 'مورد طبي'),
    },
    revenueBase: 3200000,
    grossMarginPct: 54,
    fixedCostsBase: 1120000,
    payrollBase: 760000,
    cashBase: 1380000,
    rentBase: 280000,
    surfaceM2: 310,
    dsoDays: 38,
    dpoDays: 24,
    items: [
      { name: 'Specialist Consultation', cat: 'Consult', price: 4500, cost: 1600, trend: 12 },
      { name: 'Ultrasound Scan', cat: 'Imaging', price: 6500, cost: 2400, trend: 18 },
      { name: 'Full Checkup Panel', cat: 'Lab', price: 11500, cost: 5200, trend: 25 },
      { name: 'Dental Scaling', cat: 'Care', price: 5500, cost: 2100, trend: 9 },
      { name: 'Physio 5-Session Pack', cat: 'Rehab', price: 16000, cost: 7400, trend: 22 },
      { name: 'Home Follow-Up Visit', cat: 'Care', price: 8500, cost: 4200, trend: -34, daysOld: 91 },
    ],
    suppliers: ['MedTech Algérie', 'BioLab Supply', 'SterilPro DZ', 'PharmaGross'],
    assets: ['Ultrasound Unit', 'Autoclave Sterilizer', 'ECG Station', 'Backup UPS Bank'],
    skills: ['Triage Intake', 'Chifa Entry', 'Sterilisation QC', 'Patient Recall'],
    staffRoles: ['Medical Lead', 'Associate Dr.', 'Head Nurse', 'Reception', 'Billing Officer', 'Biomed Tech'],
    branchNames: ['El Biar Clinic', 'Birkhadem Annex'],
    clientPrefix: 'Mutuelle Group',
  },
  {
    id: 'legal_accounting',
    name: L('Law Firms, Notaries & CPAs', 'Cabinets Juridiques & Comptables', 'مكاتب المحاماة والمحاسبة'),
    shortLabel: L('Legal & CPA', 'Juridique / CPA', 'قانون ومحاسبة'),
    tagline: L('Capture unbilled hours, secure signed mandates, hit every legal deadline.', 'Facturez tout le temps passé, sécurisez les mandats et tenez les délais.', 'حصّل الساعات غير المفوترة واضبط الآجال.'),
    businessName: 'Cabinet Khelil & Associés (Demo)',
    leadVerbs: ['collect', 'formalise', 'protect', 'delegate', 'win', 'price'],
    terms: {
      unit: L('Matter / Mandate', 'Dossier / Mandat', 'ملف / وكالة'),
      client: L('Client', 'Mandant', 'موكل'),
      staff: L('Associate / Clerk', 'Avocat / Collaborateur', 'محامٍ / مساعد'),
      job: L('Case / Filing', 'Dossier / Acte', 'قضية / إجراء'),
      asset: L('Vault / Archive', 'Archive / Coffre', 'أرشيف / خزنة'),
      supplier: L('Bailiff / Expert', 'Huissier / Expert', 'محضر / خبير'),
    },
    revenueBase: 2750000,
    grossMarginPct: 71,
    fixedCostsBase: 790000,
    payrollBase: 540000,
    cashBase: 1620000,
    rentBase: 210000,
    surfaceM2: 190,
    dsoDays: 58,
    dpoDays: 15,
    items: [
      { name: 'Company Creation Pack', cat: 'Corporate', price: 120000, cost: 28000, trend: 19 },
      { name: 'Annual Tax & G50 Retainer', cat: 'Tax', price: 240000, cost: 65000, trend: 26 },
      { name: 'Commercial Litigation', cat: 'Dispute', price: 380000, cost: 115000, trend: 11 },
      { name: 'Contract Review Bundle', cat: 'Advisory', price: 65000, cost: 18000, trend: 29 },
      { name: 'Notarial Transfer File', cat: 'Property', price: 95000, cost: 26000, trend: 7 },
      { name: 'Compliance Health Audit', cat: 'New', price: 155000, cost: 39000, trend: 34 },
    ],
    suppliers: ['Étude Huissier Alger', 'Traducteur Assermenté', 'LegalTech Cloud', 'ArchiveBox Pro'],
    assets: ['Encrypted Server NAS', 'Fireproof Deed Vault', 'High-Speed Scanner', 'Meeting AV'],
    skills: ['Mandate Sign', 'Deadline Audit', 'Trust Ledger', 'Archive Seal'],
    staffRoles: ['Managing Partner', 'Senior Associate', 'CPA Lead', 'Paralegal', 'Cash Secretary', 'Archivist'],
    branchNames: ['Alger Ben Aknoun', 'Oran Gambetta'],
    clientPrefix: 'Corporate Retainer',
  },
  {
    id: 'auto_garage',
    name: L('Auto Repair & Service Bays', 'Garages & Mécanique Auto', 'ورش إصلاح السيارات'),
    shortLabel: L('Auto Garage', 'Garage Auto', 'ورشة سيارات'),
    tagline: L('Stop costly comebacks, fill service bays, split parts vs. labor margins.', 'Réduisez les retours atelier, remplissez les ponts et suivez marge pièces/MO.', 'قلّل إعادة التصليح واملأ الجسور.'),
    businessName: 'Atelier Auto Plus (Demo)',
    leadVerbs: ['deliver', 'price', 'buy', 'fill', 'coordinate', 'keep'],
    terms: {
      unit: L('Service / Part', 'Intervention / Pièce', 'خدمة / قطعة'),
      client: L('Driver / Fleet', 'Client / Flotte', 'عميل / أسطول'),
      staff: L('Mechanic / Tech', 'Mécanicien / Technicien', 'ميكانيكي'),
      job: L('Repair Order', 'Ordre de Réparation', 'أمر تصليح'),
      asset: L('Lift Bay / Scanner', 'Pont / Valise Diag', 'رافعة / جهاز فحص'),
      supplier: L('Parts Distributor', 'Distributeur Pièces', 'مورد قطع'),
    },
    revenueBase: 2650000,
    grossMarginPct: 44,
    fixedCostsBase: 680000,
    payrollBase: 390000,
    cashBase: 890000,
    rentBase: 210000,
    surfaceM2: 420,
    dsoDays: 26,
    dpoDays: 20,
    items: [
      { name: 'Full Maintenance Service', cat: 'Service', price: 18500, cost: 9200, trend: 16, suppliers: 2 },
      { name: 'Timing Belt Kit', cat: 'Mechanical', price: 42000, cost: 24500, trend: 9, suppliers: 1 },
      { name: 'Diagnostic + Code Reset', cat: 'Diag', price: 4500, cost: 1100, trend: 31 },
      { name: 'Brake Pad & Disc Set', cat: 'Parts', price: 24000, cost: 14200, trend: 12, suppliers: 2 },
      { name: 'A/C Recharge Summer', cat: 'Seasonal', price: 8500, cost: 3400, trend: -38, daysOld: 95 },
      { name: 'Fleet Inspection Pack', cat: 'B2B', price: 32000, cost: 13500, trend: 28 },
    ],
    suppliers: ['AutoPièces Nord', 'EuroParts Alger', 'Huile Express DZ', 'Pneumatique Pro'],
    assets: ['Hydraulic Lift Bay #1', 'Hydraulic Lift Bay #2', 'OBD Pro Scanner', 'Tire Balancer'],
    skills: ['Diag Intake', 'Parts Check', 'QC Test Drive', 'Fleet Billing'],
    staffRoles: ['Workshop Chief', 'Lead Mechanic', 'Parts Clerk', 'Service Advisor', 'Electrician', 'Apprentice'],
    branchNames: ['Reghaia Atelier', 'Blida Service Bay'],
    clientPrefix: 'Fleet Contract',
  },
  {
    id: 'real_estate',
    name: L('Agencies & Property Mgmt', 'Agences Immobilières', 'الوكالات العقارية'),
    shortLabel: L('Real Estate', 'Immobilier', 'عقارات'),
    tagline: L('Respond fast to buyers, chase rent arrears, lock signed visit evidence.', 'Répondez vite, suivez les loyers impayés et sécurisez les bons de visite.', 'رد سريع، متابعة الإيجارات وتوثيق الزيارات.'),
    businessName: 'ImmoHorizon Algérie (Demo)',
    leadVerbs: ['win', 'collect', 'locate', 'protect', 'price', 'hire'],
    terms: {
      unit: L('Mandate / Unit', 'Mandat / Bien', 'عقار / وكالة'),
      client: L('Buyer / Tenant', 'Acquéreur / Locataire', 'مشتري / مستأجر'),
      staff: L('Agent', 'Agent Immobilier', 'وسيط عقاري'),
      job: L('Visit / Lease', 'Visite / Bail', 'زيارة / عقد'),
      asset: L('Office / Fleet', 'Agence / Véhicule', 'مكتب / سيارة'),
      supplier: L('Notary / Maint.', 'Notaire / Maintenance', 'موثق / صيانة'),
    },
    revenueBase: 3100000,
    grossMarginPct: 64,
    fixedCostsBase: 760000,
    payrollBase: 410000,
    cashBase: 1750000,
    rentBase: 250000,
    surfaceM2: 165,
    dsoDays: 44,
    dpoDays: 14,
    items: [
      { name: 'F4 Exclusive Sale Fee', cat: 'Sales', price: 480000, cost: 140000, trend: 18 },
      { name: 'Commercial Lease Setup', cat: 'Lease', price: 180000, cost: 52000, trend: 22 },
      { name: 'Annual Property Mgmt', cat: 'Mgmt', price: 96000, cost: 28000, trend: 29 },
      { name: 'Villa Valuation Pack', cat: 'Advisory', price: 35000, cost: 11000, trend: 11 },
      { name: 'Syndic Building Mgmt', cat: 'Syndic', price: 210000, cost: 88000, trend: 14 },
      { name: 'Virtual Tour Shoot', cat: 'Marketing', price: 28000, cost: 14500, trend: -32, daysOld: 92 },
    ],
    suppliers: ['Étude Notariale', 'Portail ImmoAds', 'ProPhoto Media', 'Rénov Express'],
    assets: ['Agency Display Wall', 'Field Agent Car #1', 'Drone Camera Kit', 'Archive Safe'],
    skills: ['Lead Speed', 'Bon de Visite', 'Arrears Chase', 'Lease Renewal'],
    staffRoles: ['Agency Dir.', 'Senior Broker', 'Rental Manager', 'Listing Agent', 'Legal Admin', 'Coordinator'],
    branchNames: ['Hydra Boutique', 'Béjaïa Centre'],
    clientPrefix: 'Landlord Portfolio',
  },
  {
    id: 'manufacturing_production',
    name: L('Factories & Workshops', 'Industrie & Production', 'المصانع والورش'),
    shortLabel: L('Manufacturing', 'Production', 'تصنيع وإنتاج'),
    tagline: L('Cut scrap and machine downtime, know true unit cost vs. BOM.', 'Réduisez rebuts et pannes, suivez le coût réel face à la nomenclature.', 'قلّل الهالك والأعطال واعرف التكلفة الحقيقية.'),
    businessName: 'Atelier Métal & Pack (Demo)',
    leadVerbs: ['buy', 'maintain', 'deliver', 'price', 'guard', 'budget'],
    terms: {
      unit: L('SKU / Batch', 'Lot / Produit Fini', 'دفعة / منتج'),
      client: L('Distributor', 'Distributeur', 'موزع'),
      staff: L('Operator / QC', 'Opérateur / Qualité', 'عامل / مراقب'),
      job: L('Work Order (OF)', 'Ordre de Fabrication', 'أمر تصنيع'),
      asset: L('Machine / Line', 'Machine / Ligne', 'آلة / خط إنتاج'),
      supplier: L('Raw Material', 'Matière Première', 'مورد خام'),
    },
    revenueBase: 7800000,
    grossMarginPct: 31,
    fixedCostsBase: 1950000,
    payrollBase: 1120000,
    cashBase: 2400000,
    rentBase: 480000,
    surfaceM2: 1200,
    dsoDays: 54,
    dpoDays: 28,
    items: [
      { name: 'Corrugated Box M (1000x)', cat: 'Carton', price: 95000, cost: 64000, trend: 19, suppliers: 2 },
      { name: 'Food Tray Thermo 500x', cat: 'Plastic', price: 42000, cost: 28500, trend: 14, suppliers: 1 },
      { name: 'Steel Bracket Series A', cat: 'Metal', price: 118000, cost: 82000, trend: 7, suppliers: 1 },
      { name: 'Custom Die-Cut Run', cat: 'Special', price: 165000, cost: 112000, trend: 26, suppliers: 2 },
      { name: 'Legacy Sleeve V1', cat: 'Archive', price: 34000, cost: 27800, trend: -48, daysOld: 148, suppliers: 1 },
      { name: 'Eco Mailer Line B', cat: 'New', price: 78000, cost: 51000, trend: 38, suppliers: 2 },
    ],
    suppliers: ['Papeterie Algérie', 'Polymères Sud', 'Acier Nord SPA', 'Encres Indus'],
    assets: ['Die-Cutter Line #1', 'Extruder Machine B', 'Compressor 40HP', 'Pallet Forklift'],
    skills: ['Machine Setup', 'BOM Audit', 'First-Pass QC', 'Preventive Lube'],
    staffRoles: ['Plant Manager', 'Line Lead', 'QC Inspector', 'Maint. Tech', 'Storekeeper', 'Planner'],
    branchNames: ['Rouiba Plant', 'Biskra Depot'],
    clientPrefix: 'Industrial Buyer',
  },
  {
    id: 'logistics_delivery',
    name: L('Couriers, Freight & COD', 'Logistique, Livraison & COD', 'التوصيل والشحن والدفع عند الاستلام'),
    shortLabel: L('Logistics & COD', 'Logistique', 'شحن وتوصيل'),
    tagline: L('Slash COD return burn by wilaya, track J+3/J+14 lags, protect fleet uptime.', 'Réduisez le coût des retours COD par wilaya, suivez les délais de reversement.', 'قلص خسائر مرتجعات COD وتابع تحصيل المبالغ.'),
    businessName: 'Express Rapide DZ (Demo)',
    leadVerbs: ['ship', 'collect', 'maintain', 'coordinate', 'price', 'protect'],
    terms: {
      unit: L('Parcel / Route', 'Colis / Tournée', 'طرد / مسار'),
      client: L('Merchant', 'E-Commerçant', 'تاجر'),
      staff: L('Driver / Sorter', 'Livreur / Trieur', 'سائق / فارز'),
      job: L('Waybill / Manifest', 'Bordereau / Navette', 'شحنة / بيان'),
      asset: L('Van / Scanner', 'Fourgon / Scanner', 'مركبة / ماسح'),
      supplier: L('Carrier / Fuel', 'Transporteur / Carburant', 'ناقل / وقود'),
    },
    revenueBase: 4600000,
    grossMarginPct: 29,
    fixedCostsBase: 1280000,
    payrollBase: 740000,
    cashBase: 1320000,
    rentBase: 310000,
    surfaceM2: 490,
    dsoDays: 19,
    dpoDays: 12,
    items: [
      { name: 'Algiers Same-Day Parcel', cat: 'Express', price: 450, cost: 290, trend: 24 },
      { name: 'North Wilaya Home COD', cat: 'COD', price: 650, cost: 430, trend: 18 },
      { name: 'Stop-Desk Hub Pickup', cat: 'StopDesk', price: 400, cost: 220, trend: 36 },
      { name: 'South Freight Express', cat: 'Heavy', price: 1100, cost: 790, trend: -14, suppliers: 1 },
      { name: 'Bulk Merchant Crate', cat: 'B2B', price: 3200, cost: 2150, trend: 11 },
      { name: 'Return Reverse Handling', cat: 'RTO', price: 300, cost: 340, trend: -8 },
    ],
    suppliers: ['Naftal Fleet Card', 'Garage Express', 'LabelPrint DZ', 'Hub Partner Sud'],
    assets: ['Renault Master #04', 'Kangoo City #12', 'Sort Conveyor A', 'Zebra Scanner Fleet'],
    skills: ['COD Discharge', 'OTP Handover', 'Route Batching', 'Exception Call'],
    staffRoles: ['Ops Director', 'Hub Manager', 'Fleet Lead', 'COD Accountant', 'Driver', 'Confirm Agent'],
    branchNames: ['Algiers Hub', 'Oran Stop-Desk'],
    clientPrefix: 'Top E-Shop',
  },
  {
    id: 'construction_contractor',
    name: L('BTP, Contracting & Trades', 'BTP, Travaux & Chantiers', 'البناء والمقاولات'),
    shortLabel: L('BTP & Trades', 'BTP', 'بناء ومقاولات'),
    tagline: L('Track budget vs. actual per site, block unpaid extras, collect décomptes.', 'Suivez budget/réel par chantier, stoppez les avenants non signés et encaissez.', 'راقب ميزانية كل ورشة وحصّل الكشوفات.'),
    businessName: 'Entreprise Kaci BTP (Demo)',
    leadVerbs: ['price', 'collect', 'budget', 'deliver', 'formalise', 'coordinate'],
    terms: {
      unit: L('Lot / Phase', 'Lot / Situation', 'حصة / كشف'),
      client: L('Project Owner', 'Maître d’Ouvrage', 'صاحب المشروع'),
      staff: L('Foreman / Crew', 'Chef Chantier / Équipe', 'رئيس ورشة / فريق'),
      job: L('Site / Décompte', 'Chantier / Décompte', 'ورشة / مستخلص'),
      asset: L('Mixer / Excavator', 'Bétonnière / Engin', 'خلاطة / آلية'),
      supplier: L('Materials Yard', 'Matériaux / Carrière', 'مورد مواد'),
    },
    revenueBase: 11200000,
    grossMarginPct: 26,
    fixedCostsBase: 1850000,
    payrollBase: 1240000,
    cashBase: 2950000,
    rentBase: 260000,
    surfaceM2: 600,
    dsoDays: 78,
    dpoDays: 24,
    items: [
      { name: 'Structural Concrete m³', cat: 'Gros Œuvre', price: 14500, cost: 10900, trend: 12, suppliers: 2 },
      { name: 'Facade Plastering m²', cat: 'Finishing', price: 2400, cost: 1750, trend: 8, suppliers: 1 },
      { name: 'Electrical Lot Villa', cat: 'MEP', price: 680000, cost: 485000, trend: 18 },
      { name: 'Waterproofing Roof m²', cat: 'Roofing', price: 3200, cost: 2450, trend: -22, suppliers: 1 },
      { name: 'Site Turnkey Interior', cat: 'Renov', price: 2450000, cost: 1790000, trend: 21 },
      { name: 'Change-Order Extra Work', cat: 'Avenant', price: 320000, cost: 248000, trend: 15 },
    ],
    suppliers: ['Cimenterie Mitidja', 'Acier Construction', 'Carrière Est', 'Sanitaire Gros'],
    assets: ['Concrete Mixer 500L', 'Mini-Excavator #1', 'Scaffold Tower Set', 'Flatbed Truck'],
    skills: ['BOQ Takeoff', 'Site Log Photo', 'Safety Briefing', 'Décompte Pack'],
    staffRoles: ['Managing Eng.', 'Site Foreman', 'Quantity Surveyor', 'Safety Officer', 'Admin CACOBATPH', 'Buyer'],
    branchNames: ['Tipaza Site Yard', 'Algiers HQ Depot'],
    clientPrefix: 'Public Contract',
  },
  {
    id: 'agriculture_farming',
    name: L('Farms, Dairy & Wholesale', 'Agriculture, Élevage & Gros', 'الفلاحة وتربية المواشي'),
    shortLabel: L('Agriculture', 'Agriculture', 'فلاحة'),
    tagline: L('Plan seasonal cash gaps, cut harvest spoilage, keep tractors running.', 'Anticipez les cycles saisonniers, réduisez les pertes et maintenez les engins.', 'خطط للمواسم وقلص التلف وصُن المعدات.'),
    businessName: 'Domaine Vallée Mitidja (Demo)',
    leadVerbs: ['buy', 'budget', 'maintain', 'deliver', 'anticipate', 'formalise'],
    terms: {
      unit: L('Ton / Crate', 'Tonne / Caisse', 'طن / صندوق'),
      client: L('Buyer / Coop', 'Acheteur / Coopérative', 'مشتري / تعاونية'),
      staff: L('Worker / Driver', 'Ouvrier / Chauffeur', 'عامل / سائق'),
      job: L('Harvest / Cycle', 'Récolte / Cycle', 'حصاد / موسم'),
      asset: L('Tractor / Cold Room', 'Tracteur / Frigo', 'جرار / غرفة تبريد'),
      supplier: L('Seed / Feed Dealer', 'Semences / Aliments', 'مورد بذور وأعلاف'),
    },
    revenueBase: 5400000,
    grossMarginPct: 33,
    fixedCostsBase: 1180000,
    payrollBase: 620000,
    cashBase: 1540000,
    rentBase: 190000,
    surfaceM2: 4500,
    dsoDays: 46,
    dpoDays: 32,
    items: [
      { name: 'Citrus Export Crate 20kg', cat: 'Harvest', price: 2900, cost: 1850, trend: 19, suppliers: 2 },
      { name: 'Raw Milk Wholesale (L)', cat: 'Dairy', price: 78, cost: 52, trend: 12 },
      { name: 'Potato Grade A (Ton)', cat: 'Crop', price: 68000, cost: 46000, trend: -16, daysOld: 98, suppliers: 1 },
      { name: 'Olive Press Batch', cat: 'Oil', price: 115000, cost: 72000, trend: 28 },
      { name: 'Cold Storage Rental', cat: 'Storage', price: 48000, cost: 18000, trend: 22 },
      { name: 'Greenhouse Tomato Crate', cat: 'Crop', price: 2100, cost: 1450, trend: 31 },
    ],
    suppliers: ['Coop Semences DZ', 'Aliments Bétail Pro', 'Irrigation Drip Plus', 'VetCare Rural'],
    assets: ['Tractor 120HP #1', 'Cold Room Solar #2', 'Drip Pump Station', 'Weighbridge Scale'],
    skills: ['Irrigation Log', 'Cold Chain QC', 'Weigh Ticket', 'Vet Record'],
    staffRoles: ['Farm Director', 'Agronomist', 'Livestock Lead', 'Mechanic', 'Harvest Foreman', 'Wholesale Rep'],
    branchNames: ['Boufarik Farm', 'Chlef Orchard'],
    clientPrefix: 'Wholesale Coop',
  },
];

export const CATEGORY_PROFILES: CategoryProfile[] = SPECS.map((spec, i) => ({
  id: spec.id,
  name: spec.name,
  shortLabel: spec.shortLabel,
  tagline: spec.tagline,
  terms: spec.terms,
  leadVerbs: spec.leadVerbs,
  demo: buildDataset(spec, i + 1),
}));

export const CATEGORY_PROFILE_BY_ID: Record<BusinessCategory, CategoryProfile> =
  CATEGORY_PROFILES.reduce((acc, p) => {
    acc[p.id] = p;
    return acc;
  }, {} as Record<BusinessCategory, CategoryProfile>);
