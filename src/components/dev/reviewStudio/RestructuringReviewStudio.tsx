import React, { useMemo, useState, useCallback } from 'react';
import {
  Search,
  Download,
  RotateCcw,
  ClipboardCheck,
  LayoutGrid,
  ListChecks,
} from 'lucide-react';
import {
  useAtriumSelector,
  selectCurrentBusinessFromState,
  showToastAction,
} from '../../../services/store';
import { normalizeBusinessCategory } from '../../../utils/staffRules';
import type { BusinessCategory, SupportedLanguage } from '../../../types/index';
import type {
  DataMode,
  ReviewDecision,
  ReviewStatus,
  SharedWidgetProps,
  VerbFamilyId,
  VerbId,
  ViewAxis,
  WaveId,
} from './types';
import {
  TOTAL_PROBLEM_QUESTIONS,
  VERB_FAMILIES,
  VERB_REGISTRY,
} from './verbRegistry';
import {
  CATEGORY_PROFILES,
  CATEGORY_PROFILE_BY_ID,
} from './categoryProfiles';
import { resolveStudioDataset } from './liveDataAdapter';
import {
  buildReviewExportMarkdown,
  loadDiagnosticScores,
  loadReviewDecisions,
  loadStudioPrefs,
  saveDiagnosticScores,
  saveReviewDecisions,
  saveStudioPrefs,
} from './storage';
import {
  ActionBtn,
  PrintPreviewModal,
  VerbCardShell,
  pickText,
  tr,
} from './components/StudioPrimitives';
import { DiagnosticWizard } from './components/DiagnosticWizard';
import {
  AttractWidget,
  PriceWidget,
  WinWidget,
  KeepWidget,
  StandOutWidget,
  RenewWidget,
  ShipWidget,
} from './widgets/CustomersWidgets';
import {
  DiagnoseWidget,
  CollectWidget,
  BuyWidget,
  BudgetWidget,
  GuardWidget,
  NegotiateWidget,
  FundWidget,
} from './widgets/MoneyWidgets';
import {
  ReorganiseWidget,
  DelegateWidget,
  TrainWidget,
  HireWidget,
  AlignWidget,
  HandDownWidget,
  DecideWidget,
  RestWidget,
} from './widgets/PeopleWidgets';
import {
  ConnectWidget,
  AnticipateWidget,
  GrowWidget,
  ProtectWidget,
  FillWidget,
  DeliverWidget,
  MaintainWidget,
  FormaliseWidget,
  CoordinateWidget,
  LocateWidget,
} from './widgets/SystemsWidgets';

const WIDGET_MAP: Record<VerbId, React.FC<SharedWidgetProps>> = {
  attract: AttractWidget,
  price: PriceWidget,
  win: WinWidget,
  keep: KeepWidget,
  stand_out: StandOutWidget,
  renew: RenewWidget,
  ship: ShipWidget,
  diagnose: DiagnoseWidget,
  collect: CollectWidget,
  buy: BuyWidget,
  budget: BudgetWidget,
  guard: GuardWidget,
  negotiate: NegotiateWidget,
  fund: FundWidget,
  reorganise: ReorganiseWidget,
  delegate: DelegateWidget,
  train: TrainWidget,
  hire: HireWidget,
  align: AlignWidget,
  hand_down: HandDownWidget,
  decide: DecideWidget,
  rest: RestWidget,
  connect: ConnectWidget,
  anticipate: AnticipateWidget,
  grow: GrowWidget,
  protect: ProtectWidget,
  fill: FillWidget,
  deliver: DeliverWidget,
  maintain: MaintainWidget,
  formalise: FormaliseWidget,
  coordinate: CoordinateWidget,
  locate: LocateWidget,
};

export const RestructuringReviewStudio: React.FC = () => {
  const language = useAtriumSelector((s) => (s.language || 'en') as SupportedLanguage);
  const currentBusiness = useAtriumSelector(selectCurrentBusinessFromState);
  const activeCat = normalizeBusinessCategory(currentBusiness?.category) as BusinessCategory;

  const initialPrefs = useMemo(() => loadStudioPrefs(), []);
  const [viewAxis, setViewAxis] = useState<ViewAxis>(initialPrefs.viewAxis);
  const [dataMode, setDataMode] = useState<DataMode>(initialPrefs.dataMode);
  const [selectedCategory, setSelectedCategory] = useState<BusinessCategory>(
    CATEGORY_PROFILE_BY_ID[activeCat] ? activeCat : 'pos_inventory'
  );
  const [selectedFamily, setSelectedFamily] = useState<VerbFamilyId | 'all'>('all');
  const [showAllVerbsInCategory, setShowAllVerbsInCategory] = useState(false);
  const [waveFilter, setWaveFilter] = useState<WaveId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [resetEpoch, setResetEpoch] = useState(0);

  const [decisions, setDecisions] = useState<Record<string, ReviewDecision>>(() =>
    loadReviewDecisions()
  );
  const [diagnosticScores, setDiagnosticScores] = useState<Record<string, number>>(() =>
    loadDiagnosticScores()
  );
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [printModal, setPrintModal] = useState<{
    title: string;
    sections: { heading: string; lines: string[] }[];
  } | null>(null);

  const categoryProfile = CATEGORY_PROFILE_BY_ID[selectedCategory] || CATEGORY_PROFILES[0];

  const dataset = useMemo(() => {
    void resetEpoch;
    return resolveStudioDataset(dataMode, categoryProfile.demo);
  }, [dataMode, categoryProfile, resetEpoch]);

  const handleSetViewAxis = useCallback(
    (axis: ViewAxis) => {
      setViewAxis(axis);
      saveStudioPrefs({ viewAxis: axis, dataMode });
    },
    [dataMode]
  );

  const handleSetDataMode = useCallback(
    (mode: DataMode) => {
      setDataMode(mode);
      saveStudioPrefs({ viewAxis, dataMode: mode });
      showToastAction(
        tr(
          language,
          `Data mode: ${mode.toUpperCase()}`,
          `Mode données : ${mode.toUpperCase()}`,
          `وضع البيانات: ${mode.toUpperCase()}`
        ),
        'info'
      );
    },
    [viewAxis, language]
  );

  const handleDecisionChange = useCallback(
    (verbId: string, status: ReviewStatus, note: string) => {
      setDecisions((prev) => {
        const next: Record<string, ReviewDecision> = {
          ...prev,
          [verbId]: { status, note, updatedAt: new Date().toISOString() },
        };
        saveReviewDecisions(next);
        return next;
      });
    },
    []
  );

  const handleScoreChange = useCallback((key: string, val: number) => {
    setDiagnosticScores((prev) => {
      const next = { ...prev, [key]: val };
      saveDiagnosticScores(next);
      return next;
    });
  }, []);

  const handleNotify = useCallback(
    (msg: string, tone: 'success' | 'warning' | 'info' | 'error' = 'info') => {
      showToastAction(msg, tone);
    },
    []
  );

  const handleOpenPrint = useCallback(
    (title: string, sections: { heading: string; lines: string[] }[]) => {
      setPrintModal({ title, sections });
    },
    []
  );

  const handleExport = useCallback(() => {
    const md = buildReviewExportMarkdown(decisions, diagnosticScores);
    navigator.clipboard?.writeText(md).catch(() => undefined);
    try {
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `atrium-review-notes-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Clipboard fallback already executed
    }
    showToastAction(
      tr(
        language,
        'Review notes exported (Markdown downloaded & copied)',
        'Notes exportées (téléchargées et copiées)',
        'تم تصدير ملاحظات المراجعة'
      ),
      'success'
    );
  }, [decisions, diagnosticScores, language]);

  const handleResetDemo = useCallback(() => {
    setResetEpoch((n) => n + 1);
    showToastAction(
      tr(language, 'Interactive demo inputs reset', 'Données démo réinitialisées', 'تمت إعادة ضبط البيانات'),
      'info'
    );
  }, [language]);

  const reviewCounts = useMemo(() => {
    let approved = 0;
    let tweak = 0;
    for (const v of VERB_REGISTRY) {
      const st = decisions[v.id]?.status || 'pending';
      if (st === 'approved') approved += 1;
      if (st === 'needs_tweak') tweak += 1;
    }
    return { approved, tweak, pending: VERB_REGISTRY.length - approved - tweak };
  }, [decisions]);

  const visibleVerbs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const leadSet = new Set(categoryProfile.leadVerbs);

    let base = [...VERB_REGISTRY];
    if (viewAxis === 'category') {
      if (!showAllVerbsInCategory) {
        base = base.filter((v) => leadSet.has(v.id));
      }
      base.sort((a, b) => {
        const aLead = leadSet.has(a.id) ? 0 : 1;
        const bLead = leadSet.has(b.id) ? 0 : 1;
        if (aLead !== bLead) return aLead - bLead;
        return a.order - b.order;
      });
    } else if (selectedFamily !== 'all') {
      base = base.filter((v) => v.family === selectedFamily);
    }

    if (waveFilter !== 'all') {
      base = base.filter((v) => v.wave === waveFilter);
    }

    if (statusFilter !== 'all') {
      base = base.filter((v) => (decisions[v.id]?.status || 'pending') === statusFilter);
    }

    if (q) {
      base = base.filter((v) => {
        const hay = [
          v.name.en,
          v.name.fr,
          v.name.ar,
          v.problemSummary.en,
          v.problemSummary.fr,
          v.ownerGets.en,
          v.ownerGets.fr,
          v.family,
          ...v.questions.map((item) => `${item.en} ${item.fr} ${item.ar}`),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    return base;
  }, [
    viewAxis,
    selectedFamily,
    categoryProfile.leadVerbs,
    showAllVerbsInCategory,
    waveFilter,
    statusFilter,
    searchQuery,
    decisions,
  ]);

  const dataSourceBadge =
    dataMode === 'demo'
      ? tr(language, 'Demo Data (DZD)', 'Démo (DZD)', 'بيانات تجريبية')
      : dataMode === 'live'
      ? tr(language, 'Live Workspace', 'Données réelles', 'بيانات حية')
      : tr(language, 'Hybrid (Live + Demo)', 'Hybride', 'هجين');

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-full p-4 sm:p-6 flex flex-col gap-5 text-[var(--ink)] bg-[var(--app)]"
    >
      {/* Top Unified Control Header */}
      <header className="rounded-[16px] border border-[var(--ax-bdr,var(--line))] bg-[var(--ax-slab,transparent)] p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="text-[12px] text-[var(--ink)]/60 tabular-nums">
              {tr(language, 'Dev-Only Sandbox', 'Bac à sable dev uniquement', 'بيئة مراجعة للمطور')} · 32 verbs · {TOTAL_PROBLEM_QUESTIONS} questions · 16 categories ·{' '}
              <span className="text-[#16A34A] font-medium">{reviewCounts.approved} approved</span> ·{' '}
              <span className="text-[#D97706] font-medium">{reviewCounts.tweak} tweak</span>
            </div>
            <h1
              className="text-[28px] sm:text-[32px] leading-[34px] font-bold tracking-tight text-[var(--ink)]"
              style={{ fontFamily: "var(--font-display, 'Barlow Condensed', sans-serif)" }}
            >
              {tr(language, 'Restructuring Review Studio', 'Studio de Revue — Restructuration', 'استوديو مراجعة إعادة الهيكلة')}
            </h1>
            <p className="text-[13px] text-[var(--ink)]/70 max-w-3xl">
              {tr(
                language,
                'Every feature is built clean-slate as a real interactive widget with its verb, problem statement, and owner outcome explained right beside it.',
                'Chaque fonctionnalité est reconstruite à neuf sous forme de widget interactif avec explication du verbe, du problème et du résultat.',
                'كل ميزة مبنية من الصفر كأداة تفاعلية حقيقية مع شرح الفعل والمشكلة والنتيجة بجانبها.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <ActionBtn variant="primary" onClick={() => setIsDiagnosticOpen(true)}>
              <ClipboardCheck size={14} aria-hidden="true" />
              {tr(language, '144-Q Diagnostic', 'Diagnostic 144 Q', 'تشخيص 144 سؤال')}
            </ActionBtn>
            <ActionBtn onClick={handleExport}>
              <Download size={14} aria-hidden="true" />
              {tr(language, 'Export Notes', 'Exporter notes', 'تصدير الملاحظات')}
            </ActionBtn>
            <ActionBtn onClick={handleResetDemo} variant="ghost">
              <RotateCcw size={14} aria-hidden="true" />
              {tr(language, 'Reset Demo', 'Réinitialiser', 'إعادة ضبط')}
            </ActionBtn>
          </div>
        </div>

        {/* Primary Switch Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--ax-bdr,var(--line))]">
          {/* Switchable Axis: By Category | By Verb */}
          <div className="flex items-center gap-1 p-1 rounded-[9px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)]">
            <button
              type="button"
              onClick={() => handleSetViewAxis('category')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                viewAxis === 'category'
                  ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#fff)]'
                  : 'text-[var(--ink)]/70 hover:text-[var(--ink)]'
              }`}
            >
              <LayoutGrid size={13} aria-hidden="true" />
              {tr(language, 'By Category (16)', 'Par catégorie (16)', 'حسب النشاط (16)')}
            </button>
            <button
              type="button"
              onClick={() => handleSetViewAxis('verb')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                viewAxis === 'verb'
                  ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#fff)]'
                  : 'text-[var(--ink)]/70 hover:text-[var(--ink)]'
              }`}
            >
              <ListChecks size={13} aria-hidden="true" />
              {tr(language, 'By Verb (32)', 'Par verbe (32)', 'حسب الفعل (32)')}
            </button>
          </div>

          {/* Data Source Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-[9px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)]">
            {([
              { id: 'demo' as const, label: tr(language, 'Demo Data', 'Démo', 'تجريبي') },
              { id: 'live' as const, label: tr(language, 'Live Data', 'Réel', 'حي') },
              { id: 'hybrid' as const, label: tr(language, 'Hybrid', 'Hybride', 'هجين') },
            ]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSetDataMode(opt.id)}
                className={`px-2.5 py-1.5 rounded-[6px] text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  dataMode === opt.id
                    ? 'bg-[var(--ink)] text-[var(--app,#fff)]'
                    : 'text-[var(--ink)]/65 hover:text-[var(--ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Wave Filter */}
          <select
            aria-label="Wave filter"
            value={waveFilter}
            onChange={(e) => setWaveFilter(e.target.value as WaveId | 'all')}
            className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px] text-[var(--ink)]"
          >
            <option value="all">{tr(language, 'All Waves', 'Toutes vagues', 'كل الموجات')}</option>
            <option value="wave1">Wave 1 · Quick Wins</option>
            <option value="wave2">Wave 2 · Routines</option>
            <option value="wave3">Wave 3 · Major</option>
          </select>

          {/* Review Status Filter */}
          <select
            aria-label="Review status filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReviewStatus | 'all')}
            className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px] text-[var(--ink)]"
          >
            <option value="all">{tr(language, 'All Statuses', 'Tous statuts', 'كل الحالات')}</option>
            <option value="pending">Pending ({reviewCounts.pending})</option>
            <option value="approved">Approved ({reviewCounts.approved})</option>
            <option value="needs_tweak">Needs Tweak ({reviewCounts.tweak})</option>
          </select>

          {/* Search */}
          <label className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--ink)]/45" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(language, 'Search verbs, features, or 144 questions...', 'Chercher verbe, fonction ou question...', 'ابحث في الأفعال أو الميزات أو الأسئلة...')}
              className="w-full h-9 ps-8 pe-3 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px] text-[var(--ink)]"
            />
          </label>
        </div>

        {/* Secondary Selector Rail */}
        {viewAxis === 'category' ? (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORY_PROFILES.map((cp) => {
                const active = cp.id === selectedCategory;
                return (
                  <button
                    key={cp.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cp.id);
                      setResetEpoch((n) => n + 1);
                    }}
                    className={`px-3 py-1.5 rounded-[7px] text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      active
                        ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#fff)] border-transparent'
                        : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/75 hover:text-[var(--ink)]'
                    }`}
                  >
                    {pickText(cp.shortLabel, language)}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--ink)]/75 pt-1 border-t border-[var(--ax-bdr,var(--line))]/60">
              <div>
                <strong className="text-[var(--ink)]">{pickText(categoryProfile.name, language)}</strong> ·{' '}
                {pickText(categoryProfile.tagline, language)} ·{' '}
                <span className="text-[var(--ink)]/55">
                  {dataSourceBadge} ({dataset.businessName})
                </span>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={showAllVerbsInCategory}
                  onChange={(e) => setShowAllVerbsInCategory(e.target.checked)}
                />
                {tr(language, 'Show all 32 verbs for this category', 'Afficher les 32 verbes', 'عرض كل الأفعال (32)')}
              </label>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all' as const, label: tr(language, 'All 32 Verbs', 'Tous (32)', 'الكل (32)') },
              ...VERB_FAMILIES.map((f) => ({
                id: f.id,
                label: pickText(f.label, language),
              })),
            ].map((fam) => (
              <button
                key={fam.id}
                type="button"
                onClick={() => setSelectedFamily(fam.id)}
                className={`px-3 py-1.5 rounded-[7px] text-[12px] font-medium whitespace-nowrap cursor-pointer border transition-colors ${
                  selectedFamily === fam.id
                    ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#fff)] border-transparent'
                    : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/75 hover:text-[var(--ink)]'
                }`}
              >
                {fam.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Verb Cards Feed */}
      <div className="flex flex-col gap-5">
        {visibleVerbs.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-[var(--ax-bdr,var(--line))] p-8 text-center text-[13.5px] text-[var(--ink)]/60">
            {tr(language, 'No verbs match your current filters.', 'Aucun verbe ne correspond aux filtres.', 'لا توجد أفعال مطابقة للفلاتر.')}
          </div>
        ) : (
          visibleVerbs.map((verb) => {
            const Widget = WIDGET_MAP[verb.id];
            const categoryLabels = verb.topCategories.map((cid) =>
              CATEGORY_PROFILE_BY_ID[cid] ? pickText(CATEGORY_PROFILE_BY_ID[cid].shortLabel, language) : cid
            );
            const isLead = categoryProfile.leadVerbs.includes(verb.id);
            return (
              <VerbCardShell
                key={`${selectedCategory}-${dataMode}-${resetEpoch}-${verb.id}`}
                verb={verb}
                language={language}
                categoryLabels={categoryLabels}
                decision={decisions[verb.id]}
                onDecisionChange={handleDecisionChange}
                isLeadForCategory={viewAxis === 'category' && isLead}
                dataSourceLabel={dataSourceBadge}
              >
                <Widget
                  dataset={dataset}
                  categoryProfile={categoryProfile}
                  language={language}
                  onNotify={handleNotify}
                  onOpenPrint={handleOpenPrint}
                />
              </VerbCardShell>
            );
          })
        )}
      </div>

      {/* 144-Question Diagnostic Modal */}
      {isDiagnosticOpen && (
        <DiagnosticWizard
          language={language}
          scores={diagnosticScores}
          onScoreChange={handleScoreChange}
          onReset={() => {
            setDiagnosticScores({});
            saveDiagnosticScores({});
            showToastAction('Diagnostic scores cleared', 'info');
          }}
          onExport={handleExport}
          onClose={() => setIsDiagnosticOpen(false)}
        />
      )}

      {/* Printable Brief Preview Modal */}
      {printModal && (
        <PrintPreviewModal
          title={printModal.title}
          sections={printModal.sections}
          language={language}
          onClose={() => setPrintModal(null)}
        />
      )}
    </div>
  );
};

export default RestructuringReviewStudio;
