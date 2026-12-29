import { getGlobalState } from '../../../services/store';
import type { DataMode, StudioDataset } from './types';

function safeNum(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Strictly read-only adapter pulling high-level operational figures from the
 * active Atrium store. Never mutates live business records.
 */
export function readLiveSnapshot(baseDemo: StudioDataset): StudioDataset {
  try {
    const state = getGlobalState() as Record<string, any>;
    const currentBusinessId = state.currentBusinessId || '';
    const currentBranchId = state.currentBranchId || '';
    const businesses: any[] = Array.isArray(state.businesses) ? state.businesses : [];
    const branches: any[] = Array.isArray(state.branches) ? state.branches : [];
    const activeBiz = businesses.find((b) => b.id === currentBusinessId);

    const sales: any[] = Array.isArray(state.sales)
      ? state.sales.filter((s) => !currentBusinessId || s.businessId === currentBusinessId)
      : [];
    const members: any[] = Array.isArray(state.members)
      ? state.members.filter((m) => !currentBusinessId || m.businessId === currentBusinessId)
      : [];
    const leads: any[] = Array.isArray(state.leads)
      ? state.leads.filter((l) => !currentBusinessId || l.businessId === currentBusinessId)
      : [];
    const expenses: any[] = Array.isArray(state.expenses)
      ? state.expenses.filter((e) => !currentBusinessId || e.businessId === currentBusinessId)
      : [];
    const staffRaw: any[] = Array.isArray(state.staff)
      ? state.staff.filter((st) => !currentBusinessId || st.businessId === currentBusinessId)
      : [];
    const productsRaw: any[] = Array.isArray(state.products)
      ? state.products.filter((p) => !currentBusinessId || p.businessId === currentBusinessId)
      : [];
    const bizBranches = branches.filter((b) => !currentBusinessId || b.businessId === currentBusinessId);

    const hasLiveSales = sales.length > 0;
    const hasLiveCustomers = members.length > 0 || leads.length > 0;
    const hasLiveItems = productsRaw.length > 0;
    const hasLiveStaff = staffRaw.length > 0;
    const hasLiveBranches = bizBranches.length > 0;
    const liveRecordCount =
      sales.length + members.length + leads.length + expenses.length + staffRaw.length + productsRaw.length;

    const totalSalesDzd = sales.reduce(
      (sum, s) => sum + safeNum(s.total ?? s.amount ?? s.totalAmount ?? s.netAmount),
      0
    );
    const totalExpensesDzd = expenses.reduce((sum, e) => sum + safeNum(e.amount ?? e.total), 0);
    const discountGivenDzd = sales.reduce((sum, s) => sum + safeNum(s.discount ?? s.discountAmount), 0);
    const discountedCount = sales.filter((s) => safeNum(s.discount ?? s.discountAmount) > 0).length;

    const liveBranches = bizBranches.slice(0, 4).map((b, i) => ({
      id: String(b.id || `live-br-${i}`),
      name: String(b.name || `Branch ${i + 1}`),
      city: String(b.city || b.wilaya || '—'),
      monthlyRevenueDzd: hasLiveSales && bizBranches.length > 0 ? Math.round(totalSalesDzd / bizBranches.length) : 0,
      grossMarginPct: baseDemo.summary.grossMarginPct,
      fixedCostsDzd: hasLiveBranches ? Math.round(totalExpensesDzd / Math.max(1, bizBranches.length)) : 0,
      monthlyRentDzd: safeNum(b.monthlyRentDzd ?? b.rent),
      surfaceM2: safeNum(b.surfaceM2),
      walkInSharePct: 0,
      hasBackupManager: Boolean(b.managerId || b.backupManagerId),
    }));

    const liveCustomers = members.slice(0, 20).map((m, i) => {
      const spend = safeNum(m.totalSpent ?? m.lifetimeSpend ?? m.balancePaid);
      const balance = safeNum(m.balanceDue ?? m.creditBalance);
      return {
        id: String(m.id || `live-cust-${i}`),
        name: String(m.fullName || m.name || `Customer ${i + 1}`),
        phone: String(m.phone || '—'),
        city: String(m.city || m.wilaya || '—'),
        lifetimeSpendDzd: spend,
        orders90d: safeNum(m.ordersCount ?? (m.status === 'Active' ? 2 : 0)),
        daysSinceLastOrder: m.status === 'Expired' ? 68 : m.status === 'Pending' ? 35 : 8,
        marginDzd: Math.round(spend * 0.35),
        segment: (spend > 50000 ? 'vip' : m.status === 'Expired' ? 'dormant' : m.status === 'Pending' ? 'at_risk' : 'loyal') as
          | 'vip'
          | 'loyal'
          | 'at_risk'
          | 'dormant',
        openBalanceDzd: balance,
        overdueDays: balance > 0 ? 32 : 0,
        csat: 0,
      };
    });

    const liveProducts = productsRaw.slice(0, 12).map((p, i) => ({
      id: String(p.id || `live-prod-${i}`),
      name: String(p.name || p.title || `Item ${i + 1}`),
      category: String(p.category || 'Catalog'),
      priceDzd: safeNum(p.price ?? p.sellingPrice),
      unitCostDzd: safeNum(p.cost ?? p.purchasePrice ?? safeNum(p.price) * 0.65),
      overheadDzd: Math.round(safeNum(p.price) * 0.05),
      commissionDzd: 0,
      stockQty: safeNum(p.stock ?? p.quantity),
      avgDailySales: safeNum(p.avgDailySales, 1),
      leadTimeDays: 7,
      daysInStock: 0,
      daysSincePriceChange: 0,
      monthlySalesQty: 0,
      salesTrendPct: 0,
      launchedMonthsAgo: 0,
      supplierCount: p.supplierId ? 1 : 0,
      primarySupplier: String(p.supplierName || '—'),
      backupSupplier: '',
      backupUnitCostDzd: 0,
      lastPriceDriftPct: 0,
      expiryRiskQty: 0,
    }));

    const liveStaff = staffRaw.slice(0, 10).map((st, i) => {
      const skills: Record<string, 0 | 1 | 2 | 3> = {};
      baseDemo.skillNames.forEach((sk) => {
        skills[sk] = 1;
      });
      return {
        id: String(st.id || `live-staff-${i}`),
        name: String(st.name || st.fullName || `Staff ${i + 1}`),
        role: String(st.role || 'Team'),
        monthlyCostDzd: safeNum(st.salary ?? st.baseSalary),
        weeklyRevenueDzd: 0,
        attendancePct: 0,
        onboardingPct: st.status === 'active' ? 100 : 50,
        isBackupForCritical: false,
        skills,
      };
    });

    const monthlyPayrollDzd = staffRaw.reduce((sum, st) => sum + safeNum(st.salary ?? st.baseSalary), 0);

    return {
      source: 'live',
      businessName: String(activeBiz?.displayName || activeBiz?.name || 'Live Workspace'),
      currency: String(activeBiz?.currency || 'DZD'),
      liveMeta: {
        hasLiveSales,
        hasLiveCustomers,
        hasLiveItems,
        hasLiveStaff,
        hasLiveBranches,
        liveRecordCount,
      },
      summary: {
        monthlyRevenueDzd: totalSalesDzd,
        monthlyFixedCostsDzd: totalExpensesDzd,
        monthlyPayrollDzd,
        cashOnHandDzd: Math.max(0, totalSalesDzd - totalExpensesDzd),
        plannedOwnerSalaryDzd: 0,
        ownerPersonalDrawDzd: 0,
        grossMarginPct: totalSalesDzd > 0 ? Math.round(((totalSalesDzd - Math.min(totalSalesDzd, totalExpensesDzd)) / totalSalesDzd) * 100) : 0,
        receivablesDzd: liveCustomers.reduce((s, c) => s + c.openBalanceDzd, 0),
        payablesDzd: 0,
        dsoDays: 0,
        dpoDays: 0,
        sameDayInvoicePct: 0,
        depositCollectedPct: 0,
        avgMonthlyOrders: sales.length,
        discountGivenDzd,
        pctSalesDiscounted: sales.length ? Math.round((discountedCount / sales.length) * 100) : 0,
        fullPriceWinPct: sales.length ? Math.round(((sales.length - discountedCount) / sales.length) * 100) : 0,
        medianFirstResponseMin: 0,
        leadConversionPct: leads.length > 0 ? Math.round((members.length / leads.length) * 100) : 0,
        repeatBuyerPct: 0,
        openComplaints: 0,
        complaintResolutionHours: 0,
        avgCsat: 0,
        daysSinceLastNewOffer: 0,
        cashVarianceMonthlyDzd: 0,
        flaggedClosuresMo: 0,
        stockShrinkageDzd: 0,
        unapprovedVoidsCount: 0,
        sodRiskAlerts: 0,
        expectedDrawerCashDzd: 0,
        ownerWeeklyHours: 0,
        ownerActiveDaysStreak: 0,
        afterHoursActionsWk: 0,
        urgentFirefightingPct: 0,
        taskReworkPct: 0,
        repeatedQuestionsPerWk: 0,
        annualTurnoverPct: 0,
        replacementCostDzd: 0,
        pendingCoOwnerDecisions: 0,
        lowValueEscalationsWk: 0,
        decisionTurnaroundHours: 0,
        lateEnteredRecordsPct: 0,
        weeklyReviewStreak: 0,
        duplicateRecords: 0,
        momentum14dPct: 0,
        mfaCoveragePct: 0,
        staleAccounts: 0,
        missingSignedDocPct: 0,
        daysSinceLastBackup: 0,
        noShowRatePct: 0,
        lostFromNoShowsDzd: 0,
        otifPct: 0,
        firstPassYieldPct: 0,
        reworkCountMo: 0,
        reworkCostDzd: 0,
        invoicedSaleCoveragePct: 0,
        unsignedContractsCount: 0,
        missingTaxIdsCount: 0,
        accountantReadinessPct: 0,
        ordersModifiedAfterDispatch: 0,
        templateTaskPct: 0,
        briefingReadReceiptPct: 0,
        totalOpenTasksCount: 0,
        ownerRoutineTasksCount: 0,
      },
      channels: hasLiveCustomers
        ? [
            {
              channel: 'Live CRM / Leads',
              tag: 'live_crm',
              leads: leads.length,
              customers: members.length,
              spendDzd: 0,
              isOrganic: true,
            },
          ]
        : [],
      products: liveProducts,
      customers: liveCustomers,
      quotes: [],
      suppliers: [],
      codWilayas: [],
      staff: liveStaff,
      skillNames: baseDemo.skillNames,
      assets: [],
      branches: liveBranches,
      hourlyFillMatrix: Array.from({ length: 7 }, () => Array.from({ length: 12 }, () => 0)),
      monthlySeasonality: Array.from({ length: 12 }, () => 0),
      weeklyForecastBaseline: {
        inflows: Array.from({ length: 12 }, () => Math.round(totalSalesDzd / 4)),
        fixedOutflows: Array.from({ length: 12 }, () => Math.round(totalExpensesDzd / 4)),
        supplierOutflows: Array.from({ length: 12 }, () => 0),
        taxOutflows: Array.from({ length: 12 }, () => 0),
      },
    };
  } catch {
    return {
      source: 'live',
      businessName: 'Live Workspace',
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
        monthlyRevenueDzd: 0,
        monthlyFixedCostsDzd: 0,
        monthlyPayrollDzd: 0,
        cashOnHandDzd: 0,
        plannedOwnerSalaryDzd: 0,
        ownerPersonalDrawDzd: 0,
        grossMarginPct: 0,
        receivablesDzd: 0,
        payablesDzd: 0,
        dsoDays: 0,
        dpoDays: 0,
        sameDayInvoicePct: 0,
        depositCollectedPct: 0,
        avgMonthlyOrders: 0,
        discountGivenDzd: 0,
        pctSalesDiscounted: 0,
        fullPriceWinPct: 0,
        medianFirstResponseMin: 0,
        leadConversionPct: 0,
        repeatBuyerPct: 0,
        openComplaints: 0,
        complaintResolutionHours: 0,
        avgCsat: 0,
        daysSinceLastNewOffer: 0,
        cashVarianceMonthlyDzd: 0,
        flaggedClosuresMo: 0,
        stockShrinkageDzd: 0,
        unapprovedVoidsCount: 0,
        sodRiskAlerts: 0,
        expectedDrawerCashDzd: 0,
        ownerWeeklyHours: 0,
        ownerActiveDaysStreak: 0,
        afterHoursActionsWk: 0,
        urgentFirefightingPct: 0,
        taskReworkPct: 0,
        repeatedQuestionsPerWk: 0,
        annualTurnoverPct: 0,
        replacementCostDzd: 0,
        pendingCoOwnerDecisions: 0,
        lowValueEscalationsWk: 0,
        decisionTurnaroundHours: 0,
        lateEnteredRecordsPct: 0,
        weeklyReviewStreak: 0,
        duplicateRecords: 0,
        momentum14dPct: 0,
        mfaCoveragePct: 0,
        staleAccounts: 0,
        missingSignedDocPct: 0,
        daysSinceLastBackup: 0,
        noShowRatePct: 0,
        lostFromNoShowsDzd: 0,
        otifPct: 0,
        firstPassYieldPct: 0,
        reworkCountMo: 0,
        reworkCostDzd: 0,
        invoicedSaleCoveragePct: 0,
        unsignedContractsCount: 0,
        missingTaxIdsCount: 0,
        accountantReadinessPct: 0,
        ordersModifiedAfterDispatch: 0,
        templateTaskPct: 0,
        briefingReadReceiptPct: 0,
        totalOpenTasksCount: 0,
        ownerRoutineTasksCount: 0,
      },
      channels: [],
      products: [],
      customers: [],
      quotes: [],
      suppliers: [],
      codWilayas: [],
      staff: [],
      skillNames: baseDemo.skillNames,
      assets: [],
      branches: [],
      hourlyFillMatrix: Array.from({ length: 7 }, () => Array.from({ length: 12 }, () => 0)),
      monthlySeasonality: Array.from({ length: 12 }, () => 0),
      weeklyForecastBaseline: {
        inflows: Array.from({ length: 12 }, () => 0),
        fixedOutflows: Array.from({ length: 12 }, () => 0),
        supplierOutflows: Array.from({ length: 12 }, () => 0),
        taxOutflows: Array.from({ length: 12 }, () => 0),
      },
    };
  }
}

export function resolveStudioDataset(
  mode: DataMode,
  demo: StudioDataset
): StudioDataset {
  if (mode === 'demo') return demo;
  const live = readLiveSnapshot(demo);
  if (mode === 'live') return live;

  // Hybrid: prefer live records where present, fill gaps with labeled demo records
  return {
    source: 'hybrid',
    businessName: live.liveMeta.liveRecordCount > 0 ? `${live.businessName} + Demo` : demo.businessName,
    currency: live.currency || demo.currency,
    liveMeta: live.liveMeta,
    summary: {
      ...demo.summary,
      ...(live.liveMeta.hasLiveSales
        ? {
            monthlyRevenueDzd: live.summary.monthlyRevenueDzd,
            avgMonthlyOrders: live.summary.avgMonthlyOrders,
            discountGivenDzd: live.summary.discountGivenDzd,
            pctSalesDiscounted: live.summary.pctSalesDiscounted,
          }
        : {}),
      ...(live.liveMeta.hasLiveStaff && live.summary.monthlyPayrollDzd > 0
        ? { monthlyPayrollDzd: live.summary.monthlyPayrollDzd }
        : {}),
    },
    channels: live.channels.length > 0 ? [...live.channels, ...demo.channels.slice(0, 5)] : demo.channels,
    products: live.products.length > 0 ? live.products : demo.products,
    customers: live.customers.length > 0 ? live.customers : demo.customers,
    quotes: demo.quotes,
    suppliers: demo.suppliers,
    codWilayas: demo.codWilayas,
    staff: live.staff.length > 0 ? live.staff : demo.staff,
    skillNames: demo.skillNames,
    assets: demo.assets,
    branches: live.branches.length > 0 ? live.branches : demo.branches,
    hourlyFillMatrix: demo.hourlyFillMatrix,
    monthlySeasonality: demo.monthlySeasonality,
    weeklyForecastBaseline: demo.weeklyForecastBaseline,
  };
}
