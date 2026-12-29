import React, { useMemo, useState } from 'react';
import { Copy, MessageCircle, Printer, CheckCircle2, ShieldAlert } from 'lucide-react';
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

// ── 1. ATTRACT ─────────────────────────────────────────────────────────────
export const AttractWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [adSpendOverride, setAdSpendOverride] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState('ig_bio');
  const [offerWho, setOfferWho] = useState(dataset.businessName);
  const [offerResult, setOfferResult] = useState(tr(language, 'Fast, reliable service', 'Service rapide et fiable', 'خدمة سريعة وموثوقة'));
  const [offerTime, setOfferTime] = useState('24h');
  const [offerProof, setOfferProof] = useState('4.8★ · 1,200+ clients');
  const [referrals, setReferrals] = useState([
    { name: 'Amine B.', referred: 3, creditDzd: 1500, paid: true },
    { name: 'Sarah K.', referred: 2, creditDzd: 1000, paid: false },
  ]);
  const [refDraft, setRefDraft] = useState('');

  const totalCustomers = dataset.channels.reduce((s, c) => s + c.customers, 0);
  const organicCustomers = dataset.channels.filter((c) => c.isOrganic).reduce((s, c) => s + c.customers, 0);
  const totalLeads = dataset.channels.reduce((s, c) => s + c.leads, 0);
  const paidSpendBase = dataset.channels.reduce((s, c) => s + c.spendDzd, 0);
  const activeSpend = adSpendOverride !== '' ? Math.max(0, Number(adSpendOverride) || 0) : paidSpendBase;
  const paidCustomers = Math.max(0, totalCustomers - organicCustomers);
  const cac = paidCustomers > 0 ? activeSpend / paidCustomers : 0;
  const organicPct = totalCustomers > 0 ? (organicCustomers / totalCustomers) * 100 : 0;
  const convPct = totalLeads > 0 ? (totalCustomers / totalLeads) * 100 : 0;
  const generatedLink = `https://atrium.dz/s/offer?utm_source=${selectedChannel}&utm_medium=${selectedChannel.includes('ads') ? 'paid' : 'organic'}`;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Customers (30d)', 'Clients (30j)', 'العملاء (30 يومًا)')} value={`${totalCustomers}`} sub={`${totalLeads} leads`} />
        <KpiMetric label={tr(language, 'Simple CAC (Paid)', 'CAC simple (Pub)', 'تكلفة العميل (مدفوع)')} value={formatDzd(cac)} tone={cac > 4500 ? 'warn' : 'good'} sub={`${paidCustomers} paid buyers`} />
        <KpiMetric label={tr(language, 'Organic Share', 'Part organique', 'النسبة العضوية')} value={formatPct(organicPct)} tone={organicPct >= 50 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Hero Conversion', 'Conversion page', 'نسبة التحويل')} value={formatPct(convPct, 1)} />
      </KpiStrip>

      {dataset.channels.length === 0 ? (
        <EmptyDataNotice language={language} label="channel" />
      ) : (
        <SectionBlock
          title={tr(language, 'Customers by Channel', 'Clients par canal', 'العملاء حسب القناة')}
          subtitle={tr(language, 'Edit monthly ad spend to test real CAC instantly.', 'Ajustez le budget pub pour recalculer le CAC.', 'عدّل ميزانية الإعلان لحساب التكلفة فورًا.')}
          right={
            <div className="w-36">
              <FieldInput
                label={tr(language, 'Ad Spend (DZD)', 'Budget pub', 'ميزانية الإعلان')}
                type="number"
                value={adSpendOverride !== '' ? adSpendOverride : paidSpendBase}
                onChange={setAdSpendOverride}
              />
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse">
              <thead>
                <tr className="text-[var(--ink)]/55 border-b border-[var(--ax-bdr,var(--line))]">
                  <th className="py-2 text-start font-medium">{tr(language, 'Channel', 'Canal', 'القناة')}</th>
                  <th className="py-2 text-end font-medium">{tr(language, 'Leads', 'Demandes', 'الاستفسارات')}</th>
                  <th className="py-2 text-end font-medium">{tr(language, 'Buyers', 'Acheteurs', 'المشترون')}</th>
                  <th className="py-2 text-end font-medium">{tr(language, 'Conv %', 'Conv %', 'التحويل %')}</th>
                  <th className="py-2 text-end font-medium">{tr(language, 'Spend', 'Dépense', 'الإنفاق')}</th>
                  <th className="py-2 text-end font-medium">Type</th>
                </tr>
              </thead>
              <tbody>
                {dataset.channels.map((ch) => (
                  <tr key={ch.tag} className="border-b border-[var(--ax-bdr,var(--line))]/50 hover:bg-[var(--ax-soft,rgba(0,0,0,0.03))]">
                    <td className="py-2 font-medium text-[var(--ink)]">{ch.channel}</td>
                    <td className="py-2 text-end tabular-nums">{ch.leads}</td>
                    <td className="py-2 text-end tabular-nums font-semibold">{ch.customers}</td>
                    <td className="py-2 text-end tabular-nums">{formatPct(ch.leads ? (ch.customers / ch.leads) * 100 : 0, 1)}</td>
                    <td className="py-2 text-end tabular-nums">{formatDzd(ch.spendDzd)}</td>
                    <td className="py-2 text-end text-[var(--ink)]/60">{ch.isOrganic ? 'Organic' : 'Paid'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionBlock>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, '10-Second Offer Clarity Test', 'Test de clarté 10 secondes', 'اختبار وضوح العرض (10 ثوانٍ)')}>
          <div className="grid grid-cols-2 gap-2">
            <FieldInput label={tr(language, 'Who', 'Pour qui', 'لمن')} value={offerWho} onChange={setOfferWho} />
            <FieldInput label={tr(language, 'Result', 'Résultat', 'النتيجة')} value={offerResult} onChange={setOfferResult} />
            <FieldInput label={tr(language, 'Timeframe', 'Délai', 'المدة')} value={offerTime} onChange={setOfferTime} />
            <FieldInput label={tr(language, 'Proof', 'Preuve', 'الدليل')} value={offerProof} onChange={setOfferProof} />
          </div>
          <div className="rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] px-3.5 py-2.5 text-[13px] text-[var(--ink)]">
            <strong>{offerWho}</strong> — {offerResult} in <strong>{offerTime}</strong> · {offerProof}
          </div>
        </SectionBlock>

        <SectionBlock title={tr(language, 'Tagged Channel Link Generator', 'Générateur de lien traqué', 'مولّد روابط القنوات')}>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ig_bio', label: 'Instagram Bio' },
              { id: 'fb_ads', label: 'Facebook Ads' },
              { id: 'tiktok', label: 'TikTok' },
              { id: 'gmaps', label: 'Google Maps' },
              { id: 'store_qr', label: 'Storefront QR' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedChannel(t.id)}
                className={`px-2.5 py-1 rounded-[6px] text-[12px] cursor-pointer border ${
                  selectedChannel === t.id
                    ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#fff)] border-transparent'
                    : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/75'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <svg
              aria-label="Channel QR preview"
              viewBox="0 0 21 21"
              className="w-16 h-16 shrink-0 rounded-[6px] border border-[var(--ax-bdr,var(--line))] bg-white p-1"
            >
              {Array.from({ length: 21 * 21 }).map((_, idx) => {
                const x = idx % 21;
                const y = Math.floor(idx / 21);
                const inFinder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
                const finderBit =
                  inFinder &&
                  ((x % 14 === 0 || x % 14 === 6 || y % 14 === 0 || y % 14 === 6) ||
                    (x % 14 >= 2 && x % 14 <= 4 && y % 14 >= 2 && y % 14 <= 4));
                const seed = selectedChannel.charCodeAt(0) + x * 17 + y * 31;
                const on = inFinder ? finderBit : seed % 3 === 0;
                return on ? <rect key={idx} x={x} y={y} width={1} height={1} fill="#171412" /> : null;
              })}
            </svg>
            <div className="flex-1 flex flex-col gap-2 min-w-0">
              <input
                readOnly
                value={generatedLink}
                className="w-full h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12px] font-mono text-[var(--ink)]/80"
              />
              <ActionBtn
                onClick={() => {
                  navigator.clipboard?.writeText(generatedLink).catch(() => undefined);
                  onNotify(tr(language, 'Tagged link copied', 'Lien copié', 'تم نسخ الرابط'), 'success');
                }}
              >
                <Copy size={13} aria-hidden="true" />
                {tr(language, 'Copy Link & QR Tag', 'Copier lien', 'نسخ الرابط')}
              </ActionBtn>
            </div>
          </div>
        </SectionBlock>
      </div>

      <SectionBlock title={tr(language, 'Referral Credit Tracker', 'Suivi des crédits de parrainage', 'تتبع رصيد الإحالات')}>
        <div className="flex flex-wrap gap-2">
          <input
            value={refDraft}
            onChange={(e) => setRefDraft(e.target.value)}
            placeholder={tr(language, 'Customer name who referred a buyer...', 'Nom du parrain...', 'اسم العميل المُحيل...')}
            className="flex-1 min-w-[200px] h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]"
          />
          <ActionBtn
            variant="primary"
            onClick={() => {
              if (!refDraft.trim()) return;
              setReferrals((p) => [{ name: refDraft.trim(), referred: 1, creditDzd: 500, paid: false }, ...p]);
              setRefDraft('');
              onNotify(tr(language, 'Referral credit (+500 DZD) logged', 'Crédit parrainage ajouté', 'تم تسجيل رصيد الإحالة'), 'success');
            }}
          >
            {tr(language, 'Log Referral', 'Ajouter', 'تسجيل')}
          </ActionBtn>
        </div>
        <div className="flex flex-col gap-1.5 text-[12.5px]">
          {referrals.map((r, i) => (
            <div key={i} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
              <span><strong>{r.name}</strong> · <span className="tabular-nums text-[var(--ink)]/65">{r.referred} buyer(s) · {formatDzd(r.creditDzd)}</span></span>
              <ActionBtn
                variant="ghost"
                onClick={() => setReferrals((p) => p.map((x, idx) => (idx === i ? { ...x, paid: !x.paid } : x)))}
              >
                {r.paid ? 'Credited' : 'Mark Credited'}
              </ActionBtn>
            </div>
          ))}
        </div>
      </SectionBlock>
    </>
  );
};

// ── 2. PRICE ───────────────────────────────────────────────────────────────
export const PriceWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const firstItem = dataset.products[0];
  const [unitCost, setUnitCost] = useState(String(firstItem?.unitCostDzd ?? 2000));
  const [laborMin, setLaborMin] = useState('25');
  const [hourlyRate, setHourlyRate] = useState('900');
  const [overheadPct, setOverheadPct] = useState('12');
  const [sellingPrice, setSellingPrice] = useState(String(firstItem?.priceDzd ?? 3600));
  const [discountPct, setDiscountPct] = useState(10);
  const [discountReason, setDiscountReason] = useState('VIP customer');
  const [pinInput, setPinInput] = useState('');
  const [priceLog, setPriceLog] = useState<{ item: string; oldP: number; newP: number; date: string }[]>([]);

  const realCost = useMemo(() => {
    const base = Number(unitCost) || 0;
    const labor = ((Number(laborMin) || 0) / 60) * (Number(hourlyRate) || 0);
    return (base + labor) * (1 + (Number(overheadPct) || 0) / 100);
  }, [unitCost, laborMin, hourlyRate, overheadPct]);

  const netPrice = (Number(sellingPrice) || 0) * (1 - discountPct / 100);
  const netMarginPct = netPrice > 0 ? ((netPrice - realCost) / netPrice) * 100 : 0;
  const floorBreached = netMarginPct < 20;
  const discountLeakPct =
    dataset.summary.monthlyRevenueDzd > 0
      ? (dataset.summary.discountGivenDzd / (dataset.summary.monthlyRevenueDzd + dataset.summary.discountGivenDzd)) * 100
      : 0;
  const oldestPriceDays = dataset.products.reduce((m, p) => Math.max(m, p.daysSincePriceChange), 0);

  const lossMakingCount = dataset.products.filter((p) => p.priceDzd <= p.unitCostDzd + p.overheadDzd).length;
  const valueBullets = ['Warranty & redo guarantee included', 'Real delivery SLA tracked', 'Transparent itemized pricing'];

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Discount Leakage', 'Fuite remises', 'تسرب الخصومات')} value={formatDzd(dataset.summary.discountGivenDzd)} sub={formatPct(discountLeakPct, 1)} tone={discountLeakPct > 5 ? 'bad' : 'warn'} />
        <KpiMetric label={tr(language, 'Sales Discounted', 'Ventes remisées', 'المبيعات المخفضة')} value={formatPct(dataset.summary.pctSalesDiscounted)} tone={dataset.summary.pctSalesDiscounted > 25 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Loss-Making Lines', 'Lignes à perte', 'منتجات خاسرة')} value={`${lossMakingCount}`} tone={lossMakingCount > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Oldest Unchanged Price', 'Prix le plus ancien', 'أقدم سعر لم يتغير')} value={`${oldestPriceDays}d`} tone={oldestPriceDays > 180 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Avg Gross Margin', 'Marge brute moy.', 'متوسط الهامش الإجمالي')} value={formatPct(dataset.summary.grossMarginPct)} />
      </KpiStrip>

      <div className="rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] px-3.5 py-2 text-[12px] text-[var(--ink)]/75">
        <strong className="text-[var(--ink)]">{tr(language, 'Value Justification Strip (shown beside price on quotes):', 'Preuves de valeur (affichées avec le prix) :', 'مبررات السعر في العرض:')}</strong>{' '}
        {valueBullets.join(' · ')}
      </div>

      <SectionBlock
        title={tr(language, 'Real Cost-Per-Job & Discount Guard (Floor: 20%)', 'Coût réel & garde-fou remise (seuil 20%)', 'حساب التكلفة الحقيقية وحارس الخصم')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <FieldInput label={tr(language, 'Material/Cost', 'Coût matière', 'التكلفة')} type="number" value={unitCost} onChange={setUnitCost} />
          <FieldInput label={tr(language, 'Labor (min)', 'Main d’œuvre (m)', 'العمل (دقيقة)')} type="number" value={laborMin} onChange={setLaborMin} />
          <FieldInput label={tr(language, 'Rate/hr (DZD)', 'Taux/h (DZD)', 'أجر الساعة')} type="number" value={hourlyRate} onChange={setHourlyRate} />
          <FieldInput label={tr(language, 'Overhead %', 'Frais fixes %', 'نسبة الثابتة %')} type="number" value={overheadPct} onChange={setOverheadPct} />
          <FieldInput label={tr(language, 'List Price', 'Prix tarif', 'السعر القائم')} type="number" value={sellingPrice} onChange={setSellingPrice} />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="flex items-center gap-3 text-[12.5px] min-w-[240px]">
            <span className="text-[var(--ink)]/70 whitespace-nowrap">
              {tr(language, 'Discount:', 'Remise :', 'الخصم:')} <strong className="tabular-nums">{discountPct}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={45}
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="flex-1 accent-[var(--ax-c1,#CF5A2E)]"
            />
          </label>
          <select
            value={discountReason}
            onChange={(e) => setDiscountReason(e.target.value)}
            className="h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px] text-[var(--ink)]"
          >
            <option>VIP customer</option>
            <option>Bulk volume</option>
            <option>Competitor match</option>
            <option>Damaged / Clearance</option>
          </select>
          <div className="text-[13px] tabular-nums">
            Real cost: <strong>{formatDzd(realCost)}</strong> · Net: <strong>{formatDzd(netPrice)}</strong> · Margin:{' '}
            <strong className={floorBreached ? 'text-[#DC2626]' : 'text-[#16A34A]'}>{formatPct(netMarginPct, 1)}</strong>
          </div>
        </div>

        {floorBreached && (
          <div className="rounded-[10px] border border-[#DC2626]/40 bg-[#DC2626]/8 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[12.5px] text-[#DC2626]">
              <ShieldAlert size={15} aria-hidden="true" />
              {tr(language, 'Margin below 20% floor — Manager PIN required (try 1234).', 'Marge sous le seuil de 20% — PIN manager requis (1234).', 'الهامش تحت 20% — يتطلب رمز المدير (1234).')}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="PIN"
                className="w-20 h-8 px-2 rounded-[6px] border border-[#DC2626]/40 bg-[var(--app,transparent)] text-[12.5px] tabular-nums"
              />
              <ActionBtn
                variant="primary"
                onClick={() => {
                  if (pinInput === '1234') {
                    onNotify(tr(language, `Discount approved (${discountReason})`, `Remise validée (${discountReason})`, 'تم اعتماد الخصم'), 'success');
                    setPinInput('');
                  } else {
                    onNotify(tr(language, 'Invalid manager PIN (demo: 1234)', 'PIN invalide (démo : 1234)', 'الرمز غير صحيح'), 'error');
                  }
                }}
              >
                {tr(language, 'Approve Override', 'Autoriser', 'اعتماد')}
              </ActionBtn>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[12px] text-[var(--ink)]/60">
            {tr(language, 'Log a price update to track inflation adjustments.', 'Enregistrez une hausse tarifaire.', 'سجل تعديل السعر لمتابعة التضخم.')}
          </span>
          <ActionBtn
            onClick={() => {
              const oldP = Number(firstItem?.priceDzd ?? sellingPrice);
              const newP = Math.round(oldP * 1.08);
              setPriceLog((prev) => [{ item: firstItem?.name || 'Main Item', oldP, newP, date: 'Today' }, ...prev.slice(0, 3)]);
              onNotify(tr(language, `Logged +8% review for ${firstItem?.name || 'item'}`, 'Révision +8% journalisée', 'تم تسجيل مراجعة +8%'), 'success');
            }}
          >
            {tr(language, 'Log +8% Price Review', 'Journaliser +8%', 'تسجيل +8%')}
          </ActionBtn>
        </div>

        {priceLog.length > 0 && (
          <div className="text-[12px] text-[var(--ink)]/75 flex flex-col gap-1 pt-1">
            {priceLog.map((l, idx) => (
              <div key={idx} className="tabular-nums">
                {l.date} · {l.item}: {formatDzd(l.oldP)} → <strong>{formatDzd(l.newP)}</strong>
              </div>
            ))}
          </div>
        )}
      </SectionBlock>
    </>
  );
};

// ── 3. WIN ─────────────────────────────────────────────────────────────────
export const WinWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [followedIds, setFollowedIds] = useState<string[]>([]);
  const [activeScript, setActiveScript] = useState<'expensive' | 'thinking' | 'compare'>('expensive');

  const scripts: Record<typeof activeScript, string> = {
    expensive: tr(
      language,
      'Totally fair to compare. Our price covers warranty, faster turnaround, and zero rework surprises. If budget is tight, I can propose a lighter starter scope without cutting quality.',
      'Normal de comparer. Notre prix inclut la garantie, un délai maîtrisé et zéro reprise. Si le budget est serré, je peux proposer une formule allégée sans baisser la qualité.',
      'من الطبيعي المقارنة. سعرنا يشمل الضمان والسرعة وعدم إعادة العمل. وإن كانت الميزانية محدودة يمكنني اقتراح باقة أصغر بنفس الجودة.'
    ),
    thinking: tr(
      language,
      'Of course — what is the one detail that would make you feel 100% confident moving forward? I will keep this quote valid until Thursday and check in then.',
      'Bien sûr — quel est le point clé qui vous rassurerait ? Je garde ce devis valide jusqu’à jeudi et je vous recontacte ce jour-là.',
      'بالتأكيد — ما النقطة التي تحتاج توضيحًا لها؟ سأبقي العرض صالحًا حتى الخميس وأتابع معك.'
    ),
    compare: tr(
      language,
      'When comparing quotes, check if delivery, after-sales support, and real taxes are included. Send me their line items if you want an honest side-by-side.',
      'En comparant les devis, vérifiez si la livraison, le SAV et les délais garantis sont inclus. Je peux vous aider à comparer ligne par ligne.',
      'عند مقارنة العروض تأكد من شمولية التوصيل وخدمة ما بعد البيع والضمان.'
    ),
  };

  const silentQuotes = dataset.quotes.filter((q) => q.status === 'sent' && q.hoursSilent > 48);
  const selfServePct = dataset.quotes.length
    ? (dataset.quotes.filter((q) => q.selfServe).length / dataset.quotes.length) * 100
    : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'First-Response Median', 'Délai 1re réponse', 'متوسط أول رد')} value={`${dataset.summary.medianFirstResponseMin} min`} tone={dataset.summary.medianFirstResponseMin > 30 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Enquiry → Sale', 'Taux conversion', 'نسبة الإغلاق')} value={formatPct(dataset.summary.leadConversionPct)} />
        <KpiMetric label={tr(language, 'Silent Quotes > 48h', 'Devis sans réponse >48h', 'عروض صامتة >48 ساعة')} value={`${silentQuotes.length}`} tone={silentQuotes.length > 0 ? 'bad' : 'good'} />
        <KpiMetric label={tr(language, 'Self-Serve Share', 'Réservation autonome', 'حجز ذاتي')} value={formatPct(selfServePct)} />
      </KpiStrip>

      {dataset.quotes.length === 0 ? (
        <EmptyDataNotice language={language} label="quotes" />
      ) : (
        <SectionBlock title={tr(language, 'Silent Quotes & D+2 / D+5 / D+10 Follow-Up Cadence', 'Devis silencieux & relances D+2 / D+5 / D+10', 'العروض الصامتة وجدول المتابعة')}>
          <div className="flex flex-col gap-2">
            {dataset.quotes.filter((q) => q.status === 'sent').map((qt) => {
              const done = followedIds.includes(qt.id);
              return (
                <div key={qt.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/60 pb-2 text-[13px]">
                  <div className="min-w-0">
                    <span className="font-semibold text-[var(--ink)]">{qt.id} · {qt.client}</span>
                    <div className="text-[12px] text-[var(--ink)]/60 tabular-nums">
                      {formatDzd(qt.amountDzd)} · {qt.hoursSilent}h silent · {qt.hasDeposit ? 'Deposit paid' : 'No deposit'}
                    </div>
                  </div>
                  <ActionBtn
                    variant={done ? 'ghost' : 'primary'}
                    onClick={() => {
                      setFollowedIds((p) => (p.includes(qt.id) ? p : [...p, qt.id]));
                      onNotify(tr(language, `Follow-up queued for ${qt.client} (D+2/D+5)`, `Relance planifiée pour ${qt.client}`, 'تمت جدولة المتابعة'), 'success');
                    }}
                  >
                    <MessageCircle size={13} aria-hidden="true" />
                    {done ? tr(language, 'Follow-up Queued', 'Planifiée', 'مجدولة') : tr(language, 'Send Follow-Up', 'Relancer', 'متابعة')}
                  </ActionBtn>
                </div>
              );
            })}
          </div>
        </SectionBlock>
      )}

      <SectionBlock title={tr(language, 'Objection Reply Script Picker', 'Scripts de réponse aux objections', 'نصوص الرد على الاعتراضات')}>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'expensive' as const, label: tr(language, '"Too expensive"', '« Trop cher »', '"غالي"') },
            { id: 'thinking' as const, label: tr(language, '"Need to think"', '« Je vais réfléchir »', '"سأفكر"') },
            { id: 'compare' as const, label: tr(language, '"Comparing quotes"', '« Je compare »', '"أقارن العروض"') },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveScript(s.id)}
              className={`px-3 py-1.5 rounded-[7px] text-[12px] font-medium cursor-pointer border ${
                activeScript === s.id
                  ? 'bg-[var(--ax-c1,#CF5A2E)] text-[var(--ax-tc1,#fff)] border-transparent'
                  : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/75'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-3 text-[13px] text-[var(--ink)]/90 flex items-center justify-between gap-3">
          <span>{scripts[activeScript]}</span>
          <ActionBtn
            onClick={() => {
              navigator.clipboard?.writeText(scripts[activeScript]).catch(() => undefined);
              onNotify(tr(language, 'Script copied for WhatsApp', 'Script copié', 'تم نسخ النص'), 'success');
            }}
          >
            <Copy size={13} aria-hidden="true" />
            {tr(language, 'Copy', 'Copier', 'نسخ')}
          </ActionBtn>
        </div>
      </SectionBlock>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Top 3 Lost Reasons Breakdown', 'Top 3 raisons de perte', 'أهم 3 أسباب خسارة الصفقات')}>
          {[
            { reason: 'Slow follow-up (> 24h)', pct: 42 },
            { reason: 'Price without clear proof', pct: 33 },
            { reason: 'Timing / out of stock', pct: 25 },
          ].map((lr) => (
            <div key={lr.reason} className="flex flex-col gap-1 text-[12.5px]">
              <div className="flex justify-between">
                <span>{lr.reason}</span>
                <span className="tabular-nums font-medium">{lr.pct}%</span>
              </div>
              <MiniProgressBar pct={lr.pct} tone={lr.pct > 35 ? 'bad' : 'warn'} />
            </div>
          ))}
        </SectionBlock>

        <SectionBlock title={tr(language, 'Self-Book / Quick-Buy Quote Preview', 'Aperçu devis / réservation autonome', 'معاينة رابط الحجز السريع')}>
          <div className="rounded-[10px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-3 text-[12.5px] flex flex-col gap-2">
            <div className="flex justify-between">
              <strong>{dataset.products[0]?.name || 'Standard Service Package'}</strong>
              <span className="tabular-nums font-semibold">{formatDzd(dataset.products[0]?.priceDzd || 4500)}</span>
            </div>
            <div className="text-[var(--ink)]/65">Instant slot pick · Deposit lock · Zero back-and-forth DM needed</div>
            <ActionBtn variant="primary" onClick={() => onNotify(tr(language, 'Quick-buy link copied for WhatsApp/bio', 'Lien réservation rapide copié', 'تم نسخ رابط الحجز السريع'), 'success')}>
              <Copy size={13} aria-hidden="true" />
              {tr(language, 'Copy Self-Book Link', 'Copier le lien', 'نسخ رابط الحجز')}
            </ActionBtn>
          </div>
        </SectionBlock>
      </div>
    </>
  );
};

// ── 4. KEEP ────────────────────────────────────────────────────────────────
export const KeepWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'vip' | 'at_risk' | 'dormant'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reviewScore, setReviewScore] = useState(5);
  const [complaints, setComplaints] = useState([
    { id: 'CMP-12', client: dataset.customers[1]?.name || 'Client B', issue: 'Late handover (+1d)', owner: dataset.staff[0]?.name || 'Ops Lead', resolved: false },
  ]);

  const filtered = useMemo(
    () =>
      dataset.customers
        .filter((c) => segmentFilter === 'all' || c.segment === segmentFilter)
        .sort((a, b) => b.lifetimeSpendDzd - a.lifetimeSpendDzd),
    [dataset.customers, segmentFilter]
  );

  const atRiskList = dataset.customers.filter((c) => c.daysSinceLastOrder >= 45);
  const atRiskValue = atRiskList.reduce((s, c) => s + c.lifetimeSpendDzd, 0);

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Repeat Buyer Rate', 'Taux réachat', 'معدل التكرار')} value={formatPct(dataset.summary.repeatBuyerPct)} />
        <KpiMetric label={tr(language, 'At-Risk / Inactive', 'Clients à risque', 'عملاء مهددون بالانقطاع')} value={`${atRiskList.length}`} sub={formatDzd(atRiskValue)} tone={atRiskList.length > 4 ? 'bad' : 'warn'} />
        <KpiMetric label={tr(language, 'Open Complaints', 'Réclamations ouvertes', 'شكاوى مفتوحة')} value={`${dataset.summary.openComplaints}`} sub={`${dataset.summary.complaintResolutionHours}h avg SLA`} tone={dataset.summary.openComplaints > 3 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Avg CSAT / Review', 'Note moyenne', 'تقييم العملاء')} value={`${dataset.summary.avgCsat}/5`} tone={dataset.summary.avgCsat >= 4.2 ? 'good' : 'warn'} />
      </KpiStrip>

      {dataset.customers.length === 0 ? (
        <EmptyDataNotice language={language} label="customers" />
      ) : (
        <SectionBlock
          title={tr(language, 'Top 20 VIP & Win-Back Console', 'Top 20 VIP & reconquête clients', 'أفضل 20 عميلًا واسترجاع المنقطعين')}
          right={
            <ActionBtn
              variant="primary"
              disabled={selectedIds.length === 0}
              onClick={() => {
                onNotify(tr(language, `Win-back WhatsApp queued for ${selectedIds.length} customer(s)`, `Relance prête pour ${selectedIds.length} client(s)`, 'تم تجهيز رسالة الاسترجاع'), 'success');
                setSelectedIds([]);
              }}
            >
              <MessageCircle size={13} aria-hidden="true" />
              {tr(language, `Win-Back (${selectedIds.length})`, `Relancer (${selectedIds.length})`, `استرجاع (${selectedIds.length})`)}
            </ActionBtn>
          }
        >
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'vip', 'at_risk', 'dormant'] as const).map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegmentFilter(seg)}
                className={`px-3 py-1 rounded-[7px] text-[12px] font-medium cursor-pointer border ${
                  segmentFilter === seg
                    ? 'bg-[var(--ink)] text-[var(--app,#fff)] border-transparent'
                    : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/70'
                }`}
              >
                {seg === 'all' ? 'All (20)' : seg === 'vip' ? 'VIP' : seg === 'at_risk' ? 'At-Risk' : 'Dormant 60d+'}
              </button>
            ))}
          </div>

          <div className="max-h-[260px] overflow-y-auto overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse">
              <thead>
                <tr className="text-[var(--ink)]/55 border-b border-[var(--ax-bdr,var(--line))]">
                  <th className="py-2 w-8 text-start" />
                  <th className="py-2 text-start font-medium">{tr(language, 'Customer', 'Client', 'العميل')}</th>
                  <th className="py-2 text-start font-medium">{tr(language, 'City', 'Ville', 'الولاية')}</th>
                  <th className="py-2 text-end font-medium">{tr(language, 'Lifetime', 'Total achats', 'إجمالي الإنفاق')}</th>
                  <th className="py-2 text-end font-medium">{tr(language, 'Last Visit', 'Dern. visite', 'آخر زيارة')}</th>
                  <th className="py-2 text-end font-medium">Segment</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const checked = selectedIds.includes(c.id);
                  return (
                    <tr key={c.id} className="border-b border-[var(--ax-bdr,var(--line))]/50 hover:bg-[var(--ax-soft,rgba(0,0,0,0.03))]">
                      <td className="py-1.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              checked ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                            )
                          }
                        />
                      </td>
                      <td className="py-1.5 font-medium text-[var(--ink)]">{c.name}</td>
                      <td className="py-1.5 text-[var(--ink)]/65">{c.city}</td>
                      <td className="py-1.5 text-end tabular-nums">{formatDzd(c.lifetimeSpendDzd)}</td>
                      <td className="py-1.5 text-end tabular-nums">{c.daysSinceLastOrder}d ago</td>
                      <td className={`py-1.5 text-end text-[11.5px] font-medium ${c.segment === 'vip' ? 'text-[#16A34A]' : c.segment === 'dormant' ? 'text-[#DC2626]' : c.segment === 'at_risk' ? 'text-[#D97706]' : 'text-[var(--ink)]/70'}`}>
                        {c.segment === 'vip' ? 'VIP' : c.segment === 'at_risk' ? 'At-Risk' : c.segment === 'dormant' ? 'Dormant' : 'Loyal'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionBlock>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Complaint Ticket Lane', 'Suivi des réclamations', 'متابعة الشكاوى')}>
          {complaints.map((cp) => (
            <div key={cp.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/50 pb-2 text-[12.5px]">
              <div>
                <strong>{cp.id} · {cp.client}</strong>
                <div className="text-[11.5px] text-[var(--ink)]/60">{cp.issue} · Owner: {cp.owner}</div>
              </div>
              <ActionBtn
                variant={cp.resolved ? 'ghost' : 'secondary'}
                onClick={() => setComplaints((p) => p.map((x) => (x.id === cp.id ? { ...x, resolved: !x.resolved } : x)))}
              >
                {cp.resolved ? 'Resolved' : 'Mark Resolved'}
              </ActionBtn>
            </div>
          ))}
        </SectionBlock>

        <SectionBlock title={tr(language, 'Post-Sale Review Router (≥4 Public / ≤3 Private)', 'Routeur d’avis (≥4 public / ≤3 privé)', 'موجّه التقييمات بعد البيع')}>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setReviewScore(st)}
                className={`w-9 h-9 rounded-[7px] text-[13px] font-semibold cursor-pointer border ${
                  reviewScore >= st
                    ? st >= 4 ? 'bg-[#16A34A] text-white border-[#16A34A]' : 'bg-[#D97706] text-white border-[#D97706]'
                    : 'border-[var(--ax-bdr,var(--line))] text-[var(--ink)]/65'
                }`}
              >
                {st}★
              </button>
            ))}
          </div>
          <div className={`text-[12.5px] ${reviewScore >= 4 ? 'text-[#16A34A]' : 'text-[#D97706]'}`}>
            {reviewScore >= 4
              ? 'Route → Google Maps public review link (boosts organic discovery).'
              : 'Route → Private owner recovery form (fix issue before it hits public reviews).'}
          </div>
        </SectionBlock>
      </div>
    </>
  );
};

// ── 5. STAND OUT ───────────────────────────────────────────────────────────
export const StandOutWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [line, setLine] = useState(
    tr(language, 'Guaranteed on-time delivery with clear proof before final payment.', 'Livraison garantie à l’heure avec preuve claire avant solde.', 'تسليم مضمون في الموعد مع إثبات واضح قبل الدفع.')
  );
  const [stopList, setStopList] = useState([
    'Never undercut quality to match anonymous social sellers',
    'Never accept rush jobs without written scope and deposit',
  ]);
  const [newRule, setNewRule] = useState('');
  const [marketDeltaPct, setMarketDeltaPct] = useState('+8');

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Full-Price Win Rate', 'Gagné plein tarif', 'إغلاق بالسعر الكامل')} value={formatPct(dataset.summary.fullPriceWinPct)} tone={dataset.summary.fullPriceWinPct >= 65 ? 'good' : 'warn'} />
        <KpiMetric label={tr(language, 'Price vs Market', 'Écart vs marché', 'الفرق عن السوق')} value={`${Number(marketDeltaPct) >= 0 ? '+' : ''}${marketDeltaPct}%`} />
        <KpiMetric label={tr(language, 'Top Reason: Quality', 'Raison: Qualité', 'السبب: الجودة')} value="41%" />
        <KpiMetric label={tr(language, 'Top Reason: Speed', 'Raison: Rapidité', 'السبب: السرعة')} value="29%" />
        <KpiMetric label={tr(language, 'Won on Price Alone', 'Gagné par prix seul', 'بالسعر وحده')} value="14%" tone="good" />
      </KpiStrip>
      <div className="max-w-xs">
        <FieldInput label={tr(language, 'Adjust Price vs Market Benchmark (%)', 'Votre prix vs marché (%)', 'تسعيرك مقارنة بالسوق (%)')} type="number" value={marketDeltaPct} onChange={setMarketDeltaPct} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Positioning Line (Reusable on Quotes & Site)', 'Positionnement réutilisable', 'جملة التموضع')}>
          <textarea
            rows={2}
            value={line}
            onChange={(e) => setLine(e.target.value)}
            className="w-full p-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[13px] text-[var(--ink)]"
          />
          <ActionBtn onClick={() => onNotify(tr(language, 'Positioning saved to quote template', 'Positionnement enregistré', 'تم حفظ التموضع'), 'success')}>
            <CheckCircle2 size={13} aria-hidden="true" />
            {tr(language, 'Pin to Quotes', 'Épingler aux devis', 'تثبيت في العروض')}
          </ActionBtn>
        </SectionBlock>

        <SectionBlock title={tr(language, '"Stop Competing On" Guardrail List', 'Liste « On ne se bat pas sur »', 'ما لا ننافس عليه')}>
          <ul className="flex flex-col gap-1.5 text-[12.5px] text-[var(--ink)]/85">
            {stopList.map((r, idx) => (
              <li key={idx} className="flex items-center justify-between gap-2 border-b border-[var(--ax-bdr,var(--line))]/50 pb-1">
                <span>{r}</span>
                <button
                  type="button"
                  onClick={() => setStopList((p) => p.filter((_, i) => i !== idx))}
                  className="text-[11px] text-[var(--ink)]/50 hover:text-[#DC2626] cursor-pointer"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder={tr(language, 'Add guardrail rule...', 'Ajouter une règle...', 'إضافة قاعدة...')}
              className="flex-1 h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]"
            />
            <ActionBtn
              onClick={() => {
                if (!newRule.trim()) return;
                setStopList((p) => [...p, newRule.trim()]);
                setNewRule('');
              }}
            >
              Add
            </ActionBtn>
          </div>
        </SectionBlock>
      </div>
    </>
  );
};

// ── 6. RENEW ───────────────────────────────────────────────────────────────
export const RenewWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify }) => {
  const [testIdea, setTestIdea] = useState('');
  const [waitlistCount, setWaitlistCount] = useState(14);
  const fadingItems = dataset.products.filter((p) => p.salesTrendPct <= -20);
  const newRevPct = dataset.products.length
    ? (dataset.products.filter((p) => p.launchedMonthsAgo <= 12).length / dataset.products.length) * 100
    : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'Days Since New Offer', 'Depuis dern. nouveauté', 'منذ آخر عرض جديد')} value={`${dataset.summary.daysSinceLastNewOffer}d`} tone={dataset.summary.daysSinceLastNewOffer > 120 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Vitality Ratio (<12m)', 'Part nouveautés (<12m)', 'نسبة العروض الجديدة')} value={formatPct(newRevPct)} />
        <KpiMetric label={tr(language, 'Fading Offers', 'Offres en recul', 'عروض متراجعة')} value={`${fadingItems.length}`} tone={fadingItems.length > 0 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Pre-Order Interest', 'Liste d’attente test', 'اهتمام مسبق')} value={`${waitlistCount} leads`} />
      </KpiStrip>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionBlock title={tr(language, 'Fading Demand Watchlist', 'Articles en perte de vitesse', 'الأصناف المتراجعة')}>
          {fadingItems.length === 0 ? (
            <p className="text-[12.5px] text-[var(--ink)]/60">No steep declines detected in active catalog.</p>
          ) : (
            fadingItems.map((it) => (
              <div key={it.id} className="flex items-center justify-between text-[12.5px] border-b border-[var(--ax-bdr,var(--line))]/50 pb-1.5">
                <span className="font-medium text-[var(--ink)]">{it.name}</span>
                <span className="tabular-nums text-[#DC2626] font-semibold">{it.salesTrendPct}% QoQ · {it.daysInStock}d</span>
              </div>
            ))
          )}
        </SectionBlock>

        <SectionBlock title={tr(language, 'Low-Cost Offer Test (Validate Before Buying Stock)', 'Test d’idée avant achat de stock', 'اختبار العرض قبل الشراء')}>
          <div className="flex gap-2">
            <input
              value={testIdea}
              onChange={(e) => setTestIdea(e.target.value)}
              placeholder={tr(language, 'e.g. Ramadan Express Bundle...', 'ex: Pack Ramadan Express...', 'مثال: باقة رمضان...')}
              className="flex-1 h-9 px-2.5 rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] text-[12.5px]"
            />
            <ActionBtn
              variant="primary"
              onClick={() => {
                setWaitlistCount((n) => n + 5);
                onNotify(tr(language, 'Pre-order waitlist test launched', 'Test précommande lancé', 'تم إطلاق اختبار الطلب المسبق'), 'success');
                setTestIdea('');
              }}
            >
              Launch Test
            </ActionBtn>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11.5px]">
            {[
              { q: 'Q1 · Ramadan', plan: 'Express bundle & pre-orders' },
              { q: 'Q2 · Summer', plan: 'Off-peak weekday packs' },
              { q: 'Q3 · Back-to-School', plan: 'Referral starter kit' },
              { q: 'Q4 · End-of-Year', plan: 'VIP annual renewal lock' },
            ].map((cal) => (
              <div key={cal.q} className="rounded-[8px] border border-[var(--ax-bdr,var(--line))] bg-[var(--app,transparent)] p-2">
                <div className="font-semibold text-[var(--ink)]">{cal.q}</div>
                <div className="text-[var(--ink)]/60">{cal.plan}</div>
              </div>
            ))}
          </div>
        </SectionBlock>
      </div>
    </>
  );
};

// ── 7. SHIP ────────────────────────────────────────────────────────────────
export const ShipWidget: React.FC<SharedWidgetProps> = ({ dataset, language, onNotify, onOpenPrint }) => {
  const [confirmGateOn, setConfirmGateOn] = useState(true);
  const [stopDeskIncentive, setStopDeskIncentive] = useState(false);

  const effectiveWilayas = useMemo(() => {
    return dataset.codWilayas.map((w) => {
      const reductionFactor = (confirmGateOn ? 0.62 : 1) * (stopDeskIncentive ? 0.85 : 1);
      const effReturned = Math.max(1, Math.round(w.returned * reductionFactor));
      const returnPct = w.orders > 0 ? (effReturned / w.orders) * 100 : 0;
      const burn = effReturned * (w.outboundFeeDzd + w.returnPenaltyDzd + w.adCpaDzd);
      const rawBurn = w.returned * (w.outboundFeeDzd + w.returnPenaltyDzd + w.adCpaDzd);
      return { ...w, effReturned, returnPct, burn, saved: Math.max(0, rawBurn - burn) };
    });
  }, [dataset.codWilayas, confirmGateOn, stopDeskIncentive]);

  const totalOrders = effectiveWilayas.reduce((s, w) => s + w.orders, 0);
  const totalRet = effectiveWilayas.reduce((s, w) => s + w.effReturned, 0);
  const totalBurn = effectiveWilayas.reduce((s, w) => s + w.burn, 0);
  const totalSaved = effectiveWilayas.reduce((s, w) => s + w.saved, 0);
  const avgHrs = effectiveWilayas.length
    ? effectiveWilayas.reduce((s, w) => s + w.avgDeliveryHours, 0) / effectiveWilayas.length
    : 0;
  const overallRetPct = totalOrders > 0 ? (totalRet / totalOrders) * 100 : 0;

  return (
    <>
      <KpiStrip>
        <KpiMetric label={tr(language, 'COD Return / Refusal', 'Taux retour COD', 'نسبة مرتجعات COD')} value={formatPct(overallRetPct, 1)} tone={overallRetPct > 20 ? 'bad' : overallRetPct > 14 ? 'warn' : 'good'} />
        <KpiMetric label={tr(language, 'Cash Burned by Returns', 'Cash brûlé retours', 'خسارة المرتجعات')} value={formatDzd(totalBurn)} tone={totalBurn > 120000 ? 'bad' : 'warn'} />
        <KpiMetric label={tr(language, 'Estimated Savings', 'Économie estimée', 'الوفر المقدر')} value={formatDzd(totalSaved)} tone="good" sub={confirmGateOn ? 'Gate active' : 'No gate'} />
        <KpiMetric label={tr(language, 'Avg Order → Delivery', 'Délai moyen livraison', 'متوسط وقت التسليم')} value={`${Math.round(avgHrs)}h`} />
      </KpiStrip>

      {dataset.codWilayas.length === 0 ? (
        <EmptyDataNotice language={language} label="COD shipping" />
      ) : (
        <SectionBlock
          title={tr(language, 'Wilaya COD Return Burn & Pre-Dispatch Controls', 'Retours COD par wilaya & filtres avant envoi', 'مرتجعات COD حسب الولاية')}
          right={
            <ActionBtn
              onClick={() =>
                onOpenPrint(
                  'COD Delivery & Return Cost Sheet',
                  effectiveWilayas.map((w) => ({
                    heading: `${w.code} · ${w.wilaya}`,
                    lines: [
                      `Orders: ${w.orders} | Refused: ${w.effReturned} (${w.returnPct.toFixed(1)}%)`,
                      `Burn: ${formatDzd(w.burn)} | Avg time: ${w.avgDeliveryHours}h | Top reason: ${w.topReason}`,
                    ],
                  }))
                )
              }
            >
              <Printer size={13} aria-hidden="true" />
              {tr(language, 'Cost Sheet', 'Fiche coûts', 'ورقة التكلفة')}
            </ActionBtn>
          }
        >
          <div className="flex flex-wrap gap-4 text-[12.5px]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmGateOn}
                onChange={(e) => {
                  setConfirmGateOn(e.target.checked);
                  onNotify(e.target.checked ? 'Pre-dispatch WhatsApp gate ON' : 'Pre-dispatch gate OFF', 'info');
                }}
              />
              {tr(language, 'Pre-Dispatch Confirmation Gate (-38% returns)', 'Confirmation obligatoire avant expédition', 'بوابة التأكيد قبل الشحن')}
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={stopDeskIncentive}
                onChange={(e) => setStopDeskIncentive(e.target.checked)}
              />
              {tr(language, 'Stop-Desk Lower-Fee Rule (-15% returns)', 'Incitation Stop-Desk (-15% retours)', 'خصم الاستلام من المكتب')}
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] border-collapse">
              <thead>
                <tr className="text-[var(--ink)]/55 border-b border-[var(--ax-bdr,var(--line))]">
                  <th className="py-2 text-start font-medium">Wilaya</th>
                  <th className="py-2 text-end font-medium">Orders</th>
                  <th className="py-2 text-end font-medium">Refused</th>
                  <th className="py-2 text-end font-medium">Rate</th>
                  <th className="py-2 text-end font-medium">Burn (DZD)</th>
                  <th className="py-2 text-end font-medium">Time</th>
                  <th className="py-2 text-start font-medium ps-3">Top Reason</th>
                </tr>
              </thead>
              <tbody>
                {effectiveWilayas.map((w) => (
                  <tr key={w.code} className="border-b border-[var(--ax-bdr,var(--line))]/50">
                    <td className="py-1.5 font-medium text-[var(--ink)]">{w.code} · {w.wilaya}</td>
                    <td className="py-1.5 text-end tabular-nums">{w.orders}</td>
                    <td className="py-1.5 text-end tabular-nums">{w.effReturned}</td>
                    <td className={`py-1.5 text-end tabular-nums font-semibold ${w.returnPct > 20 ? 'text-[#DC2626]' : w.returnPct > 14 ? 'text-[#D97706]' : 'text-[#16A34A]'}`}>
                      {w.returnPct.toFixed(1)}%
                    </td>
                    <td className="py-1.5 text-end tabular-nums">{formatDzd(w.burn)}</td>
                    <td className="py-1.5 text-end tabular-nums">{w.avgDeliveryHours}h</td>
                    <td className="py-1.5 ps-3 text-[var(--ink)]/65">{w.topReason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <MiniProgressBar pct={overallRetPct * 2.5} tone={overallRetPct > 20 ? 'bad' : 'warn'} />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px] text-[var(--ink)]/80 tabular-nums border-t border-[var(--ax-bdr,var(--line))]/60">
            <span>
              <strong>{tr(language, 'Net Profit / Delivered Order:', 'Profit net / commande livrée :', 'صافي الربح لكل طلب مُسلَّم:')}</strong>{' '}
              {formatDzd(
                Math.round(
                  (dataset.products[0]?.priceDzd || 4200) -
                    (dataset.products[0]?.unitCostDzd || 2100) -
                    (effectiveWilayas[0]?.outboundFeeDzd || 600) -
                    (effectiveWilayas[0]?.adCpaDzd || 450) -
                    (totalOrders > 0 ? totalBurn / totalOrders : 0)
                )
              )}
            </span>
            <span className="text-[var(--ink)]/60">
              Top refusal causes: No answer (41%) · Changed mind (29%) · Wrong size/spec (18%) · Late delivery (12%)
            </span>
          </div>
        </SectionBlock>
      )}
    </>
  );
};
